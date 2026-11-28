#!/usr/bin/env python3
"""Single-command entrypoint for Guía de Calle Arrels (Hack the Map · Barcelona).

Usage:
    python3 -B server.py [--host 127.0.0.1] [--port 8080] [--db data/arrels_guia.db]
"""

from __future__ import annotations

import argparse
import os
import signal
import sys

from guia_arrels.app import create_server
from guia_arrels.pdf_client import DEFAULT_PDF_API_BASE
from guia_arrels.public_source import DEFAULT_PUBLIC_API_BASE


def main() -> None:
    parser = argparse.ArgumentParser(description="Servidor local Guía de Calle Arrels")
    parser.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8421")))
    parser.add_argument(
        "--db",
        default=os.environ.get("ARRELS_DB_PATH", os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "arrels_guia.db")),
    )
    parser.add_argument(
        "--public-api-base",
        default=os.environ.get("ARRELS_PUBLIC_API_BASE", DEFAULT_PUBLIC_API_BASE),
        help="Base URL única de la API pública aprobada (usa 'local' para SQLite local).",
    )
    parser.add_argument(
        "--pdf-api-base",
        default=os.environ.get("ARRELS_PDF_API_BASE", DEFAULT_PDF_API_BASE),
        help="Base URL configurable del generador PDF de Guy (POST /v1/guides/pdf).",
    )
    parser.add_argument(
        "--seed-approved-snapshot",
        default=os.environ.get("ARRELS_APPROVED_SNAPSHOT_PATH", ""),
        help="Ruta opcional a una exportación JSON pública auténtica (con meta.lastPublishedAt y allForDisplay) para inicializar el respaldo del servidor.",
    )
    parser.add_argument(
        "--trial",
        action="store_true",
        help="Marca toda aprobación como [APROBACIÓN SIMULADA · COPIA DE ENSAYO]",
    )
    args = parser.parse_args()
    if args.trial:
        os.environ["ARRELS_TRIAL_MODE"] = "1"

    root_dir = os.path.dirname(os.path.abspath(__file__))
    srv = create_server(
        args.host,
        args.port,
        args.db,
        root_dir,
        public_api_base=args.public_api_base,
        pdf_api_base=args.pdf_api_base,
    )
    if args.seed_approved_snapshot and srv.public_source.enabled:
        info = srv.public_source.import_approved_snapshot_file(args.seed_approved_snapshot)
        print(f"  - Respaldo aprobado cargado:       {info.get('real_centers_count', 0)} centros reales (pub. {info.get('last_published_at', '—')})")
    if srv.public_source.enabled:
        srv.public_source.warm_cache_async()

    def _shutdown(_signum: int, _frame: object) -> None:
        sys.exit(0)

    signal.signal(signal.SIGTERM, _shutdown)

    base = f"http://{args.host}:{args.port}"
    print(f"Guía de Calle Arrels activa en {base}")
    print(f"  - Guía pública (sin cuenta):       {base}/")
    print(f"  - Enlace directo ficha 41 (demo):  {base}/?resource=res_41")
    print(f"  - Backoffice Arrels (revisión):    {base}/arrels   (demo: laura / arrels2026)")
    print(f"  - Formulario entidades (URL):      {base}/entidad")
    print(f"  - Fuente pública aprobada:         {srv.public_source.base_url or 'SQLite local'}")
    print(f"  - Generador PDF (Guy):             {srv.pdf_client.base_url}")
    print(f"  - Base de datos SQLite (local):    {os.path.abspath(args.db)}")
    sys.stdout.flush()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
