import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/auth";
import { CORS_HEADERS, jsonWithCors, optionsCors } from "@/lib/cors";
import { exportResourcesToCsv } from "@/lib/store";

export async function OPTIONS() {
  return optionsCors();
}

/**
 * Unified CSV export backed by store.ts.
 * Defaults to PUBLIC fields only; internal fields strictly require staff PIN.
 */
export async function GET(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get("scope") || "public";
  const includeInternal = scope === "internal";

  if (includeInternal && !isAuthorizedAdmin(request)) {
    return jsonWithCors(
      { error: "Unauthorized — staff PIN required to export internal contacts" },
      { status: 401 }
    );
  }

  const csv = "\uFEFF" + exportResourcesToCsv(includeInternal);
  return new NextResponse(csv, {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="arrels-guia-${scope}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
