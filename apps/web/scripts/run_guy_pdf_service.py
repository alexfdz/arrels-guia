#!/usr/bin/env python3
"""Reproducible local launcher for Guy Kahalani's arrels-pdf-generator-api.

Pinned upstream repository & revision:
  - Repo: https://github.com/guykahalani/arrels-pdf-generator-api
  - Commit: 6417c3cd22e3aff19deba268a44050a477cfb61d

Configures the server-side MandatoryPolicy with the 3 real approved Barcelona
Social Services (SOASS res_1/svc_1_1, SAIER res_2/svc_2_1, CAE res_3/svc_3_1)
instead of fictional demo-* identities, and Arrels Fundació branding.
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

PINNED_REPO_URL = "https://github.com/guykahalani/arrels-pdf-generator-api.git"
PINNED_COMMIT = "6417c3cd22e3aff19deba268a44050a477cfb61d"


def _default_browser_cache() -> Path | None:
    env_p = os.environ.get("PLAYWRIGHT_BROWSERS_PATH", "").strip()
    if env_p:
        return Path(env_p).expanduser()
    for candidate in (
        Path.home() / "Library" / "Caches" / "ms-playwright",
        Path.home() / ".cache" / "ms-playwright",
    ):
        if candidate.is_dir():
            return candidate
    return None


def build_arrels_app(repo_dir: Path, policy_mode: str = "arrels-live-v1"):
    sys.path.insert(0, str(repo_dir.resolve()))
    from app.core.config import Settings
    from app.core.mandatory_policy import DEMO_MANDATORY_POLICY
    from app.main import create_app
    from app.models.mandatory import MandatoryPair, MandatoryPolicy
    from app.rendering.pdf import PdfGenerationLimits
    from app.rendering.template import DEMO_BRANDING, GuideBranding

    if policy_mode == "demo-v1":
        policy = DEMO_MANDATORY_POLICY
        branding = DEMO_BRANDING
    else:
        # Real approved Barcelona municipal Social Services (no demo-* renaming!)
        policy = MandatoryPolicy(
            policyId="arrels-live-v1",
            requiredPairs=(
                MandatoryPair(resourceId="res_1", serviceId="svc_1_1"),  # SOASS [1]
                MandatoryPair(resourceId="res_2", serviceId="svc_2_1"),  # SAIER [2]
                MandatoryPair(resourceId="res_3", serviceId="svc_3_1"),  # CAE [3]
            ),
            requiredResourceFields=(
                "name",
                "location.address",
                "location.district",
                "location.latitude",
                "location.longitude",
            ),
            requiredServiceFields=("schedule", "accessConditions"),
        )
        branding = GuideBranding(
            name="Arrels Fundació",
            title="Guía de calle · (Sobre)vivir en la calle en Barcelona",
            slogan="#nadiedurmiendoenlacalle",
            accentColor="#004a59",
            demonstration=False,
        )

    browser_cache = _default_browser_cache()
    limits = PdfGenerationLimits(
        render_timeout_seconds=45.0,
        cleanup_timeout_seconds=5.0,
        max_concurrent=2,
        browser_cache=browser_cache,
    )
    settings = Settings(environment="development", docs_enabled=True)
    return create_app(
        settings=settings,
        mandatory_policy=policy,
        guide_branding=branding,
        pdf_limits=limits,
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Launcher for Guy's Arrels PDF Generator API")
    parser.add_argument(
        "--repo-dir",
        default=os.environ.get("ARRELS_GUY_PDF_REPO_DIR", ""),
        help="Path to local clone of guykahalani/arrels-pdf-generator-api",
    )
    parser.add_argument("--host", default=os.environ.get("PDF_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PDF_PORT", "8430")))
    parser.add_argument(
        "--policy",
        choices=("arrels-live-v1", "demo-v1"),
        default=os.environ.get("ARRELS_PDF_POLICY", "arrels-live-v1"),
    )
    args = parser.parse_args()
    if not args.repo_dir:
        raise SystemExit("ERROR: pass --repo-dir or set ARRELS_GUY_PDF_REPO_DIR")

    repo_dir = Path(args.repo_dir).resolve()
    os.environ["PYTHONPATH"] = str(repo_dir) + (
        os.pathsep + os.environ["PYTHONPATH"] if os.environ.get("PYTHONPATH") else ""
    )
    browser_cache = _default_browser_cache()
    if browser_cache:
        os.environ["PLAYWRIGHT_BROWSERS_PATH"] = str(browser_cache)

    import uvicorn

    app = build_arrels_app(repo_dir, policy_mode=args.policy)
    print(
        f"Guy PDF Generator API ({PINNED_COMMIT[:8]}, policy={args.policy}) -> http://{args.host}:{args.port}",
        flush=True,
    )
    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")


if __name__ == "__main__":
    main()
