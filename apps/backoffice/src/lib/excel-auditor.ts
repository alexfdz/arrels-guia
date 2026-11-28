import zlib from "node:zlib";
import { ExcelAuditIssue, ExcelAuditReport, isValidBarcelonaCoord } from "./types";
import { checkScheduleAnomaly, normalizeText, similarityRatio } from "./triage-engine";

/**
 * Zero-dependency ZIP reader for .xlsx files using Node built-in zlib.
 */
function unzipEntries(buf: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid XLSX/ZIP archive (EOCD not found)");
  }

  const cdCount = buf.readUInt16LE(eocdOffset + 10);
  let cdOffset = buf.readUInt32LE(eocdOffset + 16);

  for (let i = 0; i < cdCount; i++) {
    if (buf.readUInt32LE(cdOffset) !== 0x02014b50) break;
    const compressionMethod = buf.readUInt16LE(cdOffset + 10);
    const compressedSize = buf.readUInt32LE(cdOffset + 20);
    const fileNameLen = buf.readUInt16LE(cdOffset + 28);
    const extraLen = buf.readUInt16LE(cdOffset + 30);
    const commentLen = buf.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = buf.readUInt32LE(cdOffset + 42);
    const fileName = buf.subarray(cdOffset + 46, cdOffset + 46 + fileNameLen).toString("utf8");

    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawData = buf.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      entries.set(fileName, rawData);
    } else if (compressionMethod === 8) {
      entries.set(fileName, zlib.inflateRawSync(rawData));
    }

    cdOffset += 46 + fileNameLen + extraLen + commentLen;
  }

  return entries;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)));
}

function parseSharedStrings(xml: string): string[] {
  const strings: string[] = [];
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  for (const m of xml.matchAll(siRegex)) {
    const inner = m[1];
    const parts: string[] = [];
    for (const tm of inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)) {
      parts.push(decodeXmlEntities(tm[1]));
    }
    strings.push(parts.join(""));
  }
  return strings;
}

export function parseXlsxRows(buf: Buffer): Array<Record<string, string>> {
  const entries = unzipEntries(buf);
  const sharedStringsXml = entries.get("xl/sharedStrings.xml")?.toString("utf8") || "";
  const sharedStrings = sharedStringsXml ? parseSharedStrings(sharedStringsXml) : [];
  const sheetXml = entries.get("xl/worksheets/sheet1.xml")?.toString("utf8");
  if (!sheetXml) {
    throw new Error("Could not find xl/worksheets/sheet1.xml in workbook");
  }

  const rows: Array<Record<string, string>> = [];
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  const cellRegex = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;

  for (const rm of sheetXml.matchAll(rowRegex)) {
    const rowObj: Record<string, string> = {};
    for (const cm of rm[1].matchAll(cellRegex)) {
      const attrs = cm[1];
      const body = cm[2];
      const refMatch = attrs.match(/r="([A-Z]+)\d+"/);
      if (!refMatch) continue;
      const col = refMatch[1];
      const typeMatch = attrs.match(/t="([^"]+)"/);
      const cellType = typeMatch ? typeMatch[1] : "";

      if (cellType === "inlineStr") {
        const tm = body.match(/<t\b[^>]*>([\s\S]*?)<\/t>/);
        rowObj[col] = tm ? decodeXmlEntities(tm[1]).trim() : "";
      } else {
        const vm = body.match(/<v>([\s\S]*?)<\/v>/);
        if (!vm) continue;
        const rawVal = vm[1];
        if (cellType === "s") {
          rowObj[col] = (sharedStrings[parseInt(rawVal, 10)] || "").trim();
        } else {
          rowObj[col] = decodeXmlEntities(rawVal).trim();
        }
      }
    }
    if (Object.keys(rowObj).length > 0) {
      rows.push(rowObj);
    }
  }

  return rows;
}

export function auditArrelsExcelBuffer(buf: Buffer, fileName: string): ExcelAuditReport {
  const rows = parseXlsxRows(buf);
  const dataRows = rows.slice(1); // Skip header row

  const issues: ExcelAuditIssue[] = [];
  const stats = {
    testRows: 0,
    coordinateAnomalies: 0,
    missingCoordinates: 0,
    referralOnlyRows: 0,
    duplicateClusters: 0,
    scheduleAnomalies: 0,
    inactiveEntities: 0,
  };

  const nameCounts = new Map<string, number>();
  let cleanReadyCount = 0;

  dataRows.forEach((row, idx) => {
    const rowNumber = idx + 2;
    const name = (row["C"] || "").trim();
    if (!name) return;

    nameCounts.set(name, (nameCounts.get(name) || 0) + 1);

    let rowHasDanger = false;
    const normName = normalizeText(name);
    const fullRowText = Object.values(row).join(" ");

    // 1. Test / placeholder rows
    if (/^(prova|prueba|test|xxx)/.test(normName) || /xxxxxxx/.test(fullRowText.toLowerCase())) {
      stats.testRows++;
      rowHasDanger = true;
      issues.push({
        rowNumber,
        entityName: name,
        issueType: "TEST_ROW",
        severity: "danger",
        detail: `Placeholder/test submission detected ("${name}"). Should be excluded from production DB.`,
      });
      return;
    }

    // 2. Inactive entities still sitting in sheet
    if (/(sense activitat|tancat definitivament|inactiu|cerrado)/.test(normName)) {
      stats.inactiveEntities++;
      issues.push({
        rowNumber,
        entityName: name,
        issueType: "INACTIVE_ENTITY",
        severity: "warning",
        detail: `Entity name indicates inactive/closed status — archive instead of deleting.`,
      });
    }

    // 3. Coordinate hygiene (Jotform stores coords in column G "Estat / Província")
    const coordStr = (row["G"] || "").trim();
    if (!coordStr) {
      stats.missingCoordinates++;
    } else {
      const numPair = coordStr.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (numPair) {
        const lat = parseFloat(numPair[1]);
        const lng = parseFloat(numPair[2]);
        if (!isValidBarcelonaCoord(lat, lng)) {
          stats.coordinateAnomalies++;
          rowHasDanger = true;
          issues.push({
            rowNumber,
            entityName: name,
            issueType: "COORDINATE_OUT_OF_BOUNDS",
            severity: "danger",
            detail: `Invalid Barcelona GPS "${coordStr}" (expected lat 41.31–41.48, lng 2.05–2.24).`,
          });
        }
      } else if (coordStr.length > 0 && !/barcelona/i.test(coordStr)) {
        stats.coordinateAnomalies++;
        issues.push({
          rowNumber,
          entityName: name,
          issueType: "COORDINATE_OUT_OF_BOUNDS",
          severity: "warning",
          detail: `Non-coordinate text in GPS column: "${coordStr.slice(0, 60)}".`,
        });
      }
    }

    // 4. Referral-only check (column O and other "obligatoria derivacio" columns)
    const derivVal = (row["O"] || "").toLowerCase();
    if (derivVal === "sí" || derivVal === "si" || derivVal.startsWith("sí") || derivVal.startsWith("si,")) {
      stats.referralOnlyRows++;
      rowHasDanger = true;
      issues.push({
        rowNumber,
        entityName: name,
        issueType: "REFERRAL_ONLY",
        severity: "danger",
        detail: `Marked as requiring social-worker referral ("${row["O"]}"). Violates Arrels direct-access policy.`,
      });
    }

    // 5. Schedule anomalies in opening-hours cells
    const scheduleCells = [row["N"], row["T"], row["Z"], row["AF"], row["AL"]].filter(Boolean).join(" | ");
    const schedAnomaly = checkScheduleAnomaly(scheduleCells);
    if (schedAnomaly) {
      stats.scheduleAnomalies++;
      rowHasDanger = true;
      issues.push({
        rowNumber,
        entityName: name,
        issueType: "SCHEDULE_ANOMALY",
        severity: "danger",
        detail: schedAnomaly,
      });
    }

    if (!rowHasDanger) {
      cleanReadyCount++;
    }
  });

  // 6. Fuzzy duplicate clustering across unique names
  const uniqueNames = Array.from(nameCounts.keys()).filter((n) => !/^(prova|prueba|test)/i.test(n));
  const visited = new Set<string>();
  const duplicateGroups: { canonical: string; variants: string[]; rowCount: number }[] = [];

  for (let i = 0; i < uniqueNames.length; i++) {
    const a = uniqueNames[i];
    if (visited.has(a)) continue;
    const cluster = [a];
    visited.add(a);
    for (let j = i + 1; j < uniqueNames.length; j++) {
      const b = uniqueNames[j];
      if (visited.has(b)) continue;
      if (normalizeText(a) === normalizeText(b) || similarityRatio(a, b) >= 0.82) {
        cluster.push(b);
        visited.add(b);
      }
    }
    const totalRowsInCluster = cluster.reduce((acc, v) => acc + (nameCounts.get(v) || 0), 0);
    if (cluster.length > 1 || totalRowsInCluster > 1) {
      if (cluster.length > 1) {
        duplicateGroups.push({
          canonical: cluster[0],
          variants: cluster,
          rowCount: totalRowsInCluster,
        });
      }
    }
  }

  duplicateGroups.sort((a, b) => b.variants.length - a.variants.length || b.rowCount - a.rowCount);
  stats.duplicateClusters = duplicateGroups.length;

  for (const grp of duplicateGroups.slice(0, 8)) {
    issues.push({
      rowNumber: 0,
      entityName: grp.canonical,
      issueType: "DUPLICATE_NAME",
      severity: "warning",
      detail: `${grp.variants.length} spelling variants across ${grp.rowCount} rows: ${grp.variants.join(" / ")}`,
    });
  }

  // Sort sample issues so highest-impact danger flags surface first
  const sevRank = { danger: 0, warning: 1, info: 2 };
  issues.sort((a, b) => sevRank[a.severity] - sevRank[b.severity]);

  return {
    fileName,
    auditedAt: new Date().toISOString(),
    totalRows: dataRows.length,
    uniqueEntities: nameCounts.size,
    cleanReadyCount,
    stats,
    duplicateGroups: duplicateGroups.slice(0, 20),
    sampleIssues: issues.slice(0, 40),
  };
}
