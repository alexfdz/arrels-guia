"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { TopNav } from "@/components/TopNav";
import { PetsPolicy, PublicResource } from "@/lib/types";
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck } from "lucide-react";

export default function PreFilledPartnerFormPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [resource, setResource] = useState<PublicResource | null>(null);
  const [loading, setLoading] = useState(true);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [targetServiceId, setTargetServiceId] = useState("");
  const [schedule, setSchedule] = useState("");
  const [summerExceptions, setSummerExceptions] = useState("");
  const [womenAdapted, setWomenAdapted] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState<PetsPolicy>("no");
  const [temporaryClosure, setTemporaryClosure] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ id: string; summary: string; flags: number } | null>(null);

  useEffect(() => {
    fetch(`/api/public/resources/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.resource) {
          const r: PublicResource = json.resource;
          setResource(r);
          setTargetServiceId(r.services[0]?.id || "");
          setSchedule(r.services[0]?.schedule || "");
          setSummerExceptions(r.summerExceptions || "");
          setWomenAdapted(r.womenAdapted);
          setPetsAllowed(r.petsAllowed);
          setTemporaryClosure(Boolean(r.temporarilyClosed));
          setNotes(r.publicNotes || "");
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function submitConfirmationOnly() {
    if (!resource) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: contactName || resource.name,
          senderHandle: contactEmail || "verified-partner-link",
          resourceId: resource.id,
          rawContent: `Confirmación anual: todos los datos publicados de ${resource.name} siguen vigentes sin cambios.`,
          proposedData: {
            name: resource.name,
            address: resource.address,
            district: resource.district,
            isConfirmationOnly: true,
            directAccess: true,
            internalContactName: contactName || undefined,
            internalContactEmail: contactEmail || undefined,
          },
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setResult({
          id: json.intake.id,
          summary: json.intake.aiSummary,
          flags: json.intake.flags?.length || 0,
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function submitUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!resource) return;
    setSubmitting(true);
    try {
      const svc = resource.services.find((s) => s.id === targetServiceId);
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: contactName || resource.name,
          senderHandle: contactEmail || "verified-partner-link",
          resourceId: resource.id,
          rawContent: `${resource.name} (${resource.address})${
            svc ? ` — ${svc.subcategory}` : ""
          }: ${schedule}. ${summerExceptions} ${notes} ${
            temporaryClosure ? "Cierre temporal / avería." : ""
          }`.trim(),
          proposedData: {
            name: resource.name,
            address: resource.address,
            district: resource.district,
            targetServiceId: svc?.id,
            category: svc?.category,
            subcategory: svc?.subcategory,
            schedule,
            summerExceptions,
            womenAdapted,
            petsAllowed,
            temporaryClosure,
            directAccess: true,
            publicNotes: notes,
            internalContactName: contactName || undefined,
            internalContactEmail: contactEmail || undefined,
          },
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setResult({
          id: json.intake.id,
          summary: json.intake.aiSummary,
          flags: json.intake.flags?.length || 0,
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F6]">
      <TopNav />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link
          href="/partner"
          className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver al Portal de Entidades
        </Link>

        {loading ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Cargando ficha publicada...
          </div>
        ) : !resource ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-600">
            No se encontró este recurso.
          </div>
        ) : result ? (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6">
            <div className="flex items-center gap-2 text-emerald-900">
              <CheckCircle2 className="h-6 w-6" />
              <h1 className="text-lg font-extrabold">Enviado a la bandeja de revisión Arrels</h1>
            </div>
            <p className="mt-2 text-sm text-emerald-900/90">
              El envío <code>{result.id}</code> ha sido analizado ({result.flags} alertas detectadas)
              y espera confirmación del equipo de Arrels. La guía publicada permanece intacta hasta
              su aprobación.
            </p>
            <p className="mt-2 rounded-xl bg-white/85 p-3 text-xs text-stone-700">
              <strong>Resumen del filtro automático:</strong> {result.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/admin"
                className="rounded-xl bg-[#8A2003] px-4 py-2 text-xs font-bold text-white"
              >
                Ver en Panel Arrels →
              </Link>
              <Link
                href="/"
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700"
              >
                Volver al panel principal
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* 1-Click Annual Renewal Card */}
            <section className="rounded-2xl border-2 border-emerald-600/30 bg-emerald-50/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                    <ShieldCheck className="h-4 w-4" /> Ficha ya rellena · Centro #{resource.mapNumber}
                  </span>
                  <h1 className="mt-1 text-xl font-extrabold text-stone-900">{resource.name}</h1>
                  <p className="text-xs text-stone-600">
                    {resource.address} · {resource.district} · Última revisión:{" "}
                    {resource.lastReviewedAt.slice(0, 10)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={submitConfirmationOnly}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Todo sigue igual (1 clic) ✓
                </button>
              </div>
            </section>

            {/* Edit Only What Changed */}
            <form
              onSubmit={submitUpdate}
              className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-700">
                ¿Ha cambiado algo? Edita solo lo necesario
              </h2>

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Lock className="h-3.5 w-3.5" />
                  Contacto interno (privado — sube la fiabilidad de la verificación)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Tu nombre y cargo"
                    className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="correo@entidad.org"
                    className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Servicio que quieres actualizar
                </label>
                <select
                  value={targetServiceId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    setTargetServiceId(sid);
                    const svc = resource.services.find((s) => s.id === sid);
                    if (svc) setSchedule(svc.schedule);
                  }}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {resource.services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.subcategory} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Días y horario actualizado
                </label>
                <textarea
                  rows={3}
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Excepciones de verano / festivos
                </label>
                <input
                  value={summerExceptions}
                  onChange={(e) => setSummerExceptions(e.target.value)}
                  placeholder="Ej: En agosto abierto solo mañanas de 9h a 12h"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 rounded-xl bg-stone-50 p-4 sm:grid-cols-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={womenAdapted}
                    onChange={(e) => setWomenAdapted(e.target.checked)}
                    className="accent-[#8A2003]"
                  />
                  Horario adaptado a mujeres
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-red-700">
                  <input
                    type="checkbox"
                    checked={temporaryClosure}
                    onChange={(e) => setTemporaryClosure(e.target.checked)}
                    className="accent-red-700"
                  />
                  Avisar de cierre temporal
                </label>
                <select
                  value={petsAllowed}
                  onChange={(e) => setPetsAllowed(e.target.value as PetsPolicy)}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="no">Animales: No</option>
                  <option value="entrance">Animales: En la entrada</option>
                  <option value="yes">Animales: Dentro</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Condiciones adicionales / notas públicas
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#8A2003] px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#681702] disabled:opacity-50"
              >
                {submitting ? "Enviando..." : "Enviar cambios a revisión Arrels"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
