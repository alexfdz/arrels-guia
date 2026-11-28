import { NextRequest } from "next/server";
import { isAuthorizedAdmin } from "@/lib/auth";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import {
  AmbiguousServiceTargetError,
  resolveIntakeItem,
  StaleApprovalConflictError,
} from "@/lib/store";
import { ProposedUpdate } from "@/lib/types";

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdmin(request)) {
    return jsonWithCors(
      { error: "Unauthorized — Arrels staff PIN required to resolve intake items" },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      action: "approve_publish" | "needs_call" | "draft" | "save_draft" | "reject";
      reviewerNotes?: string;
      reviewedBy?: string;
      editedProposal?: ProposedUpdate;
      overrides?: ProposedUpdate;
      expectedBaseUpdatedAt?: string | null;
    };

    const normalizedAction = body.action === "draft" ? "save_draft" : body.action;
    if (!["approve_publish", "needs_call", "save_draft", "reject"].includes(normalizedAction)) {
      return jsonWithCors({ error: "Invalid action" }, { status: 400 });
    }

    const result = resolveIntakeItem({
      intakeId: id,
      action: normalizedAction as "approve_publish" | "needs_call" | "save_draft" | "reject",
      reviewerName: body.reviewedBy || "Equipo Arrels",
      reviewerNotes: body.reviewerNotes,
      overrides: body.overrides || body.editedProposal,
      expectedBaseUpdatedAt: body.expectedBaseUpdatedAt,
    });

    return jsonWithCors(result);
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
      { error: err instanceof Error ? err.message : "Action failed" },
      { status: 500 }
    );
  }
}
