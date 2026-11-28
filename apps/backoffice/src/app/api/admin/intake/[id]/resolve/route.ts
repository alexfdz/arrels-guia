import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { isAuthorizedAdmin } from "@/lib/auth";
import {
  AmbiguousServiceTargetError,
  readStore,
  resolveIntakeItem,
  StaleApprovalConflictError,
} from "@/lib/store";
import { ProposedUpdate } from "@/lib/types";
import { geocodeBarcelonaAddress } from "@/lib/geocode";

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      action: "approve_publish" | "save_draft" | "needs_call" | "reject";
      reviewerName?: string;
      reviewerNotes?: string;
      overrides?: ProposedUpdate;
      expectedBaseUpdatedAt?: string | null;
    };

    if (!["approve_publish", "save_draft", "needs_call", "reject"].includes(body.action)) {
      return jsonWithCors({ error: "Invalid triage action" }, { status: 400 });
    }

    // Map pin comes from the address automatically (no manual lat/lng typing):
    // when approving, geocode if the address was edited, or if a new centre has no coordinates yet.
    let overrides: ProposedUpdate | undefined = body.overrides;
    if (body.action === "approve_publish") {
      const item = readStore().intakeQueue.find((i) => i.id === id);
      if (item) {
        const editedAddress = overrides?.address?.trim();
        const isNew = !item.matchedResourceId;
        const hasCoords =
          (overrides?.lat ?? item.proposedData.lat) !== undefined &&
          (overrides?.lng ?? item.proposedData.lng) !== undefined;
        const address = editedAddress || (isNew && !hasCoords ? item.proposedData.address : undefined);
        if (address && overrides?.lat === undefined) {
          const geo = await geocodeBarcelonaAddress(address);
          if (geo) overrides = { ...(overrides || {}), lat: geo.lat, lng: geo.lng };
        }
      }
    }

    const result = resolveIntakeItem({
      intakeId: id,
      action: body.action,
      reviewerName: body.reviewerName || "Equipo Arrels",
      reviewerNotes: body.reviewerNotes,
      overrides,
      expectedBaseUpdatedAt: body.expectedBaseUpdatedAt,
    });

    return jsonWithCors({
      ok: true,
      intake: result.intake,
      resource: result.resource,
    });
  } catch (err) {
    if (err instanceof AmbiguousServiceTargetError) {
      return jsonWithCors({ error: err.message, code: "AMBIGUOUS_SERVICE_TARGET" }, { status: 400 });
    }
    if (err instanceof StaleApprovalConflictError) {
      return jsonWithCors(
        {
          conflict: true,
          error: err.message,
          conflictingFields: err.conflictingFields,
          refreshedIntake: err.refreshedIntake,
        },
        { status: 409 }
      );
    }
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to resolve intake item" },
      { status: 500 }
    );
  }
}
