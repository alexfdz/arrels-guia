import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { auditArrelsExcelBuffer } from "@/lib/excel-auditor";
import { isAuthorizedAdmin } from "@/lib/auth";

export async function OPTIONS() {
  return optionsCors();
}

/**
 * GET: Runs automated hygiene audit on Arrels' real Jotform Excel file in docs/.
 */
export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const excelPath = path.join(process.cwd(), "docs", "BDD Recursos - Guia de carrer.xlsx");
    if (!fs.existsSync(excelPath)) {
      return jsonWithCors({ error: "Default Arrels Excel file not found in docs/" }, { status: 404 });
    }
    const buf = fs.readFileSync(excelPath);
    const report = auditArrelsExcelBuffer(buf, "BDD Recursos - Guia de carrer.xlsx");
    return jsonWithCors(report);
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Excel audit failed" },
      { status: 500 }
    );
  }
}

/**
 * POST: Audits any uploaded .xlsx file from multipart/form-data.
 */
export async function POST(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return jsonWithCors({ error: "Upload an .xlsx file under field name 'file'" }, { status: 400 });
    }
    const arrayBuffer = await file.arrayBuffer();
    const buf = Buffer.from(arrayBuffer);
    const report = auditArrelsExcelBuffer(buf, file.name || "uploaded.xlsx");
    return jsonWithCors(report);
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Uploaded Excel audit failed" },
      { status: 500 }
    );
  }
}
