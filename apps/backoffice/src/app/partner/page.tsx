"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TopNav } from "@/components/TopNav";
import {
  BARCELONA_DISTRICTS,
  PetsPolicy,
  PublicResource,
  PublicResourcesResponse,
  SERVICE_CATEGORIES,
  ServiceCategory,
} from "@/lib/types";
import {
  CheckCircle2,
  ClipboardEdit,
  Lock,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

export default function PartnerPortalPage() {
  const [resources, setResources] = useState<PublicResource[]>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"existing" | "new">("existing");

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState<string>("Ciutat Vella");
  const [metro, setMetro] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("food");
  const [subcategory, setSubcategory] = useState("");
  const [schedule, setSchedule] = useState("");
  const [directAccess, setDirectAccess] = useState(true);
  const [womenAdapted, setWomenAdapted] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState<PetsPolicy>("no");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [triageSummary, setTriageSummary] = useState<string>("");

  useEffect(() => {
    fetch("/api/public/resources?includeAllServices=true")
      .then((r) => r.json())
      .then((json: PublicResourcesResponse) => {
        setResources(json.allForDisplay || []);
      })
      .catch(() => {});
  }, []);

  const filtered = resources.filter((r) =>
    `${r.mapNumber} ${r.name} ${r.address} ${r.district}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  async function handleSubmitNew(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: senderName || orgName,
          senderHandle: senderEmail || "partner-web-form",
          rawContent: `${orgName} (${address}, ${district}). Servicio: ${
            subcategory || category
          }. Horario: ${schedule}. ${notes} ${
            directAccess ? "Acceso directo." : "Requiere derivación de servicios sociales."
          }`.trim(),
          proposedData: {
            name: orgName,
            address,
            district,
            metro: metro || undefined,
            category,
            subcategory: subcategory || undefined,
            schedule,
            directAccess,
            womenAdapted,
            petsAllowed,
            publicNotes: notes || undefined,
            internalContactName: senderName || undefined,
            internalContactEmail: senderEmail || undefined,
          },
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setSubmittedId(json.intake?.id || "ok");
        setTriageSummary(json.intake?.aiSummary || "");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F6]">
      <TopNav />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5" /> Sustituye al formulario Jotform manual
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-stone-900">
            Portal de Entidades — Añadir o actualizar datos
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Actualiza tu centro con la ficha ya rellena en segundos o propón un nuevo recurso de
            acceso directo. Todos los envíos pasan por validación del equipo de Arrels antes de
            publicarse.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("existing")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                mode === "existing"
                  ? "bg-[#8A2003] text-white shadow-xs"
                  : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              <ClipboardEdit className="h-4 w-4" />
              Actualizar centro existente (ficha pre-rellena)
            </button>
            <button
              type="button"
              onClick={() => setMode("new")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                mode === "new"
                  ? "bg-[#8A2003] text-white shadow-xs"
                  : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Proponer nuevo recurso
            </button>
          </div>
        </div>

        {mode === "existing" ? (
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Busca tu entidad por nombre, calle, distrito o número (#1–#40)..."
                className="w-full rounded-xl border border-stone-300 bg-[#FAF8F6] py-2 pl-9 pr-3 text-sm focus:border-[#8A2003] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="divide-y divide-stone-100">
              {filtered.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-[11px] font-bold text-white">
                        {r.mapNumber}
                      </span>
                      <span className="text-sm font-bold text-stone-900">{r.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {r.address} · {r.district} · Última revisión {r.lastReviewedAt.slice(0, 10)}
                    </p>
                  </div>
                  <Link
                    href={`/partner/${r.id}`}
                    className="rounded-xl border border-[#8A2003] px-3.5 py-1.5 text-xs font-bold text-[#8A2003] transition hover:bg-[#8A2003] hover:text-white"
                  >
                    Abrir ficha pre-rellena →
                  </Link>
                </div>
              ))}
            </div>
          </section>
        ) : submittedId ? (
          <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6">
            <div className="flex items-center gap-2 text-emerald-900">
              <CheckCircle2 className="h-6 w-6" />
              <h2 className="text-lg font-extrabold">Enviado para validación de Arrels</h2>
            </div>
            <p className="mt-2 text-sm text-emerald-900/90">
              Tu propuesta (ID: <code>{submittedId}</code>) ha pasado por el análisis automático y
              se ha añadido a la bandeja de revisión de Arrels. La guía pública no se modifica hasta
              que Arrels la apruebe.
            </p>
            {triageSummary && (
              <p className="mt-2 rounded-xl bg-white/85 p-3 text-xs text-stone-700">
                <strong>Pre-análisis automático:</strong> {triageSummary}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/admin"
                className="rounded-xl bg-[#8A2003] px-4 py-2 text-xs font-bold text-white hover:bg-[#681702]"
              >
                Revisar en Panel Arrels →
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmittedId(null);
                  setOrgName("");
                  setAddress("");
                  setSchedule("");
                  setNotes("");
                }}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700"
              >
                Enviar otra propuesta
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitNew}
            className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Nombre de la entidad / recurso *
                </label>
                <input
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Ej: Comedor Social Sant Pere"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Dirección en Barcelona *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: c/ Sant Pere Més Baix, 42"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">Distrito</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {BARCELONA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Metro / Transporte cercano
                </label>
                <input
                  value={metro}
                  onChange={(e) => setMetro(e.target.value)}
                  placeholder="Ej: L1 Urquinaona"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Categoría principal del servicio
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.labels.es}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Subtipo de servicio
                </label>
                <input
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="Ej: Duchas, Consigna, Desayunos"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Días y horarios de apertura *
              </label>
              <input
                required
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Ej: De lunes a viernes de 9h a 13h"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-3 rounded-xl bg-stone-50 p-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={directAccess}
                    onChange={(e) => setDirectAccess(e.target.checked)}
                    className="accent-[#8A2003]"
                  />
                  Acceso directo (sin derivación)
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <input
                    type="checkbox"
                    checked={womenAdapted}
                    onChange={(e) => setWomenAdapted(e.target.checked)}
                    className="accent-[#8A2003]"
                  />
                  Espacio / horario mujeres
                </label>
                <select
                  value={petsAllowed}
                  onChange={(e) => setPetsAllowed(e.target.value as PetsPolicy)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="no">Animales: No permitidos</option>
                  <option value="entrance">Animales: En la entrada</option>
                  <option value="yes">Animales: Permitidos dentro</option>
                </select>
              </div>
              {!directAccess && (
                <p className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-red-700" />
                  La Guía de Calle solo incluye recursos de acceso directo. Se marcará con alerta
                  para revisión manual de Arrels.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-stone-700">
                Condiciones de acceso / notas de verano
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cita previa, horarios de agosto, normas para perros..."
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Lock className="h-3.5 w-3.5" />
                Contacto interno (privado — nunca se publica en la guía)
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Nombre de la persona de contacto"
                  className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="correo@entidad.org"
                  className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#8A2003] px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#681702] disabled:opacity-50"
            >
              {submitting ? "Analizando con filtros automáticos..." : "Enviar a validación Arrels"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
