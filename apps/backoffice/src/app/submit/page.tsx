"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Info, Send, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  BARCELONA_DISTRICTS,
  PetsPolicy,
  ResourceRecord,
  SERVICE_CATEGORIES,
  ServiceCategory,
} from "@/lib/types";

function SubmitFormInner() {
  const searchParams = useSearchParams();
  const initialResId = searchParams.get("resourceId") || "";

  const [resources, setResources] = useState<ResourceRecord[]>([]);
  const [selectedResId, setSelectedResId] = useState<string>(initialResId);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState<string>("Ciutat Vella");
  const [metro, setMetro] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("food");
  const [schedule, setSchedule] = useState("");
  const [requiresAppointment, setRequiresAppointment] = useState(false);
  const [appointmentNotes, setAppointmentNotes] = useState("");
  const [womenAdapted, setWomenAdapted] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState<PetsPolicy>("no");
  const [directAccess, setDirectAccess] = useState(true);
  const [summerExceptions, setSummerExceptions] = useState("");
  const [publicNotes, setPublicNotes] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/resources")
      .then((r) => r.json())
      .then((d) => setResources(d.resources || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedResId || resources.length === 0) return;
    const found = resources.find((r) => r.id === selectedResId);
    if (!found) return;
    setName(found.name);
    setAddress(found.address);
    setDistrict(found.district);
    setMetro(found.metro);
    setCategory(found.services[0]?.category || "rest");
    setSchedule(found.services[0]?.schedule || "");
    setRequiresAppointment(Boolean(found.services[0]?.requiresAppointment));
    setAppointmentNotes(found.services[0]?.appointmentNotes || "");
    setWomenAdapted(found.womenAdapted);
    setPetsAllowed(found.petsAllowed);
    setDirectAccess(found.directAccess);
    setSummerExceptions(found.summerExceptions);
    setPublicNotes(found.publicNotes);
  }, [selectedResId, resources]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const rawContent = [
        `Actualización enviada desde Formulario de Entidades para "${name}" (${address}, ${district}).`,
        `Horario: ${schedule}.`,
        directAccess
          ? "Confirman que el servicio es de acceso directo (sin derivación)."
          : "AVISO: La entidad indica que requiere derivación de Servicios Sociales.",
        requiresAppointment ? `Cita previa: ${appointmentNotes || "Sí"}.` : "",
        womenAdapted ? "Dispone de espacio/horario específico para mujeres." : "",
        petsAllowed !== "no" ? `Animales de compañía: ${petsAllowed}.` : "",
        summerExceptions ? `Excepciones verano: ${summerExceptions}.` : "",
        publicNotes ? `Notas: ${publicNotes}` : "",
      ]
        .filter(Boolean)
        .join(" ");

      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: contactName || name,
          senderHandle: contactEmail || "Formulario Web Entidades",
          rawContent,
          explicitResourceId: selectedResId || null,
          explicitProposal: {
            name,
            address,
            district,
            metro,
            category,
            schedule,
            requiresAppointment,
            appointmentNotes,
            womenAdapted,
            petsAllowed,
            directAccess,
            summerExceptions,
            publicNotes,
            internalContactName: contactName,
            internalContactEmail: contactEmail,
          },
        }),
      });
      if (res.ok) {
        setSubmitted(true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-[#dfd3c3] bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-[#efe6d8] pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf2ee] px-3 py-1 text-xs font-bold text-[#8a2003]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Enlace privado para entidades · Sustituye a Jotform
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#1c1917]">
            Actualizar datos de tu recurso en la Guía de Calle de Arrels
          </h1>
          <p className="mt-1 text-sm text-[#57534e]">
            Si ya apareces en la guía, selecciona tu entidad para revisar tus datos actuales sin volver a rellenar
            todo. Los cambios llegan a revisión de Arrels y <strong>no modifican la guía pública hasta ser validados</strong>.
          </p>
        </div>

        {submitted ? (
          <div className="my-8 rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
            <h2 className="mt-3 text-lg font-extrabold text-emerald-950">
              ¡Información enviada al equipo de Arrels!
            </h2>
            <p className="mt-1 text-sm text-emerald-900">
              Tu propuesta ha entrado en la bandeja de revisión pendiente. El equipo de Arrels verificará los cambios
              antes de publicarlos en el mapa digital y las guías en papel.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/admin"
                className="rounded-lg bg-[#8a2003] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#6b1802]"
              >
                Ver en Bandeja de Revisión (Back Office) →
              </Link>
              <button
                onClick={() => setSubmitted(false)}
                className="rounded-lg border border-emerald-400 bg-white px-4 py-2 text-xs font-bold text-emerald-900"
              >
                Enviar otra actualización
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Pre-fill selector */}
            <div className="rounded-xl border border-[#dfd3c3] bg-[#faf7f2] p-4">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#8a2003]">
                ¿Tu entidad ya está en la guía? (Auto-rellenar datos actuales)
              </label>
              <select
                value={selectedResId}
                onChange={(e) => setSelectedResId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#dfd3c3] bg-white px-3 py-2 text-sm font-medium"
              >
                <option value="">+ Proponer un recurso nuevo</option>
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    #{r.mapNumber} — {r.name} ({r.address})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#44403c]">Nombre de la entidad / recurso *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403c]">Dirección en Barcelona *</label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: c/ de la Riereta, 24"
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403c]">Distrito *</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                >
                  {BARCELONA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403c]">Metro / Transporte cercano</label>
                <input
                  value={metro}
                  onChange={(e) => setMetro(e.target.value)}
                  placeholder="Ej: L2 y L3 Paral·lel"
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403c]">Tipología principal del servicio *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                >
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.labels.es}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#44403c]">Días y horarios de atención *</label>
                <input
                  required
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="Ej: De lunes a viernes de 9h a 13h y de 15:30h a 18:30h"
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Direct access & conditions */}
            <div className="space-y-3 rounded-xl border border-[#dfd3c3] bg-[#faf7f2] p-4 text-sm">
              <label className="flex items-start gap-2.5 font-semibold text-[#1c1917]">
                <input
                  type="checkbox"
                  checked={directAccess}
                  onChange={(e) => setDirectAccess(e.target.checked)}
                  className="mt-1 accent-[#8a2003]"
                />
                <span>
                  El servicio es de <strong>acceso directo</strong> (la persona puede acudir sin derivación de
                  trabajador/a social).
                </span>
              </label>

              <div className="flex flex-wrap gap-5 pt-1 text-xs">
                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={requiresAppointment}
                    onChange={(e) => setRequiresAppointment(e.target.checked)}
                    className="accent-[#8a2003]"
                  />
                  Requiere cita previa
                </label>

                <label className="flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={womenAdapted}
                    onChange={(e) => setWomenAdapted(e.target.checked)}
                    className="accent-[#8a2003]"
                  />
                  Servicio / horario adaptado a mujeres
                </label>

                <label className="flex items-center gap-1.5 font-semibold">
                  <span>Animales de compañía:</span>
                  <select
                    value={petsAllowed}
                    onChange={(e) => setPetsAllowed(e.target.value as PetsPolicy)}
                    className="rounded border border-[#dfd3c3] bg-white px-2 py-1 text-xs"
                  >
                    <option value="yes">Sí, pueden entrar</option>
                    <option value="entrance">Pueden quedarse en la entrada</option>
                    <option value="no">No</option>
                  </select>
                </label>
              </div>

              {requiresAppointment && (
                <input
                  value={appointmentNotes}
                  onChange={(e) => setAppointmentNotes(e.target.value)}
                  placeholder="¿Cómo y cuándo se pide la cita previa?"
                  className="w-full rounded-lg border border-[#dfd3c3] bg-white px-3 py-1.5 text-xs"
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-[#44403c]">Excepciones verano / festivos</label>
                <input
                  value={summerExceptions}
                  onChange={(e) => setSummerExceptions(e.target.value)}
                  placeholder="Ej: Cerrado en agosto..."
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#44403c]">Observaciones para el público</label>
                <input
                  value={publicNotes}
                  onChange={(e) => setPublicNotes(e.target.value)}
                  placeholder="Condiciones de acceso u otras notas"
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                <Info className="h-4 w-4" /> Datos de contacto interno (solo para verificación por Arrels — no públicos)
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Tu nombre y cargo *"
                  className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  required
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email de contacto de la entidad *"
                  className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-[#8a2003] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#6b1802] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Enviando..." : "Enviar a Revisión de Arrels"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

export default function SubmitPage() {
  return (
    <div className="min-h-screen bg-kraft-paper">
      <Navbar />
      <Suspense fallback={<div className="p-10 text-center text-sm">Cargando formulario...</div>}>
        <SubmitFormInner />
      </Suspense>
    </div>
  );
}
