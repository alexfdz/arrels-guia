"use client";

import { useEffect, useState } from "react";
import { AlertCircle, BarChart3, CheckCircle2, Clock, Download, FileSpreadsheet, PawPrint, Users } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/lib/types";

interface StatsPayload {
  totals: {
    resources: number;
    publishedActive: number;
    services: number;
    womenAdapted: number;
    petsFriendly: number;
    staleOver90Days: number;
    pendingIntake: number;
    criticalIntake: number;
  };
  byDistrict: Record<string, number>;
  byCategory: Record<string, number>;
  intakeByChannel: Record<string, number>;
  staleResources: Array<{ id: string; mapNumber: number; name: string; lastReviewedAt: string; daysSince: number }>;
  excelAuditSummary: {
    rawExcelRows: number;
    uniqueRawNames: number;
    testGarbageRowsFiltered: number;
    duplicateSpellingsDetected: number;
    scheduleTyposCaught: number;
  };
}

export default function DataHealthPanel({
  onJumpToResource,
}: {
  onJumpToResource: (id: string) => void;
}) {
  const [stats, setStats] = useState<StatsPayload | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="rounded-xl border border-[#dfd3c3] bg-white p-8 text-center text-sm text-[#57534e]">
        Cargando estadísticas de la base de datos de Arrels...
      </div>
    );
  }

  const maxDistrict = Math.max(1, ...Object.values(stats.byDistrict));
  const maxCat = Math.max(1, ...Object.values(stats.byCategory));

  return (
    <div className="space-y-5">
      {/* Top Action & Export Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
        <div>
          <h2 className="text-base font-extrabold text-[#1c1917]">
            Salud de Datos, Frescura y Estadísticas de Barcelona
          </h2>
          <p className="text-xs text-[#57534e]">
            Control automático de obsolescencia, cobertura por distrito y auditoría de la migración desde Excel/Jotform.
          </p>
        </div>
        <a
          href="/api/export/csv"
          className="flex items-center gap-2 rounded-lg bg-[#8a2003] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#6b1802]"
        >
          <Download className="h-4 w-4" />
          Exportar Base de Datos (CSV / Excel)
        </a>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#78716c]">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" /> Recursos Activos
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#1c1917]">
            {stats.totals.publishedActive}{" "}
            <span className="text-xs font-semibold text-[#78716c]">/ {stats.totals.resources}</span>
          </div>
          <div className="text-[11px] text-[#57534e]">{stats.totals.services} servicios básicos activos</div>
        </div>

        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#78716c]">
            <Clock className="h-4 w-4 text-amber-600" /> Alertas Revisión (&gt;90d)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-amber-700">{stats.totals.staleOver90Days}</div>
          <div className="text-[11px] text-[#57534e]">Fichas que conviene re-confirmar</div>
        </div>

        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#78716c]">
            <Users className="h-4 w-4 text-[#8a2003]" /> Adaptados Mujeres
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#8a2003]">{stats.totals.womenAdapted}</div>
          <div className="text-[11px] text-[#57534e]">Recursos con espacio o franja mujeres</div>
        </div>

        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#78716c]">
            <PawPrint className="h-4 w-4 text-teal-700" /> Acceso con Animales
          </div>
          <div className="mt-1 text-2xl font-extrabold text-teal-800">{stats.totals.petsFriendly}</div>
          <div className="text-[11px] text-[#57534e]">Admiten perro dentro o en entrada</div>
        </div>
      </div>

      {/* Real Excel Migration Audit Callout */}
      <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-950">
          <FileSpreadsheet className="h-4 w-4" />
          Auditoría automática aplicada al archivo real: BDD Recursos - Guia de carrer.xlsx
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-5">
          <div className="rounded-lg bg-white/90 p-2.5 border border-amber-200">
            <div className="text-lg font-extrabold text-[#1c1917]">{stats.excelAuditSummary.rawExcelRows}</div>
            <div className="text-[11px] text-[#57534e]">Filas históricas Jotform</div>
          </div>
          <div className="rounded-lg bg-white/90 p-2.5 border border-amber-200">
            <div className="text-lg font-extrabold text-red-700">{stats.excelAuditSummary.testGarbageRowsFiltered}</div>
            <div className="text-[11px] text-[#57534e]">Filas basura (&quot;prova/xxx&quot;) limpiadas</div>
          </div>
          <div className="rounded-lg bg-white/90 p-2.5 border border-amber-200">
            <div className="text-lg font-extrabold text-amber-800">
              {stats.excelAuditSummary.duplicateSpellingsDetected}
            </div>
            <div className="text-[11px] text-[#57534e]">Duplicados / erratas detectados</div>
          </div>
          <div className="rounded-lg bg-white/90 p-2.5 border border-amber-200">
            <div className="text-lg font-extrabold text-[#8a2003]">{stats.excelAuditSummary.scheduleTyposCaught}</div>
            <div className="text-[11px] text-[#57534e]">Errata horaria (18h–14:30h) detectada</div>
          </div>
          <div className="rounded-lg bg-white/90 p-2.5 border border-amber-200">
            <div className="text-lg font-extrabold text-emerald-700">100%</div>
            <div className="text-[11px] text-[#57534e]">Contactos internos aislados del público</div>
          </div>
        </div>
      </div>

      {/* Charts + Stale Alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* By District */}
        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#44403c]">
            <BarChart3 className="h-4 w-4 text-[#8a2003]" /> Distribución por Distrito
          </div>
          <div className="space-y-2">
            {Object.entries(stats.byDistrict)
              .sort((a, b) => b[1] - a[1])
              .map(([district, count]) => (
                <div key={district} className="text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{district}</span>
                    <span>{count}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#f5efe6]">
                    <div
                      className="h-full rounded-full bg-[#8a2003]"
                      style={{ width: `${(count / maxDistrict) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* By Service Category */}
        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#44403c]">
            <BarChart3 className="h-4 w-4 text-[#8a2003]" /> Servicios por Tipología
          </div>
          <div className="space-y-2">
            {SERVICE_CATEGORIES.map((cat) => {
              const count = stats.byCategory[cat.id] || 0;
              return (
                <div key={cat.id} className="text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{cat.labels.es}</span>
                    <span>{count}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#f5efe6]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(count / maxCat) * 100}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stale Alerts */}
        <div className="rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <AlertCircle className="h-4 w-4" /> Recursos pendientes de re-revisión (&gt;90d)
          </div>
          {stats.staleResources.length === 0 ? (
            <p className="text-xs text-emerald-700 font-semibold">Todos los recursos están al día.</p>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {stats.staleResources.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#1c1917]">
                      #{s.mapNumber} {s.name}
                    </div>
                    <div className="text-[11px] text-amber-900">
                      Revisado hace {s.daysSince} días ({s.lastReviewedAt})
                    </div>
                  </div>
                  <button
                    onClick={() => onJumpToResource(s.id)}
                    className="shrink-0 rounded-md bg-white px-2.5 py-1 text-[11px] font-bold text-[#8a2003] border border-amber-300 hover:bg-[#fdf2ee]"
                  >
                    Revisar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
