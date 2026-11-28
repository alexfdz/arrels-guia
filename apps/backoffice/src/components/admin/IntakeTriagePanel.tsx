"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardEdit,
  FileSpreadsheet,
  Filter,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import {
  BARCELONA_DISTRICTS,
  CHANNEL_META,
  IntakeChannel,
  IntakeItem,
  PetsPolicy,
  ProposedUpdate,
  ResourceRecord,
  SERVICE_CATEGORIES,
  ServiceCategory,
} from "@/lib/types";

interface IntakeTriagePanelProps {
  items: IntakeItem[];
  resources: ResourceRecord[];
  onRefresh: () => Promise<void>;
  onJumpToResource: (resourceId: string) => void;
}

const DEMO_PRESETS: Array<{
  label: string;
  channel: IntakeChannel;
  senderName: string;
  senderHandle: string;
  rawContent: string;
}> = [
  {
    label: "WhatsApp: Aviso cierre temporal",
    channel: "whatsapp",
    senderName: "Voluntaria Núria (Equipo Calle)",
    senderHandle: "+34 612 889 104",
    rawContent:
      "Hola equipo! Acabamos de pasar por Centre de Dia Poble-sec (c/ Font Honrada 8) y tienen un cartel: hoy y mañana cerradas las duchas por avería en la caldera. Reabren el lunes de 9h a 11h con cita el domingo.",
  },
  {
    label: "Instagram: Rumor no verificado (Derivación)",
    channel: "instagram",
    senderName: "Ayuda BCN Stories",
    senderHandle: "@ayudabcn_stories",
    rawContent:
      "Me han dicho que en el albergue municipal ahora dan cama directa sin derivación de servicios sociales y desayuno todos los días. Compartid!!",
  },
  {
    label: "Email Oficial: Nuevo horario mujeres",
    channel: "email",
    senderName: "Equipo Metzineres",
    senderHandle: "contact-47@example.org",
    rawContent:
      "Hola Arrels, confirmamos que en Metzineres (c/ de la Lluna, 3) ampliamos el servicio de duchas y comida para mujeres los martes de 16h a 21h. Seguimos aceptando perros y animales de compañía sin problema.",
  },
];

function ChannelIcon({ channel, className = "h-4 w-4" }: { channel: IntakeChannel; className?: string }) {
  switch (channel) {
    case "whatsapp":
      return <MessageCircle className={className} />;
    case "instagram":
      return <Instagram className={className} />;
    case "email":
      return <Mail className={className} />;
    case "phone":
      return <Phone className={className} />;
    case "partner_form":
      return <Send className={className} />;
    default:
      return <FileSpreadsheet className={className} />;
  }
}

export default function IntakeTriagePanel({
  items,
  resources,
  onRefresh,
  onJumpToResource,
}: IntakeTriagePanelProps) {
  const [channelFilter, setChannelFilter] = useState<IntakeChannel | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"pending" | "all" | "done">("pending");
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id || "");
  const [showIngestModal, setShowIngestModal] = useState(false);

  // Ingest form state
  const [newChannel, setNewChannel] = useState<IntakeChannel>("whatsapp");
  const [newSender, setNewSender] = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [submittingNew, setSubmittingNew] = useState(false);

  // Action & inline edit state
  const [editedProposal, setEditedProposal] = useState<ProposedUpdate | null>(null);
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (channelFilter !== "all" && item.channel !== channelFilter) return false;
      if (statusFilter === "pending") {
        return item.triageStatus === "new" || item.triageStatus === "needs_call" || item.triageStatus === "draft";
      }
      if (statusFilter === "done") {
        return item.triageStatus === "approved_published" || item.triageStatus === "rejected";
      }
      return true;
    });
  }, [items, channelFilter, statusFilter]);

  const selected = useMemo(() => {
    return filteredItems.find((i) => i.id === selectedId) || filteredItems[0] || items[0] || null;
  }, [filteredItems, items, selectedId]);

  const matchedResource = useMemo(() => {
    if (!selected?.matchedResourceId) return null;
    return resources.find((r) => r.id === selected.matchedResourceId) || null;
  }, [selected, resources]);

  const activeProposal: ProposedUpdate = useMemo(() => {
    if (!selected) return {};
    return editedProposal ?? selected.proposedData;
  }, [selected, editedProposal]);

  function handleSelect(item: IntakeItem) {
    setSelectedId(item.id);
    setEditedProposal(null);
    setReviewerNotes(item.reviewerNotes || "");
  }

  function updateProp<K extends keyof ProposedUpdate>(key: K, value: ProposedUpdate[K]) {
    setEditedProposal((prev) => ({
      ...(prev ?? selected?.proposedData ?? {}),
      [key]: value,
    }));
  }

  async function handleIngestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newContent.trim()) return;
    setSubmittingNew(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: newChannel,
          senderName: newSender.trim() || "Fuente externa",
          senderHandle: newHandle.trim(),
          rawContent: newContent.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        await onRefresh();
        setSelectedId(data.item.id);
        setEditedProposal(null);
        setShowIngestModal(false);
        setNewSender("");
        setNewHandle("");
        setNewContent("");
        setStatusFilter("pending");
        setChannelFilter("all");
        setToast("Mensaje analizado y clasificado automáticamente en la bandeja de revisión.");
        setTimeout(() => setToast(null), 4500);
      }
    } finally {
      setSubmittingNew(false);
    }
  }

  async function handleAction(action: "approve_publish" | "needs_call" | "draft" | "reject") {
    if (!selected) return;
    setBusyAction(action);
    try {
      const res = await fetch(`/api/intake/${selected.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          reviewerNotes,
          reviewedBy: "Equipo Arrels (Validación)",
          editedProposal: activeProposal,
          targetResourceId: selected.matchedResourceId,
        }),
      });
      if (res.ok) {
        await onRefresh();
        setEditedProposal(null);
        const msgMap = {
          approve_publish: "Validado y publicado en el mapa digital y en la guía PDF al instante.",
          needs_call: "Marcado para verificación telefónica. Los datos públicos NO se han modificado.",
          draft: "Guardado como borrador pendiente de revisión.",
          reject: "Descartado de la bandeja. Los datos publicados permanecen intactos.",
        };
        setToast(msgMap[action]);
        setTimeout(() => setToast(null), 5000);
      }
    } finally {
      setBusyAction(null);
    }
  }

  const pendingCountsByChannel = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    for (const i of items) {
      if (i.triageStatus === "new" || i.triageStatus === "needs_call" || i.triageStatus === "draft") {
        counts.all = (counts.all || 0) + 1;
        counts[i.channel] = (counts[i.channel] || 0) + 1;
      }
    }
    return counts;
  }, [items]);

  return (
    <div className="space-y-4">
      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-sm">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {toast}
          </span>
          <button onClick={() => setToast(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top filter bar & Live Ingestion button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd3c3] bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#57534e]">
            <Filter className="h-3.5 w-3.5" /> Canales:
          </span>
          {(["all", "whatsapp", "instagram", "email", "phone", "partner_form"] as const).map((ch) => {
            const active = channelFilter === ch;
            const count = pendingCountsByChannel[ch] || 0;
            return (
              <button
                key={ch}
                onClick={() => setChannelFilter(ch)}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#8a2003] bg-[#8a2003] text-white"
                    : "border-[#dfd3c3] bg-[#faf7f2] text-[#44403c] hover:bg-[#f5efe6]"
                }`}
              >
                {ch !== "all" && <ChannelIcon channel={ch} className="h-3.5 w-3.5" />}
                <span>{ch === "all" ? "Todos" : CHANNEL_META[ch].label}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-bold ${
                      active ? "bg-white/25 text-white" : "bg-[#8a2003]/15 text-[#8a2003]"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-[#dfd3c3] bg-[#faf7f2] p-0.5 text-xs font-semibold">
            {(
              [
                ["pending", "Pendientes"],
                ["done", "Resueltos"],
                ["all", "Todos"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setStatusFilter(k)}
                className={`rounded-md px-2.5 py-1 transition ${
                  statusFilter === k ? "bg-white text-[#1c1917] shadow-xs" : "text-[#57534e]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowIngestModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#8a2003] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#6b1802]"
          >
            <Plus className="h-4 w-4" />
            Capturar / Evaluar Mensaje
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Queue */}
        <div className="space-y-2.5 lg:col-span-4 max-h-[760px] overflow-y-auto pr-1">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#dfd3c3] bg-white p-8 text-center text-sm text-[#57534e]">
              No hay mensajes en este filtro. Prueba a cambiar el canal o captura un mensaje nuevo.
            </div>
          ) : (
            filteredItems.map((item) => {
              const isSelected = selected?.id === item.id;
              const importanceBadge =
                item.importance === "critical"
                  ? "bg-red-100 text-red-900 border-red-300"
                  : item.importance === "high"
                    ? "bg-amber-100 text-amber-900 border-amber-300"
                    : "bg-stone-100 text-stone-700 border-stone-300";

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? "border-[#8a2003] bg-white ring-2 ring-[#8a2003]/20 shadow-sm"
                      : "border-[#dfd3c3] bg-white/85 hover:border-[#8a2003]/50 hover:bg-white"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                        CHANNEL_META[item.channel].badgeClass
                      }`}
                    >
                      <ChannelIcon channel={item.channel} className="h-3 w-3" />
                      {CHANNEL_META[item.channel].label}
                    </span>

                    <div className="flex items-center gap-1">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${importanceBadge}`}>
                        {item.importance === "critical"
                          ? "Crítica"
                          : item.importance === "high"
                            ? "Alta"
                            : item.importance === "medium"
                              ? "Media"
                              : "Baja"}
                      </span>
                      {item.triageStatus === "approved_published" && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Publicado
                        </span>
                      )}
                      {item.triageStatus === "needs_call" && (
                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                          Llamar
                        </span>
                      )}
                      {item.triageStatus === "rejected" && (
                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                          Descartado
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm font-bold text-[#1c1917] line-clamp-1">{item.senderName}</p>
                  <p className="mt-1 text-xs text-[#57534e] line-clamp-2">{item.rawContent}</p>

                  <div className="mt-2.5 flex items-center justify-between border-t border-[#f0e7db] pt-2 text-[11px]">
                    <span className="font-semibold text-[#44403c]">
                      Fiabilidad:{" "}
                      <strong
                        className={
                          item.reliabilityScore >= 80
                            ? "text-emerald-700"
                            : item.reliabilityScore >= 60
                              ? "text-amber-700"
                              : "text-red-700"
                        }
                      >
                        {item.reliabilityScore}%
                      </strong>
                    </span>
                    <span className="truncate max-w-[58%] font-medium text-[#8a2003]">
                      {item.matchedResourceName ? `→ ${item.matchedResourceName}` : "+ Nuevo recurso"}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Evaluation & Validation Workspace */}
        <div className="lg:col-span-8">
          {!selected ? (
            <div className="rounded-xl border border-[#dfd3c3] bg-white p-10 text-center text-sm text-[#57534e]">
              Selecciona un mensaje de la izquierda para evaluarlo y validarlo.
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-[#dfd3c3] bg-white p-5 shadow-sm">
              {/* Header + Raw Source */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#efe6d8] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        CHANNEL_META[selected.channel].badgeClass
                      }`}
                    >
                      <ChannelIcon channel={selected.channel} className="h-3.5 w-3.5" />
                      {CHANNEL_META[selected.channel].label}
                    </span>
                    <span className="text-xs font-medium text-[#57534e]">{selected.senderHandle}</span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold text-[#1c1917]">{selected.senderName}</h2>
                </div>

                {matchedResource && (
                  <button
                    onClick={() => onJumpToResource(matchedResource.id)}
                    className="rounded-lg border border-[#dfd3c3] bg-[#faf7f2] px-3 py-1.5 text-xs font-bold text-[#8a2003] hover:bg-[#f5efe6]"
                  >
                    Ver Ficha #{matchedResource.mapNumber} en Editor Mapa →
                  </button>
                )}
              </div>

              {/* Raw Message Box */}
              <div className="rounded-xl border border-[#e7dccb] bg-[#faf7f2] p-3.5">
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#78716c]">
                  Mensaje original recibido
                </div>
                <p className="text-sm leading-relaxed text-[#1c1917]">{selected.rawContent}</p>
              </div>

              {/* Automated Evaluation Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-[#efe6d8] bg-white p-3">
                  <div className="text-[11px] font-semibold text-[#78716c]">Importancia</div>
                  <div
                    className={`mt-1 text-sm font-extrabold uppercase ${
                      selected.importance === "critical"
                        ? "text-red-700"
                        : selected.importance === "high"
                          ? "text-amber-700"
                          : "text-[#1c1917]"
                    }`}
                  >
                    {selected.importance === "critical"
                      ? "Crítica"
                      : selected.importance === "high"
                        ? "Alta"
                        : selected.importance === "medium"
                          ? "Media"
                          : "Baja"}
                  </div>
                </div>

                <div className="rounded-xl border border-[#efe6d8] bg-white p-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#78716c]">
                    <span>Fiabilidad</span>
                    <span className="font-bold text-[#1c1917]">{selected.reliabilityScore}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full ${
                        selected.reliabilityScore >= 80
                          ? "bg-emerald-600"
                          : selected.reliabilityScore >= 60
                            ? "bg-amber-500"
                            : "bg-red-600"
                      }`}
                      style={{ width: `${selected.reliabilityScore}%` }}
                    />
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-[#44403c]">
                    {selected.reliabilityLevel === "high"
                      ? "Fuente confiable"
                      : selected.reliabilityLevel === "medium"
                        ? "Verificar detalles"
                        : "Riesgo / Sin verificar"}
                  </div>
                </div>

                <div className="rounded-xl border border-[#efe6d8] bg-white p-3">
                  <div className="text-[11px] font-semibold text-[#78716c]">Regla Acceso Directo</div>
                  <div
                    className={`mt-1 flex items-center gap-1 text-xs font-extrabold ${
                      selected.directAccessStatus === "referral_only_warning"
                        ? "text-red-700"
                        : selected.directAccessStatus === "direct"
                          ? "text-emerald-700"
                          : "text-amber-700"
                    }`}
                  >
                    {selected.directAccessStatus === "referral_only_warning" ? (
                      <>
                        <ShieldAlert className="h-4 w-4 shrink-0" /> Posible derivación
                      </>
                    ) : selected.directAccessStatus === "direct" ? (
                      <>
                        <ShieldCheck className="h-4 w-4 shrink-0" /> Acceso directo
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 shrink-0" /> Confirmar acceso
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-[#efe6d8] bg-white p-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#78716c]">
                    <span>Completitud</span>
                    <span className="font-bold text-[#1c1917]">{selected.completenessScore}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                    <div className="h-full rounded-full bg-[#8a2003]" style={{ width: `${selected.completenessScore}%` }} />
                  </div>
                  <div className="mt-1 text-[11px] text-[#57534e]">
                    {selected.completenessScore >= 80 ? "Listo para validar" : "Faltan campos"}
                  </div>
                </div>
              </div>

              {/* AI Summary & Flags */}
              <div className="rounded-xl border border-[#8a2003]/20 bg-[#fdf2ee] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8a2003]">
                  <Sparkles className="h-4 w-4" />
                  Diagnóstico automático para el equipo Arrels
                </div>
                <p className="mt-1 text-xs font-medium text-[#1c1917]">{selected.aiSummary}</p>

                {selected.flags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {selected.flags.map((f, idx) => (
                      <span
                        key={`${f.code}-${idx}`}
                        title={f.detail}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-bold ${
                          f.severity === "danger"
                            ? "border-red-300 bg-red-100 text-red-900"
                            : f.severity === "warning"
                              ? "border-amber-300 bg-amber-100 text-amber-900"
                              : "border-sky-300 bg-sky-100 text-sky-900"
                        }`}
                      >
                        <AlertTriangle className="h-3 w-3 shrink-0" />
                        {f.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Side-by-Side Diff & Editable Validation Form */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Current Published Live Record */}
                <div className="rounded-xl border border-[#dfd3c3] bg-[#faf7f2] p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#57534e]">
                      Publicado actualmente (Live)
                    </span>
                    {matchedResource && (
                      <span className="rounded bg-[#8a2003] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        Mapa #{matchedResource.mapNumber}
                      </span>
                    )}
                  </div>
                  {matchedResource ? (
                    <div className="space-y-2 text-xs text-[#292524]">
                      <div>
                        <span className="font-bold text-[#78716c]">Recurso:</span> {matchedResource.name}
                      </div>
                      <div>
                        <span className="font-bold text-[#78716c]">Dirección:</span> {matchedResource.address} (
                        {matchedResource.district})
                      </div>
                      <div>
                        <span className="font-bold text-[#78716c]">Mujeres / Perros:</span>{" "}
                        {matchedResource.womenAdapted ? "Sí mujeres" : "General"} · Perros:{" "}
                        {matchedResource.petsAllowed}
                      </div>
                      <div>
                        <span className="font-bold text-[#78716c]">Servicios actuales:</span>
                        <ul className="mt-1 space-y-1 pl-3 list-disc">
                          {matchedResource.services.map((s) => (
                            <li key={s.id}>
                              <strong>{s.subcategory}:</strong> {s.schedule}
                              {s.appointmentNotes ? ` (${s.appointmentNotes})` : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {matchedResource.summerExceptions && (
                        <div>
                          <span className="font-bold text-[#78716c]">Verano:</span> {matchedResource.summerExceptions}
                        </div>
                      )}
                      {matchedResource.internalContactName && (
                        <div className="mt-2 rounded border border-amber-200 bg-amber-50 p-2 text-[11px]">
                          <strong>Contacto interno:</strong> {matchedResource.internalContactName}{" "}
                          {matchedResource.internalContactEmail ? `(${matchedResource.internalContactEmail})` : ""}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[#57534e]">
                      No coincide con ningún recurso publicado. Si lo validas y publicas, se creará una ficha nueva en
                      el mapa y la guía.
                    </p>
                  )}
                </div>

                {/* Proposed Editable Fields */}
                <div className="rounded-xl border-2 border-[#8a2003]/30 bg-white p-3.5">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#8a2003]">
                    <ClipboardEdit className="h-3.5 w-3.5" />
                    Propuesta editable antes de publicar
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <label className="block font-bold text-[#44403c]">Nombre recurso</label>
                      <input
                        value={activeProposal.name || ""}
                        onChange={(e) => updateProp("name", e.target.value)}
                        className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-[#44403c]">Categoría</label>
                        <select
                          value={activeProposal.category || "food"}
                          onChange={(e) => updateProp("category", e.target.value as ServiceCategory)}
                          className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-2 py-1.5 text-xs"
                        >
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.labels.es}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-[#44403c]">Distrito</label>
                        <select
                          value={activeProposal.district || "Ciutat Vella"}
                          onChange={(e) => updateProp("district", e.target.value)}
                          className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-2 py-1.5 text-xs"
                        >
                          {BARCELONA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-[#44403c]">Horario propuesto</label>
                      <input
                        value={activeProposal.schedule || ""}
                        onChange={(e) => updateProp("schedule", e.target.value)}
                        placeholder="Ej: L-V 9h a 13h..."
                        className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#44403c]">Notas públicas / condiciones</label>
                      <textarea
                        rows={2}
                        value={activeProposal.publicNotes || ""}
                        onChange={(e) => updateProp("publicNotes", e.target.value)}
                        className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <label className="flex items-center gap-1.5 font-semibold text-[#1c1917]">
                        <input
                          type="checkbox"
                          checked={Boolean(activeProposal.womenAdapted)}
                          onChange={(e) => updateProp("womenAdapted", e.target.checked)}
                          className="accent-[#8a2003]"
                        />
                        Adaptado mujeres
                      </label>
                      <label className="flex items-center gap-1.5 font-semibold text-[#1c1917]">
                        <span>Perros:</span>
                        <select
                          value={activeProposal.petsAllowed || "no"}
                          onChange={(e) => updateProp("petsAllowed", e.target.value as PetsPolicy)}
                          className="rounded border border-[#dfd3c3] px-1.5 py-0.5 text-xs"
                        >
                          <option value="yes">Sí (entran)</option>
                          <option value="entrance">En la entrada</option>
                          <option value="no">No</option>
                        </select>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reviewer Note & Human-in-the-loop Gate */}
              <div className="space-y-3 border-t border-[#efe6d8] pt-4">
                <div>
                  <label className="block text-xs font-bold text-[#44403c]">
                    Nota interna de validación Arrels (no se publica)
                  </label>
                  <input
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    placeholder="Ej: Llamado a la entidad y confirmado el cambio con coordinación..."
                    className="mt-1 w-full rounded-lg border border-[#dfd3c3] bg-[#faf7f2] px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-medium text-[#78716c]">
                    Regla Arrels: Ningún cambio se publica hasta que una persona autorizada pulsa{" "}
                    <strong>Validar y Publicar</strong>.
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      disabled={busyAction !== null}
                      onClick={() => handleAction("reject")}
                      className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-800 hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      Descartar
                    </button>
                    <button
                      disabled={busyAction !== null}
                      onClick={() => handleAction("needs_call")}
                      className="flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-50"
                    >
                      <Phone className="h-4 w-4" />
                      Llamar antes
                    </button>
                    <button
                      disabled={busyAction !== null}
                      onClick={() => handleAction("approve_publish")}
                      className="flex items-center gap-1.5 rounded-lg bg-[#8a2003] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#6b1802] disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {busyAction === "approve_publish" ? "Publicando..." : "Validar y Publicar"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ingest / Simulate New Omnichannel Message Modal */}
      {showIngestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-[#dfd3c3] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#efe6d8] pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#1c1917]">
                  Capturar y Evaluar Mensaje Multicanal
                </h3>
                <p className="text-xs text-[#57534e]">
                  Pega cualquier mensaje de WhatsApp, Instagram, Email o nota telefónica. El motor detecta recurso,
                  fiabilidad, acceso directo y conflictos.
                </p>
              </div>
              <button
                onClick={() => setShowIngestModal(false)}
                className="rounded-lg p-1.5 text-[#57534e] hover:bg-[#f5efe6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 1-Click Demo Presets */}
            <div className="mt-3">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8a2003]">
                Ejemplos rápidos para demo en directo:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setNewChannel(p.channel);
                      setNewSender(p.senderName);
                      setNewHandle(p.senderHandle);
                      setNewContent(p.rawContent);
                    }}
                    className="rounded-lg border border-[#dfd3c3] bg-[#faf7f2] px-2.5 py-1.5 text-xs font-semibold text-[#1c1917] hover:border-[#8a2003] hover:bg-[#fdf2ee]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleIngestSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#44403c]">Plataforma / Canal</label>
                  <select
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value as IntakeChannel)}
                    className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="instagram">Instagram</option>
                    <option value="email">Email</option>
                    <option value="phone">Llamada Telefónica</option>
                    <option value="partner_form">Formulario Entidad</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#44403c]">Remitente</label>
                  <input
                    value={newSender}
                    onChange={(e) => setNewSender(e.target.value)}
                    placeholder="Ej: Voluntario o Entidad"
                    className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#44403c]">Usuario / Email / Tel.</label>
                  <input
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value)}
                    placeholder="@usuario, email o teléfono"
                    className="mt-1 w-full rounded-lg border border-[#dfd3c3] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44403c]">Contenido del mensaje / publicación</label>
                <textarea
                  required
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Pega aquí el mensaje de WhatsApp, post de Instagram, email o nota de llamada..."
                  className="mt-1 w-full rounded-lg border border-[#dfd3c3] p-3 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowIngestModal(false)}
                  className="rounded-lg border border-[#dfd3c3] px-4 py-2 text-xs font-bold text-[#44403c]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingNew}
                  className="flex items-center gap-1.5 rounded-lg bg-[#8a2003] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#6b1802] disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  {submittingNew ? "Evaluando..." : "Analizar y Enviar a Bandeja"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
