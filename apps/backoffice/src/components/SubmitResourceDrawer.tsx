"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BARCELONA_DISTRICTS,
  PetsPolicy,
  PublicResource,
  SERVICE_CATEGORIES,
  ServiceCategory,
  TriageFlag,
} from "@/lib/types";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardEdit,
  Lock,
  PlusCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";

type TriageFeedback = {
  id: string;
  aiSummary: string;
  reliabilityScore: number;
  directAccessStatus: string;
  flags: TriageFlag[];
};

interface SubmitResourceDrawerProps {
  open: boolean;
  onClose: () => void;
  allResources: PublicResource[];
  initialResource?: PublicResource | null;
  initialMode?: "existing" | "new";
}

export function SubmitResourceDrawer({
  open,
  onClose,
  allResources,
  initialResource = null,
  initialMode = "existing",
}: SubmitResourceDrawerProps) {
  const [mode, setMode] = useState<"existing" | "new">(initialMode);
  const [selectedId, setSelectedId] = useState<string>(initialResource?.id || "");
  const [resourceSearch, setResourceSearch] = useState("");

  // Existing resource update fields
  const [targetServiceId, setTargetServiceId] = useState("");
  const [updateSchedule, setUpdateSchedule] = useState("");
  const [updateSummer, setUpdateSummer] = useState("");
  const [updateWomen, setUpdateWomen] = useState(false);
  const [updatePets, setUpdatePets] = useState<PetsPolicy>("no");
  const [updateTempClosed, setUpdateTempClosed] = useState(false);
  const [updateNotes, setUpdateNotes] = useState("");

  // New resource fields
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newDistrict, setNewDistrict] = useState<string>("Ciutat Vella");
  const [newMetro, setNewMetro] = useState("");
  const [newCategory, setNewCategory] = useState<ServiceCategory>("food");
  const [newSubcategory, setNewSubcategory] = useState("");
  const [newSchedule, setNewSchedule] = useState("");
  const [newDirectAccess, setNewDirectAccess] = useState(true);
  const [newWomen, setNewWomen] = useState(false);
  const [newPets, setNewPets] = useState<PetsPolicy>("no");
  const [newNotes, setNewNotes] = useState("");

  // Shared internal contact fields (private)
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [feedback, setFeedback] = useState<TriageFeedback | null>(null);

  const selectedResource =
    allResources.find((r) => r.id === selectedId) || null;

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    setErrorMsg("");
    if (initialResource) {
      setMode("existing");
      setSelectedId(initialResource.id);
    } else {
      setMode(initialMode);
      setSelectedId("");
    }
  }, [open, initialResource, initialMode]);

  useEffect(() => {
    if (!selectedResource) return;
    const firstSvc = selectedResource.services[0];
    setTargetServiceId(firstSvc?.id || "");
    setUpdateSchedule(firstSvc?.schedule || "");
    setUpdateSummer(selectedResource.summerExceptions || "");
    setUpdateWomen(selectedResource.womenAdapted);
    setUpdatePets(selectedResource.petsAllowed);
    setUpdateTempClosed(Boolean(selectedResource.temporarilyClosed));
    setUpdateNotes(selectedResource.publicNotes || "");
  }, [selectedResource]);

  if (!open) return null;

  const filteredResources = allResources.filter((r) =>
    `${r.mapNumber} ${r.name} ${r.address} ${r.district}`
      .toLowerCase()
      .includes(resourceSearch.toLowerCase())
  );

  async function handleConfirmNoChanges() {
    if (!selectedResource) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: contactName.trim() || selectedResource.name,
          senderHandle: contactEmail.trim() || "dashboard-partner-confirm",
          resourceId: selectedResource.id,
          rawContent: `Confirmación rápida desde el panel: todos los datos publicados de ${selectedResource.name} siguen vigentes sin cambios.`,
          proposedData: {
            name: selectedResource.name,
            address: selectedResource.address,
            district: selectedResource.district,
            isConfirmationOnly: true,
            directAccess: true,
            internalContactName: contactName.trim() || undefined,
            internalContactEmail: contactEmail.trim() || undefined,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "No se pudo enviar la confirmación.");
        return;
      }
      setFeedback({
        id: json.intake.id,
        aiSummary: json.intake.aiSummary,
        reliabilityScore: json.intake.reliabilityScore,
        directAccessStatus: json.intake.directAccessStatus,
        flags: json.intake.flags || [],
      });
    } catch {
      setErrorMsg("Error de conexión al enviar la confirmación.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitExisting(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedResource) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const svc = selectedResource.services.find((s) => s.id === targetServiceId);
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: contactName.trim() || selectedResource.name,
          senderHandle: contactEmail.trim() || "dashboard-partner-update",
          resourceId: selectedResource.id,
          rawContent: `Actualización para ${selectedResource.name} (${selectedResource.address})${
            svc ? ` — ${svc.subcategory}` : ""
          }: ${updateSchedule}. ${updateSummer} ${updateNotes} ${
            updateTempClosed ? "Aviso de cierre temporal." : ""
          }`.trim(),
          proposedData: {
            name: selectedResource.name,
            address: selectedResource.address,
            district: selectedResource.district,
            targetServiceId: svc?.id,
            category: svc?.category,
            subcategory: svc?.subcategory,
            schedule: updateSchedule.trim() || undefined,
            summerExceptions: updateSummer.trim(),
            womenAdapted: updateWomen,
            petsAllowed: updatePets,
            temporaryClosure: updateTempClosed,
            directAccess: true,
            publicNotes: updateNotes.trim(),
            internalContactName: contactName.trim() || undefined,
            internalContactEmail: contactEmail.trim() || undefined,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "No se pudo enviar la actualización.");
        return;
      }
      setFeedback({
        id: json.intake.id,
        aiSummary: json.intake.aiSummary,
        reliabilityScore: json.intake.reliabilityScore,
        directAccessStatus: json.intake.directAccessStatus,
        flags: json.intake.flags || [],
      });
    } catch {
      setErrorMsg("Error de conexión al enviar los cambios.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitNew(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "partner_form",
          senderName: contactName.trim() || newName.trim(),
          senderHandle: contactEmail.trim() || "dashboard-new-resource",
          rawContent: `Propuesta de nuevo recurso: ${newName.trim()} (${newAddress.trim()}, ${newDistrict}). Servicio: ${
            newSubcategory.trim() || newCategory
          }. Horario: ${newSchedule.trim()}. ${newNotes.trim()} ${
            newDirectAccess
              ? "Acceso directo sin derivación."
              : "Requiere derivación de Servicios Sociales."
          }`.trim(),
          proposedData: {
            name: newName.trim(),
            address: newAddress.trim(),
            district: newDistrict,
            metro: newMetro.trim() || undefined,
            category: newCategory,
            subcategory: newSubcategory.trim() || undefined,
            schedule: newSchedule.trim(),
            directAccess: newDirectAccess,
            womenAdapted: newWomen,
            petsAllowed: newPets,
            publicNotes: newNotes.trim() || undefined,
            internalContactName: contactName.trim() || undefined,
            internalContactEmail: contactEmail.trim() || undefined,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "No se pudo enviar la propuesta.");
        return;
      }
      setFeedback({
        id: json.intake.id,
        aiSummary: json.intake.aiSummary,
        reliabilityScore: json.intake.reliabilityScore,
        directAccessStatus: json.intake.directAccessStatus,
        flags: json.intake.flags || [],
      });
    } catch {
      setErrorMsg("Error de conexión al enviar la propuesta.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 bg-[#FAF8F6] px-6 py-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              Revisión humana Arrels antes de publicar
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-stone-900">
              Añadir o actualizar información
            </h2>
            <p className="text-xs text-stone-600">
              Envía cambios de horario, cierres temporales o un recurso nuevo. Pasa por el filtro
              automático y entra en la bandeja de Arrels sin alterar la guía pública hasta su
              aprobación.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/70 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        {!feedback && (
          <div className="grid grid-cols-2 gap-2 border-b border-stone-200 bg-white px-6 py-3">
            <button
              type="button"
              onClick={() => setMode("existing")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                mode === "existing"
                  ? "bg-[#8A2003] text-white shadow-xs"
                  : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              }`}
            >
              <ClipboardEdit className="h-4 w-4" />
              Actualizar centro existente
            </button>
            <button
              type="button"
              onClick={() => setMode("new")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                mode === "new"
                  ? "bg-[#8A2003] text-white shadow-xs"
                  : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Proponer centro nuevo
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {errorMsg && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
              {errorMsg}
            </div>
          )}

          {feedback ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
                <div className="flex items-center gap-2 text-emerald-900">
                  <CheckCircle2 className="h-6 w-6 shrink-0" />
                  <div>
                    <h3 className="text-base font-extrabold">
                      Enviado a la bandeja de revisión de Arrels
                    </h3>
                    <p className="text-xs text-emerald-800">
                      Referencia: <code className="font-mono font-bold">{feedback.id}</code> · La
                      guía pública no ha cambiado todavía.
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/90 p-3">
                    <p className="text-[11px] font-semibold text-stone-500">Fiabilidad inicial</p>
                    <p className="mt-0.5 text-sm font-extrabold text-stone-900">
                      {feedback.reliabilityScore}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/90 p-3">
                    <p className="text-[11px] font-semibold text-stone-500">Acceso directo</p>
                    <p className="mt-0.5 text-sm font-extrabold text-stone-900">
                      {feedback.directAccessStatus === "referral_only_warning"
                        ? "Requiere comprobar"
                        : "Directo ✓"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-white/90 p-3 text-xs text-stone-700">
                  <p className="font-bold text-stone-900">Pre-análisis automático (5 filtros):</p>
                  <p className="mt-1">{feedback.aiSummary}</p>
                </div>

                {feedback.flags.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {feedback.flags.map((f, idx) => (
                      <div
                        key={`${f.code}-${idx}`}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          f.severity === "danger"
                            ? "border-red-300 bg-red-50 text-red-900"
                            : "border-amber-300 bg-amber-50 text-amber-900"
                        }`}
                      >
                        <div className="flex items-center gap-1 font-bold">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          {f.label}
                        </div>
                        <p className="mt-0.5 text-[11px]">{f.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#8A2003] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#681702]"
                >
                  Revisar en Panel Arrels →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setNewName("");
                    setNewAddress("");
                    setNewSchedule("");
                    setNewNotes("");
                  }}
                  className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Enviar otro aviso
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl px-3 py-2.5 text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  Volver al panel
                </button>
              </div>
            </div>
          ) : mode === "existing" ? (
            <div className="space-y-4">
              {!selectedResource ? (
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-stone-700">
                    1. Busca el centro que quieres actualizar
                  </label>
                  <input
                    type="text"
                    value={resourceSearch}
                    onChange={(e) => setResourceSearch(e.target.value)}
                    placeholder="Nombre del centro, calle, distrito o número (#1–#40)..."
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#8A2003] focus:outline-none"
                  />
                  <div className="max-h-[420px] divide-y divide-stone-100 overflow-y-auto rounded-xl border border-stone-200">
                    {filteredResources.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedId(r.id)}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition hover:bg-[#FAF8F6]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
                              {r.mapNumber}
                            </span>
                            <span className="truncate text-xs font-bold text-stone-900">
                              {r.name}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-stone-500">
                            {r.address} · {r.district}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-[#8A2003]">
                          Seleccionar →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitExisting} className="space-y-4">
                  {/* Selected resource summary + 1-click renewal */}
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50/75 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-emerald-900">
                          Centro #{selectedResource.mapNumber} · {selectedResource.district}
                        </span>
                        <h3 className="text-sm font-extrabold text-stone-900">
                          {selectedResource.name}
                        </h3>
                        <p className="text-xs text-stone-600">{selectedResource.address}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedId("")}
                        className="text-xs font-semibold text-stone-500 underline hover:text-stone-800"
                      >
                        Cambiar
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmNoChanges}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Todo sigue igual (confirmar en 1 clic) ✓
                    </button>
                  </div>

                  <p className="text-xs font-bold uppercase tracking-wide text-stone-500">
                    O edita solo lo que haya cambiado:
                  </p>

                  {selectedResource.services.length > 0 && (
                    <div>
                      <label className="mb-1 block text-xs font-bold text-stone-700">
                        Servicio a actualizar
                      </label>
                      <select
                        value={targetServiceId}
                        onChange={(e) => {
                          const sid = e.target.value;
                          setTargetServiceId(sid);
                          const svc = selectedResource.services.find((s) => s.id === sid);
                          if (svc) setUpdateSchedule(svc.schedule);
                        }}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium"
                      >
                        {selectedResource.services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.subcategory} ({s.category})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      Días y horario actualizado
                    </label>
                    <textarea
                      rows={2}
                      value={updateSchedule}
                      onChange={(e) => setUpdateSchedule(e.target.value)}
                      placeholder="Ej: De lunes a viernes de 9h a 14h"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-[#8A2003] focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-2.5 rounded-xl bg-stone-50 p-3.5 text-xs sm:grid-cols-2">
                    <label className="flex items-center gap-2 font-semibold text-red-700">
                      <input
                        type="checkbox"
                        checked={updateTempClosed}
                        onChange={(e) => setUpdateTempClosed(e.target.checked)}
                        className="accent-red-700"
                      />
                      Avisar de cierre temporal / avería
                    </label>
                    <label className="flex items-center gap-2 font-semibold text-stone-800">
                      <input
                        type="checkbox"
                        checked={updateWomen}
                        onChange={(e) => setUpdateWomen(e.target.checked)}
                        className="accent-[#8A2003]"
                      />
                      Adaptado a mujeres
                    </label>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-semibold text-stone-700">
                        Animales de compañía
                      </label>
                      <select
                        value={updatePets}
                        onChange={(e) => setUpdatePets(e.target.value as PetsPolicy)}
                        className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="no">No se permiten</option>
                        <option value="entrance">Pueden quedarse en la entrada</option>
                        <option value="yes">Sí, pueden entrar dentro</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      Excepciones de verano / festivos
                    </label>
                    <input
                      value={updateSummer}
                      onChange={(e) => setUpdateSummer(e.target.value)}
                      placeholder="Ej: En agosto abierto solo mañanas"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-stone-700">
                      Notas públicas / condiciones de acceso
                    </label>
                    <textarea
                      rows={2}
                      value={updateNotes}
                      onChange={(e) => setUpdateNotes(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                  </div>

                  {/* Private Contact */}
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-900">
                      <Lock className="h-3.5 w-3.5" />
                      Contacto interno (privado — nunca se publica)
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Tu nombre / cargo"
                        className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="correo@entidad.org"
                        className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8A2003] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#681702] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Analizando y enviando..." : "Enviar cambios a revisión Arrels"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmitNew} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Nombre de la entidad o recurso *
                  </label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej: Comedor Social Sant Pere"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-[#8A2003] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Dirección exacta en Barcelona *
                  </label>
                  <input
                    required
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    placeholder="Ej: c/ de Sant Pere Més Baix, 42"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-[#8A2003] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">Distrito *</label>
                  <select
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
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
                    Metro / transporte
                  </label>
                  <input
                    value={newMetro}
                    onChange={(e) => setNewMetro(e.target.value)}
                    placeholder="Ej: L1 Urquinaona"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Categoría principal *
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ServiceCategory)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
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
                    value={newSubcategory}
                    onChange={(e) => setNewSubcategory(e.target.value)}
                    placeholder="Ej: Duchas, Comedor, Consigna"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-stone-700">
                    Días y horarios de atención *
                  </label>
                  <input
                    required
                    value={newSchedule}
                    onChange={(e) => setNewSchedule(e.target.value)}
                    placeholder="Ej: De lunes a viernes de 9h a 13h"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-[#8A2003] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl bg-stone-50 p-3.5 text-xs">
                <label className="flex items-start gap-2 font-bold text-stone-900">
                  <input
                    type="checkbox"
                    checked={newDirectAccess}
                    onChange={(e) => setNewDirectAccess(e.target.checked)}
                    className="mt-0.5 accent-[#8A2003]"
                  />
                  <span>
                    Acceso directo (la persona puede acudir sin derivación de Servicios Sociales)
                  </span>
                </label>

                {!newDirectAccess && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[11px] font-semibold text-red-900">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                    <span>
                      Aviso política Arrels: la Guía de Calle solo publica recursos de acceso
                      directo. Esta propuesta entrará marcada con alerta de derivación para revisión
                      manual.
                    </span>
                  </div>
                )}

                <div className="grid gap-2 pt-1 sm:grid-cols-2">
                  <label className="flex items-center gap-2 font-semibold text-stone-800">
                    <input
                      type="checkbox"
                      checked={newWomen}
                      onChange={(e) => setNewWomen(e.target.checked)}
                      className="accent-[#8A2003]"
                    />
                    Espacio / horario adaptado a mujeres
                  </label>
                  <select
                    value={newPets}
                    onChange={(e) => setNewPets(e.target.value as PetsPolicy)}
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="no">Animales: No</option>
                    <option value="entrance">Animales: En la entrada</option>
                    <option value="yes">Animales: Dentro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-stone-700">
                  Condiciones de acceso / notas públicas
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Cita previa, excepciones de verano, bozal para perros..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-900">
                  <Lock className="h-3.5 w-3.5" />
                  Contacto interno (privado — nunca se publica)
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Nombre de contacto"
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="correo@entidad.org"
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8A2003] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#681702] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Ejecutando filtros automáticos..." : "Enviar propuesta a Arrels"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
