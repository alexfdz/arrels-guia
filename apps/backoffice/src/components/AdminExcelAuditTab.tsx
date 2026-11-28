"use client";

import { useState } from "react";
import { ExcelAuditReport } from "@/lib/types";
import { AlertTriangle, FileSpreadsheet, ShieldAlert, Upload } from "lucide-react";

export function AdminExcelAuditTab({ adminPin }: { adminPin: string }) {
  const [report, setReport] = useState<ExcelAuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runBuiltInAudit() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/audit-excel", {
        headers: { "x-arrels-admin-pin": adminPin },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo revisar el Excel");
      setReport(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al revisar el Excel");
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/audit-excel", {
        method: "POST",
        headers: { "x-arrels-admin-pin": adminPin },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo revisar el archivo");
      setReport(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir el Excel");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
              <FileSpreadsheet className="h-5 w-5 text-[#8A2003]" />
              Limpiador automático del Excel antiguo de Jotform
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Con un solo clic revisamos vuestro Excel actual y detectamos automáticamente filas de
              prueba (&ldquo;Prova&rdquo;), entidades duplicadas con distinto nombre, centros que
              piden derivación y coordenadas fuera de Barcelona.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={runBuiltInAudit}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8A2003] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#681702] disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4" />
              {loading ? "Analizando Excel..." : "Revisar Excel actual de Arrels"}
            </button>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50">
              <Upload className="h-4 w-4" />
              Subir otro .xlsx
              <input
                type="file"
                accept=".xlsx"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}
      </section>

      {report && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs font-semibold text-stone-500">Filas con datos</p>
              <p className="mt-1 text-2xl font-bold text-stone-900">{report.totalRows}</p>
              <p className="text-[11px] text-stone-500">{report.uniqueEntities} nombres distintos</p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
              <p className="text-xs font-semibold text-red-800">GPS fuera de BCN</p>
              <p className="mt-1 text-2xl font-bold text-red-900">
                {report.stats.coordinateAnomalies}
              </p>
              <p className="text-[11px] text-red-700">Coordenadas erróneas</p>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
              <p className="text-xs font-semibold text-red-800">Piden derivación</p>
              <p className="mt-1 text-2xl font-bold text-red-900">
                {report.stats.referralOnlyRows}
              </p>
              <p className="text-[11px] text-red-700">No son acceso directo</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-xs font-semibold text-amber-800">Posibles duplicados</p>
              <p className="mt-1 text-2xl font-bold text-amber-900">
                {report.stats.duplicateClusters}
              </p>
              <p className="text-[11px] text-amber-700">Grupos repetidos</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-xs font-semibold text-amber-800">Pruebas / inactivos</p>
              <p className="mt-1 text-2xl font-bold text-amber-900">
                {report.stats.testRows + report.stats.inactiveEntities}
              </p>
              <p className="text-[11px] text-amber-700">
                {report.stats.testRows} pruebas · {report.stats.inactiveEntities} inactivos
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-xs font-semibold text-emerald-800">Filas válidas</p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">
                {report.cleanReadyCount}
              </p>
              <p className="text-[11px] text-emerald-700">Sin errores graves</p>
            </div>
          </section>

          {report.duplicateGroups.length > 0 && (
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Entidades repetidas con nombres parecidos ({report.duplicateGroups.length} grupos)
              </h3>
              <div className="grid gap-2 md:grid-cols-2">
                {report.duplicateGroups.slice(0, 10).map((g) => (
                  <div
                    key={g.canonical}
                    className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-stone-900">
                      <span>{g.canonical}</span>
                      <span className="rounded bg-amber-200/70 px-1.5 py-0.5 text-[11px] text-amber-900">
                        {g.rowCount} filas
                      </span>
                    </div>
                    <p className="mt-1 text-stone-600">
                      Variantes: {g.variants.join("  ·  ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="border-b border-stone-200 bg-stone-50 px-5 py-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ShieldAlert className="h-4 w-4 text-[#8A2003]" />
                Problemas encontrados en {report.fileName}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Fila</th>
                    <th className="px-4 py-2.5 font-semibold">Entidad</th>
                    <th className="px-4 py-2.5 font-semibold">Aviso</th>
                    <th className="px-4 py-2.5 font-semibold">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {report.sampleIssues.map((iss, idx) => (
                    <tr key={`${iss.rowNumber}-${iss.issueType}-${idx}`} className="hover:bg-stone-50">
                      <td className="px-4 py-2.5 font-mono text-stone-500">
                        {iss.rowNumber > 0 ? `#${iss.rowNumber}` : "Grupo"}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-stone-900">
                        {iss.entityName}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            iss.severity === "danger"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {iss.issueType}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-stone-600">{iss.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
