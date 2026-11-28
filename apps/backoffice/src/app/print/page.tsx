"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft, Calendar, CheckSquare, PawPrint, Printer, ShieldAlert, Square, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import { ResourceRecord, SERVICE_CATEGORIES } from "@/lib/types";

const BarcelonaMap = dynamic(() => import("@/components/BarcelonaMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-lg border border-stone-300 bg-stone-100 text-xs">
      Preparando mapa para impresión...
    </div>
  ),
});

function PrintGuideInner() {
  const searchParams = useSearchParams();
  const categories = useMemo(
    () => searchParams.get("categories")?.split(",").filter(Boolean) || [],
    [searchParams]
  );
  const districts = useMemo(
    () => searchParams.get("districts")?.split(",").filter(Boolean) || [],
    [searchParams]
  );
  const womenOnly = searchParams.get("women") === "1";
  const petsOnly = searchParams.get("pets") === "1";

  const [resources, setResources] = useState<ResourceRecord[]>([]);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [compact, setCompact] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [generatedAt, setGeneratedAt] = useState<string>("");

  useEffect(() => {
    setGeneratedAt(
      new Intl.DateTimeFormat("es-ES", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(new Date())
    );

    const sp = new URLSearchParams();
    if (categories.length) sp.set("categories", categories.join(","));
    if (districts.length) sp.set("districts", districts.join(","));
    if (womenOnly) sp.set("women", "true");
    if (petsOnly) sp.set("pets", "any_allowed");

    fetch(`/api/public/resources${sp.toString() ? `?${sp.toString()}` : ""}`)
      .then((r) => r.json())
      .then((d) => setResources(d.allForDisplay || d.resources || []))
      .catch(() => {});

    const liveUrl = `${window.location.origin}/${sp.toString() ? `?${sp.toString()}` : ""}`;
    QRCode.toDataURL(liveUrl, { width: 120, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [categories, districts, womenOnly, petsOnly]);

  const socialResources = useMemo(() => resources.filter((r) => r.isSocialService), [resources]);
  const regularResources = useMemo(() => resources.filter((r) => !r.isSocialService), [resources]);

  const activeRegular = useMemo(
    () => regularResources.filter((r) => !excludedIds.includes(r.id)),
    [regularResources, excludedIds]
  );

  const printableAll = useMemo(() => [...socialResources, ...activeRegular], [socialResources, activeRegular]);

  function toggleResource(id: string) {
    setExcludedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const filterSummary = useMemo(() => {
    const parts: string[] = [];
    if (categories.length) {
      parts.push(
        categories
          .map((c) => SERVICE_CATEGORIES.find((x) => x.id === c)?.shortLabels.es || c)
          .join(", ")
      );
    } else {
      parts.push("Guía completa");
    }
    if (districts.length) parts.push(`Distritos: ${districts.join(", ")}`);
    if (womenOnly) parts.push("Adaptado mujeres");
    if (petsOnly) parts.push("Acepta perro");
    return parts.join(" · ");
  }, [categories, districts, womenOnly, petsOnly]);

  return (
    <div className="min-h-screen bg-kraft-paper print:bg-white">
      <Navbar />

      {/* Non-printable Controls Bar */}
      <div className="no-print mx-auto max-w-5xl px-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd3c3] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1 rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs font-bold text-[#44403c] hover:bg-[#f5efe6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Volver a filtros
            </Link>
            <div className="text-xs text-[#57534e]">
              <strong>{printableAll.length} recursos listos para imprimir</strong> (incluye Servicios Sociales)
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-[#dfd3c3] bg-[#faf7f2] p-0.5 text-xs font-bold">
              <button
                onClick={() => setCompact(true)}
                className={`rounded-md px-2.5 py-1 ${compact ? "bg-[#8a2003] text-white" : "text-[#44403c]"}`}
              >
                Compacto (bolsillo)
              </button>
              <button
                onClick={() => setCompact(false)}
                className={`rounded-md px-2.5 py-1 ${!compact ? "bg-[#8a2003] text-white" : "text-[#44403c]"}`}
              >
                Extendido
              </button>
            </div>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-lg bg-[#8a2003] px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#6b1802]"
            >
              <Printer className="h-4 w-4" />
              Imprimir / Guardar PDF
            </button>
          </div>
        </div>

        {/* Fine-tune individual resource selection */}
        {regularResources.length > 0 && (
          <details className="mt-3 rounded-xl border border-[#dfd3c3] bg-white p-3 text-xs shadow-xs">
            <summary className="cursor-pointer font-bold text-[#8a2003]">
              Personalizar recursos individuales antes de imprimir ({activeRegular.length} de {regularResources.length}{" "}
              seleccionados)
            </summary>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3">
              {regularResources.map((r) => {
                const checked = !excludedIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggleResource(r.id)}
                    className="flex items-center gap-1.5 rounded border border-[#efe6d8] px-2 py-1 text-left hover:bg-[#faf7f2]"
                  >
                    {checked ? (
                      <CheckSquare className="h-3.5 w-3.5 shrink-0 text-[#8a2003]" />
                    ) : (
                      <Square className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                    )}
                    <span className="truncate">
                      #{r.mapNumber} {r.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </details>
        )}
      </div>

      {/* PRINTABLE DOCUMENT SHEET (High contrast, B&W legible!) */}
      <main className="mx-auto my-5 max-w-5xl rounded-2xl border border-[#dfd3c3] bg-white p-6 shadow-md print:my-0 print:max-w-none print:rounded-none print:border-none print:p-0 print:shadow-none sm:p-8">
        {/* Document Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#8a2003] pb-4">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-arrels.png" alt="Arrels Fundació" className="h-14 w-auto object-contain" />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-black sm:text-2xl">
                (Sobre)vivir en la calle en Barcelona
              </h1>
              <p className="text-xs font-bold text-[#8a2003] print:text-black">
                Mapa práctico personalizado · Recursos de acceso directo · #nadiedurmiendoenlacalle
              </p>
              <p className="mt-1 text-xs font-semibold text-stone-700">{filterSummary}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-right">
            <div className="text-[11px] text-stone-700">
              <div className="flex items-center justify-end gap-1 font-bold text-black">
                <Calendar className="h-3.5 w-3.5" /> Generado el:
              </div>
              <div>{generatedAt || "28/11/2026"}</div>
              <div className="mt-0.5 text-[10px]">arrelsfundacio.org/guia-practica</div>
            </div>
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="QR Guía Digital Actualizada"
                className="h-16 w-16 rounded border border-stone-300"
              />
            )}
          </div>
        </div>

        {/* Ten en cuenta box (matches Arrels' real print guide!) */}
        <div className="mt-3 rounded-lg border border-stone-400 bg-stone-50 p-3 text-[11px] text-black">
          <strong>Ten en cuenta:</strong> Todos estos recursos son de <strong>acceso directo</strong> (no necesitas
          derivación de Servicios Sociales). A veces hay que pedir cita previa o hablar con un educador/a. Para acceder
          a los 3 albergues municipales sí necesitas derivación desde el SOASS. · Arrels Centre Obert: c/ Riereta 24 ·
          Tel. 93 441 29 90.
        </div>

        {/* Printable Map */}
        <div className="print-avoid-break mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-[#8a2003] print:text-black">
            <span>Mapa de recursos seleccionados ({printableAll.length} puntos numerados)</span>
            <span className="font-semibold normal-case text-stone-600">
              Negro = Servicios Sociales · Granate = Recursos seleccionados
            </span>
          </div>
          <BarcelonaMap
            resources={printableAll}
            heightClass="h-[310px]"
            fitToResources
            printFriendly
          />
        </div>

        {/* ALWAYS-INCLUDED SOCIAL SERVICES BLOCK */}
        <section className="print-avoid-break mt-5 rounded-xl border-2 border-black p-3.5">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wider text-black">
            <ShieldAlert className="h-4 w-4 text-[#8a2003] print:text-black" />
            Servicios Sociales y Emergencias (siempre incluidos)
          </h2>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {socialResources.map((r) => (
              <div key={r.id} className="rounded border border-stone-300 p-2 text-[11px]">
                <div className="font-extrabold text-black">
                  [{r.mapNumber}] {r.name}
                </div>
                <div className="font-semibold text-stone-700">
                  {r.address} · {r.metro} {r.phone ? `· Tel. ${r.phone}` : ""}
                </div>
                <div className="mt-0.5 text-black">
                  {r.temporarilyClosed || r.services[0]?.temporarilyClosed ? (
                    <span className="font-extrabold uppercase">
                      [CERRADO TEMPORALMENTE]{" "}
                      {r.services[0]?.closureNotice || r.closureNotice || "Servicio suspendido temporalmente"}
                    </span>
                  ) : (
                    r.services[0]?.schedule
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SELECTED RESOURCES LIST */}
        <section className="mt-5">
          <h2 className="mb-2.5 border-b border-stone-300 pb-1 text-sm font-extrabold uppercase tracking-wider text-[#8a2003] print:text-black">
            Recursos seleccionados ({activeRegular.length})
          </h2>

          <div className={`grid gap-2.5 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
            {activeRegular.map((r) => (
              <div
                key={r.id}
                className="print-avoid-break rounded-lg border border-stone-400 p-3 text-xs text-black"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-extrabold">
                    <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#8a2003] text-[10px] font-bold text-white print:border print:border-black">
                      {r.mapNumber}
                    </span>
                    {r.name}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold">
                    {r.womenAdapted && (
                      <span className="inline-flex items-center gap-0.5 rounded border border-black px-1">
                        <Users className="h-2.5 w-2.5" /> Mujeres
                      </span>
                    )}
                    {r.petsAllowed !== "no" && (
                      <span className="inline-flex items-center gap-0.5 rounded border border-black px-1">
                        <PawPrint className="h-2.5 w-2.5" /> {r.petsAllowed === "yes" ? "Perro" : "Entrada"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-1 text-[11px] font-semibold text-stone-700">
                  {r.address} ({r.district}) {r.metro ? `· ${r.metro}` : ""}
                </div>

                <div className="mt-1.5 space-y-1">
                  {r.temporarilyClosed && (
                    <div className="rounded border-2 border-black bg-stone-100 px-2 py-1 text-[11px] font-extrabold uppercase text-black">
                      AVISO: CERRADO TEMPORALMENTE — {r.closureNotice || "Consultar antes de desplazarse"}
                    </div>
                  )}
                  {r.services.map((s) => {
                    const isClosed = Boolean(r.temporarilyClosed || s.temporarilyClosed);
                    return (
                      <div key={s.id} className="text-[11px]">
                        <strong>{s.subcategory}:</strong>{" "}
                        {isClosed ? (
                          <span>
                            <strong className="uppercase">[CERRADO TEMPORALMENTE]</strong>{" "}
                            {s.closureNotice || r.closureNotice || "Servicio temporalmente cerrado"}{" "}
                            <span className="line-through opacity-60">({s.schedule})</span>
                          </span>
                        ) : (
                          <>
                            {s.schedule}
                            {s.requiresAppointment && s.appointmentNotes ? ` (${s.appointmentNotes})` : ""}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!compact && r.publicNotes && (
                  <p className="mt-1.5 border-t border-stone-200 pt-1 text-[11px] text-stone-700">
                    {r.publicNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-stone-300 pt-3 text-[10px] text-stone-700">
          <span>Arrels Fundació · c/ Riereta 24, baixos, 08001 Barcelona · Tel. 93 441 29 90 · #nadiedurmiendoenlacalle</span>
          <span>Escanea el QR superior para consultar horarios actualizados en tiempo real.</span>
        </footer>
      </main>
    </div>
  );
}

export default function PrintPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Preparando guía imprimible...</div>}>
      <PrintGuideInner />
    </Suspense>
  );
}
