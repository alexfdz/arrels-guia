import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS, jsonWithCors, optionsCors } from "@/lib/cors";
import { exportResourcesToCsv, queryPublicResources, readStore } from "@/lib/store";
import { isAuthorizedAdmin } from "@/lib/auth";

export async function OPTIONS() {
  return optionsCors();
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const format = sp.get("format") || "csv";
    const scope = sp.get("scope") || "public";
    const includeInternal = scope === "internal";

    if (includeInternal && !isAuthorizedAdmin(req)) {
      return jsonWithCors({ error: "Unauthorized for internal export" }, { status: 401 });
    }

    if (format === "json") {
      if (includeInternal) {
        const store = readStore();
        return jsonWithCors(store);
      }
      return jsonWithCors(queryPublicResources({}));
    }

    const csv = exportResourcesToCsv(includeInternal);
    const dateTag = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="arrels-guia-${scope}-${dateTag}.csv"`,
      },
    });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 }
    );
  }
}
