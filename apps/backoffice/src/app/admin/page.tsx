"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { TopNav } from "@/components/TopNav";
import { AdminTriageCard } from "@/components/AdminTriageCard";
import { AdminExcelAuditTab } from "@/components/AdminExcelAuditTab";
import {
  BARCELONA_DISTRICTS,
  DISTRICT_CENTERS,
  IntakeChannel,
  IntakeItem,
  PetsPolicy,
  ProposedUpdate,
  ResourceRecord,
  ResourceService,
  SERVICE_CATEGORIES,
  ServiceCategory,
  VersionEntry,
} from "@/lib/types";
import {
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Database,
  Download,
  FileSpreadsheet,
  Inbox,
  Lock,
  MessageSquareShare,
  Plus,
  Power,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

interface AdminStorePayload {
  schemaVersion: string;
  lastPublishedAt: string;
  resources: ResourceRecord[];
  intakeQueue: IntakeItem[];
  versions: VersionEntry[];
  stats: {
    totalResources: number;
    publishedActive: number;
    inactiveCount: number;
    totalServices: number;
    pendingIntakeCount: number;
    criticalIntakeCount: number;
    freshness: { freshCount: number; checkSoonCount: number; staleCount: number };
  };
  analytics: {
    districts: Array<{
      district: string;
      total: number;
      hygiene: number;
      food: number;
      women: number;
      pets: number;
    }>;
    categories: Array<{ id: string; label: string; color: string; count: number }>;
  };
}

const SIMULATOR_PRESETS: Array<{
  title: string;
  channel: IntakeChannel;
  senderName: string;
  senderHandle: string;
  rawContent: string;
}> = [
  {
    title: "WhatsApp: Aviso de cierre de duchas",
    channel: "whatsapp",
    senderName: "Equipo Calle Arrels",
    senderHandle: "+34 612 998 221",
    rawContent:
      "Aviso desde calle: en Centre Obert Heura (Av. República Argentina, 24) hoy las duchas están cerradas por avería de agua caliente. Reabren mañana de 11h a 13h.",
  },
  {
    title: "Instagram: Rumor de albergue (pide derivación)",
    channel: "instagram",
    senderName: "@ayuda_viral_bcn",
    senderHandle: "@ayuda_viral_bcn",
    rawContent:
      "Dicen que en el albergue municipal dan camas para dormir hoy sin derivación y sin trabajador social! Alguien sabe si es verdad?",
  },
  {
    title: "Correo: Horario al revés (18h a 14:30h) + GPS erróneo",
    channel: "email",
    senderName: "Parròquia Sant Fèlix Africà",
    senderHandle: "contact-60@example.org",
    rawContent:
      "Actualizamos ropero en Carrer de Sardenya, 29 (coords 43.39086, 2.19005): martes y jueves de 18h a 14:30h. Acceso directo, pueden entrar perros.",
  },
];

export default function AdminBackofficePage() {
  const [pin, setPin] = useState("");
  const [authedPin, setAuthedPin] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<{ demoMode: boolean; configured: boolean }>({
    demoMode: false,
    configured: true,
  });
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState<AdminStorePayload | null>(null);
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<"triage" | "resources" | "excel" | "analytics">("triage");
  const [queueFilter, setQueueFilter] = useState<"pending" | "approved" | "rejected" | "all">(
    "pending"
  );
  const [resSearch, setResSearch] = useState("");
  const [resDistrictFilter, setResDistrictFilter] = useState("");
  const [resCategoryFilter, setResCategoryFilter] = useState("");
  const [freshnessFilter, setFreshnessFilter] = useState<"all" | "stale" | "soon" | "fresh">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string>("");

  // Simulator modal
  const [showSim, setShowSim] = useState(false);
  const [simChannel, setSimChannel] = useState<IntakeChannel>("whatsapp");
  const [simSender, setSimSender] = useState("");
  const [simHandle, setSimHandle] = useState("");
  const [simContent, setSimContent] = useState("");
  const [simSubmitting, setSimSubmitting] = useState(false);

  // Create new resource modal (direct Arrels staff creation)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [newCenter, setNewCenter] = useState({
    name: "",
    address: "",
    district: "Ciutat Vella",
    metro: "",
    phone: "",
    initialCategory: "food" as ServiceCategory,
    initialSubcategory: "Comedor / Alimentación",
    initialSchedule: "De lunes a viernes de 9h a 14h",
    womenAdapted: false,
    petsAllowed: "no" as PetsPolicy,
    publicNotes: "",
    summerExceptions: "",
    internalContactName: "",
    internalContactEmail: "",
    internalNotes: "",
  });

  // Resource detail/edit modal
  const [editingResource, setEditingResource] = useState<ResourceRecord | null>(null);

  // Verified map pin for manually created centres
  const [newCenterCoords, setNewCenterCoords] = useState({ lat: "", lng: "", status: "" });
  async function handleLocateNewCenter() {
    if (!authedPin || !newCenter.address.trim()) {
      setNewCenterCoords((c) => ({ ...c, status: "Escribe primero la dirección." }));
      return;
    }
    setNewCenterCoords((c) => ({ ...c, status: "Buscando en el mapa…" }));
    const res = await fetch(`/api/admin/geocode?address=${encodeURIComponent(newCenter.address)}`, {
      headers: { "x-arrels-admin-pin": authedPin },
    });
    const json = await res.json();
    if (!res.ok) {
      setNewCenterCoords((c) => ({ ...c, status: json.error || "No encontrada." }));
      return;
    }
    setNewCenterCoords({
      lat: String(json.lat),
      lng: String(json.lng),
      status: json.approximate
        ? `≈ Número no mapeado — pin en la calle: ${json.displayName}. Ajusta si hace falta.`
        : `✓ Encontrada: ${json.displayName}`,
    });
    if (json.district) setNewCenter((n) => ({ ...n, district: json.district }));
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3800);
  };

  const loadStore = useCallback(
    async (activePin: string) => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/store", {
          headers: { "x-arrels-admin-pin": activePin },
        });
        if (res.status === 401) {
          setAuthError(
            authMode.configured
              ? "PIN incorrecto."
              : "Falta configurar ARRELS_ADMIN_PIN en el servidor."
          );
          setAuthedPin(null);
          return false;
        }
        const json = (await res.json()) as AdminStorePayload;
        setData(json);
        setAuthedPin(activePin);
        setAuthError("");
        sessionStorage.setItem("arrels_admin_pin", activePin);
        return true;
      } finally {
        setLoading(false);
      }
    },
    [authMode.configured]
  );

  useEffect(() => {
    fetch("/api/admin/auth-mode")
      .then((r) => r.json())
      .then((m) => setAuthMode({ demoMode: Boolean(m.demoMode), configured: Boolean(m.configured) }))
      .catch(() => {});
    const saved = sessionStorage.getItem("arrels_admin_pin");
    if (saved) {
      loadStore(saved);
    }
  }, [loadStore]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    await loadStore(pin.trim());
  }

  async function handleResolve(
    id: string,
    action: "approve_publish" | "save_draft" | "needs_call" | "reject",
    overrides?: ProposedUpdate,
    reviewerNotes?: string,
    expectedBaseUpdatedAt?: string | null
  ) {
    if (!authedPin) return {};
    const res = await fetch(`/api/admin/intake/${id}/resolve`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-arrels-admin-pin": authedPin,
      },
      body: JSON.stringify({
        action,
        reviewerName: "Equipo Arrels",
        reviewerNotes,
        overrides,
        expectedBaseUpdatedAt,
      }),
    });
    const json = await res.json();
    if (res.status === 409) {
      await loadStore(authedPin);
      showToast("Alguien actualizó este centro antes — comparación refrescada.");
      return {
        conflict: true,
        error: json.error,
        conflictingFields: json.conflictingFields,
      };
    }
    if (res.ok) {
      await loadStore(authedPin);
      showToast(
        action === "approve_publish"
          ? "¡Publicado! Ya está actualizado en el Mapa, el PDF y WhatsApp."
          : action === "needs_call"
            ? "Marcado como pendiente de llamada."
            : action === "save_draft"
              ? "Guardado como borrador (la guía pública no ha cambiado)."
              : "Aviso descartado."
      );
    }
    return {};
  }

  async function handleToggleActive(r: ResourceRecord) {
    if (!authedPin) return;
    const res = await fetch(`/api/admin/resources/${r.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-arrels-admin-pin": authedPin,
      },
      body: JSON.stringify({ active: !r.active }),
    });
    if (res.ok) {
      await loadStore(authedPin);
      showToast(
        !r.active
          ? `${r.name} vuelve a estar visible en la guía.`
          : `${r.name} ocultado sin borrar sus datos (puedes reactivarlo cuando quieras).`
      );
    }
  }

  async function handleMarkVerified(r: ResourceRecord) {
    if (!authedPin) return;
    const res = await fetch(`/api/admin/resources/${r.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-arrels-admin-pin": authedPin,
      },
      body: JSON.stringify({ markReviewedNow: true }),
    });
    if (res.ok) {
      await loadStore(authedPin);
      showToast(`${r.name} marcado como revisado hoy ✓`);
    }
  }

  function handleCopyReminder(r: ResourceRecord) {
    const link = `${window.location.origin}/partner/${r.id}`;
    const msg = `Hola equipo de ${r.name}, somos de Arrels Fundació. ¿Podéis confirmar en 10 segundos si vuestros horarios y condiciones en la Guía de Calle siguen igual? Aquí tenéis vuestra ficha ya rellena (no hace falta escribir todo de nuevo): ${link}`;
    navigator.clipboard.writeText(msg);
    setCopiedId(r.id);
    showToast(`Mensaje + enlace copiados para ${r.name}. ¡Solo pegar en WhatsApp o email!`);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!authedPin || !editingResource) return;
    const res = await fetch(`/api/admin/resources/${editingResource.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-arrels-admin-pin": authedPin,
      },
      body: JSON.stringify({
        name: editingResource.name,
        address: editingResource.address,
        district: editingResource.district,
        metro: editingResource.metro,
        phone: editingResource.phone,
        womenAdapted: editingResource.womenAdapted,
        petsAllowed: editingResource.petsAllowed,
        publicNotes: editingResource.publicNotes,
        summerExceptions: editingResource.summerExceptions,
        internalContactName: editingResource.internalContactName,
        internalContactEmail: editingResource.internalContactEmail,
        internalNotes: editingResource.internalNotes,
        services: editingResource.services,
        markReviewedNow: true,
        changeSummary: "Ficha editada por equipo Arrels",
      }),
    });
    if (res.ok) {
      setEditingResource(null);
      await loadStore(authedPin);
      showToast("Cambios guardados y publicados en Mapa, PDF y WhatsApp ✓");
    }
  }

  async function handleCreateCenter(e: React.FormEvent) {
    e.preventDefault();
    if (!authedPin) return;
    setCreateSubmitting(true);
    try {
      const manualLat = parseFloat(newCenterCoords.lat);
      const manualLng = parseFloat(newCenterCoords.lng);
      const hasManualCoords = Number.isFinite(manualLat) && Number.isFinite(manualLng);
      const res = await fetch("/api/admin/resources", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-arrels-admin-pin": authedPin,
        },
        body: JSON.stringify({
          ...newCenter,
          ...(hasManualCoords ? { lat: manualLat, lng: manualLng } : { autoGeocode: true }),
          status: "published",
          active: true,
          directAccess: true,
          changedBy: "Equipo Arrels",
        }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setNewCenterCoords({ lat: "", lng: "", status: "" });
        setNewCenter({
          name: "",
          address: "",
          district: "Ciutat Vella",
          metro: "",
          phone: "",
          initialCategory: "food",
          initialSubcategory: "Comedor / Alimentación",
          initialSchedule: "De lunes a viernes de 9h a 14h",
          womenAdapted: false,
          petsAllowed: "no",
          publicNotes: "",
          summerExceptions: "",
          internalContactName: "",
          internalContactEmail: "",
          internalNotes: "",
        });
        await loadStore(authedPin);
        setTab("resources");
        showToast("Nuevo centro creado y sincronizado en Mapa, PDF y WhatsApp ✓");
      }
    } finally {
      setCreateSubmitting(false);
    }
  }

  async function handleSubmitSimulation(e: React.FormEvent) {
    e.preventDefault();
    if (!authedPin) return;
    setSimSubmitting(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: simChannel,
          senderName: simSender,
          senderHandle: simHandle,
          rawContent: simContent,
        }),
      });
      if (res.ok) {
        setShowSim(false);
        setSimSender("");
        setSimHandle("");
        setSimContent("");
        setQueueFilter("pending");
        setTab("triage");
        await loadStore(authedPin);
        showToast("Mensaje analizado y añadido a 'Cambios por revisar'.");
      }
    } finally {
      setSimSubmitting(false);
    }
  }

  // PIN Auth Gate
  if (!authedPin) {
    return (
      <div className="min-h-screen">
        <TopNav />
        <main className="mx-auto max-w-md px-4 py-16">
          <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#8A2003]/10 text-[#8A2003]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-stone-900">Acceso equipo Arrels</h1>
            <p className="mt-1 text-sm text-stone-600">
              Espacio privado para revisar cambios y mantener al día la Guía de Calle sin usar
              Excel ni copiar textos a mano.
            </p>
            <form onSubmit={handleLogin} className="mt-5 space-y-3">
              {!authMode.configured && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
                  Falta configurar <code>ARRELS_ADMIN_PIN</code> en el servidor de producción.
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Código de acceso Arrels
                </label>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Introduce tu PIN"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-[#8A2003] focus:outline-none"
                />
              </div>
              {authError && <p className="text-xs font-semibold text-red-700">{authError}</p>}
              <button
                type="submit"
                disabled={loading || !authMode.configured}
                className="w-full rounded-xl bg-[#8A2003] py-2.5 text-sm font-bold text-white hover:bg-[#681702] disabled:opacity-50"
              >
                {loading ? "Entrando..." : "Entrar al panel de Arrels"}
              </button>
              {authMode.demoMode && (
                <button
                  type="button"
                  onClick={() => loadStore("2026")}
                  className="w-full rounded-xl border border-stone-200 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50"
                >
                  Entrar en modo demo local
                </button>
              )}
            </form>
          </div>
        </main>
      </div>
    );
  }

  const intakeFiltered = (data?.intakeQueue || []).filter((item) => {
    if (queueFilter === "pending") {
      return (
        item.triageStatus === "new" ||
        item.triageStatus === "needs_call" ||
        item.triageStatus === "draft"
      );
    }
    if (queueFilter === "approved") return item.triageStatus === "approved_published";
    if (queueFilter === "rejected") return item.triageStatus === "rejected";
    return true;
  });

  const resourcesFiltered = (data?.resources || []).filter((r) => {
    const matchesSearch = `${r.mapNumber} ${r.name} ${r.address} ${r.district} ${r.internalContactEmail || ""}`
      .toLowerCase()
      .includes(resSearch.toLowerCase());
    if (!matchesSearch) return false;

    if (resDistrictFilter && r.district !== resDistrictFilter) return false;
    if (resCategoryFilter && !r.services.some((s) => s.category === resCategoryFilter)) {
      return false;
    }

    const ageDays = Math.floor((Date.now() - new Date(r.lastReviewedAt).getTime()) / 86400000);
    if (freshnessFilter === "stale") return ageDays > 180;
    if (freshnessFilter === "soon") return ageDays > 90 && ageDays <= 180;
    if (freshnessFilter === "fresh") return ageDays <= 90;
    return true;
  });

  return (
    <div className="min-h-screen">
      <TopNav />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Guided "Hoy en Arrels" 3-Step Strip (Built for non-technical busy staff!) */}
        <section className="mb-6 rounded-2xl border border-[#8A2003]/20 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-stone-900">
                Hoy en Arrels — ¿Qué toca revisar?
              </h1>
              <p className="text-xs text-stone-500">
                Todo se guarda en un solo sitio. Cuando confirmas un cambio, se actualiza solo en
                el Mapa, el PDF imprimible y WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Añadir centro nuevo
              </button>
              <button
                onClick={() => setShowSim(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8A2003] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#681702]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Probar aviso nuevo (Demo)
              </button>
              <a
                href={`/api/admin/export?format=csv&scope=internal&pin=${authedPin}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Download className="h-3.5 w-3.5" />
                Copia en Excel (CSV)
              </a>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {/* Step 1 */}
            <button
              onClick={() => {
                setTab("triage");
                setQueueFilter("pending");
              }}
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/60 p-4 text-left transition hover:bg-red-50"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div>
                <p className="text-xs font-bold uppercase text-red-800">1. Avisos pendientes</p>
                <p className="mt-0.5 text-xl font-bold text-red-950">
                  {data?.stats.pendingIntakeCount ?? 0} cambios por aprobar
                </p>
                <p className="text-xs text-red-800">
                  {data?.stats.criticalIntakeCount ?? 0} urgentes (cierres o posibles errores) →
                </p>
              </div>
            </button>

            {/* Step 2 */}
            <button
              onClick={() => {
                setTab("resources");
                setFreshnessFilter("stale");
              }}
              className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-left transition hover:bg-amber-50"
            >
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-bold uppercase text-amber-800">
                  2. Centros que toca repasar
                </p>
                <p className="mt-0.5 text-xl font-bold text-amber-950">
                  {data?.stats.freshness.staleCount ?? 0} sin revisar (&gt;6 meses)
                </p>
                <p className="text-xs text-amber-800">
                  Copia el mensaje de recordatorio en 1 clic →
                </p>
              </div>
            </button>

            {/* Step 3 */}
            <Link
              href="/"
              className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-left transition hover:bg-emerald-50"
            >
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <p className="text-xs font-bold uppercase text-emerald-800">
                  3. Guía pública sincronizada
                </p>
                <p className="mt-0.5 text-xl font-bold text-emerald-950">
                  {data?.stats.publishedActive ?? 0} centros · {data?.stats.totalServices ?? 0}{" "}
                  servicios
                </p>
                <p className="text-xs text-emerald-800">
                  Ver cómo sale ahora en Mapa, PDF y WhatsApp →
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Simple 4 Tabs */}
        <div className="mb-5 flex flex-wrap gap-2 border-b border-stone-200 pb-3">
          {[
            {
              id: "triage" as const,
              label: `Cambios por revisar (${data?.stats.pendingIntakeCount ?? 0})`,
              icon: Inbox,
            },
            {
              id: "resources" as const,
              label: `Todos los centros (${data?.stats.totalResources ?? 0})`,
              icon: Database,
            },
            { id: "excel" as const, label: "Limpiar Excel antiguo", icon: FileSpreadsheet },
            { id: "analytics" as const, label: "Resumen por distritos e historial", icon: BarChart3 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  tab === t.id
                    ? "bg-stone-900 text-white"
                    : "bg-white text-stone-700 hover:bg-stone-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CAMBIOS POR REVISAR */}
        {tab === "triage" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {(
                  [
                    { id: "pending", label: "Pendientes" },
                    { id: "approved", label: "Publicados" },
                    { id: "rejected", label: "Descartados" },
                    { id: "all", label: "Todos" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setQueueFilter(f.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      queueFilter === f.id
                        ? "bg-[#8A2003] text-white"
                        : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-stone-600">
                <ShieldCheck className="mr-1 inline h-4 w-4 text-emerald-700" />
                Tranquilidad total: nada se publica hasta que alguien de Arrels pulse{" "}
                <strong>Confirmar y publicar</strong>.
              </p>
            </div>

            {intakeFiltered.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                ¡Todo al día! No hay cambios pendientes aquí.
              </div>
            ) : (
              <div className="space-y-4">
                {intakeFiltered.map((item) => (
                  <AdminTriageCard
                    key={item.id}
                    item={item}
                    matchedResource={
                      item.matchedResourceId
                        ? data?.resources.find((r) => r.id === item.matchedResourceId) || null
                        : null
                    }
                    onResolve={handleResolve}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: TODOS LOS CENTROS */}
        {tab === "resources" && (
          <section className="space-y-4">
            <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Buscar centro, calle, distrito o correo de contacto..."
                  className="w-full max-w-md rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={resDistrictFilter}
                    onChange={(e) => setResDistrictFilter(e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700"
                  >
                    <option value="">Todos los distritos</option>
                    {BARCELONA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    value={resCategoryFilter}
                    onChange={(e) => setResCategoryFilter(e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700"
                  >
                    <option value="">Todas las categorías</option>
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortLabels.es}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8A2003] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#681702]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Añadir centro
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "all", label: "Todos" },
                    { id: "stale", label: "Urgente repasar (>6 meses)" },
                    { id: "soon", label: "Repasar pronto (>3 meses)" },
                    { id: "fresh", label: "Al día" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFreshnessFilter(f.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      freshnessFilter === f.id
                        ? "bg-stone-900 text-white"
                        : "border border-stone-200 bg-stone-50 text-stone-700"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">#</th>
                      <th className="px-4 py-3 font-semibold">Centro (público)</th>
                      <th className="px-4 py-3 font-semibold">Contacto interno (privado)</th>
                      <th className="px-4 py-3 font-semibold">Última revisión</th>
                      <th className="px-4 py-3 font-semibold">Estado</th>
                      <th className="px-4 py-3 font-semibold text-right">Acciones rápidas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {resourcesFiltered.map((r) => {
                      const ageDays = Math.floor(
                        (Date.now() - new Date(r.lastReviewedAt).getTime()) / 86400000
                      );
                      const freshBadge =
                        ageDays > 180
                          ? "bg-red-100 text-red-800"
                          : ageDays > 90
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800";
                      return (
                        <tr key={r.id} className={!r.active ? "bg-stone-50 opacity-65" : ""}>
                          <td className="px-4 py-3 font-bold text-stone-700">{r.mapNumber}</td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-stone-900">{r.name}</div>
                            <div className="text-stone-500">
                              {r.address} · {r.district} · {r.services.length} serv.
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-stone-800">
                              {r.internalContactName || "—"}
                            </div>
                            <div className="font-mono text-[11px] text-stone-500">
                              {r.internalContactEmail || "Sin correo"}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${freshBadge}`}
                            >
                              <Clock className="h-3 w-3" />
                              Hace {ageDays} días
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                r.active
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-stone-200 text-stone-700"
                              }`}
                            >
                              {r.active ? "Visible" : "Oculto"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex flex-wrap justify-end gap-1.5">
                              <button
                                onClick={() => handleCopyReminder(r)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#8A2003]/30 bg-[#8A2003]/5 px-2.5 py-1 font-semibold text-[#8A2003] hover:bg-[#8A2003]/10"
                              >
                                {copiedId === r.id ? (
                                  <Check className="h-3 w-3 text-emerald-700" />
                                ) : (
                                  <MessageSquareShare className="h-3 w-3" />
                                )}
                                {copiedId === r.id ? "¡Copiado!" : "Pedir revisión"}
                              </button>
                              <button
                                onClick={() => handleMarkVerified(r)}
                                className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                Confirmar hoy ✓
                              </button>
                              <button
                                onClick={() => setEditingResource(r)}
                                className="rounded-lg border border-stone-300 px-2.5 py-1 font-semibold text-stone-700 hover:bg-stone-100"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => handleToggleActive(r)}
                                title={r.active ? "Ocultar sin borrar" : "Volver a mostrar"}
                                className="rounded-lg border border-stone-300 px-2 py-1 text-stone-700 hover:bg-stone-100"
                              >
                                <Power className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: LIMPIAR EXCEL ANTIGUO */}
        {tab === "excel" && <AdminExcelAuditTab adminPin={authedPin} />}

        {/* TAB 4: RESUMEN POR DISTRITOS E HISTORIAL */}
        {tab === "analytics" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-stone-900">
                  Cobertura por distritos de Barcelona (rojo = falta servicio)
                </h2>
                <a
                  href={`/api/admin/export?format=csv&scope=public`}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  <Download className="h-3.5 w-3.5" /> Descargar CSV público
                </a>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-stone-200 text-stone-500">
                    <tr>
                      <th className="py-2 font-semibold">Distrito</th>
                      <th className="py-2 text-center font-semibold">Total</th>
                      <th className="py-2 text-center font-semibold">Duchas</th>
                      <th className="py-2 text-center font-semibold">Comida</th>
                      <th className="py-2 text-center font-semibold">Mujeres</th>
                      <th className="py-2 text-center font-semibold">Perros</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data?.analytics.districts.map((d) => (
                      <tr key={d.district}>
                        <td className="py-2 font-semibold text-stone-900">{d.district}</td>
                        <td className="py-2 text-center font-bold">{d.total}</td>
                        <td
                          className={`py-2 text-center font-semibold ${
                            d.hygiene === 0 ? "text-red-600" : "text-stone-700"
                          }`}
                        >
                          {d.hygiene}
                        </td>
                        <td
                          className={`py-2 text-center font-semibold ${
                            d.food === 0 ? "text-red-600" : "text-stone-700"
                          }`}
                        >
                          {d.food}
                        </td>
                        <td
                          className={`py-2 text-center font-semibold ${
                            d.women === 0 ? "text-amber-600" : "text-pink-700"
                          }`}
                        >
                          {d.women}
                        </td>
                        <td className="py-2 text-center text-stone-700">{d.pets}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-5">
              <h2 className="mb-4 text-sm font-bold text-stone-900">
                Historial de cambios (nada se pierde)
              </h2>
              <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {data?.versions.map((v) => (
                  <div key={v.id} className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-stone-900">{v.resourceName || v.resourceId}</span>
                      <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-stone-700">
                        {v.action}
                      </span>
                    </div>
                    <p className="mt-1 text-stone-600">{v.summary}</p>
                    <p className="mt-1 text-[11px] text-stone-400">
                      {v.changedBy} · {v.createdAt.slice(0, 16).replace("T", " ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* DEMO INTAKE SIMULATOR MODAL */}
      {showSim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <Plus className="h-4 w-4 text-[#8A2003]" />
                Probar entrada de un aviso nuevo
              </h2>
              <button onClick={() => setShowSim(false)} className="text-stone-400 hover:text-stone-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 flex flex-wrap gap-1.5">
              {SIMULATOR_PRESETS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => {
                    setSimChannel(p.channel);
                    setSimSender(p.senderName);
                    setSimHandle(p.senderHandle);
                    setSimContent(p.rawContent);
                  }}
                  className="rounded-full border border-[#8A2003]/30 bg-[#8A2003]/5 px-2.5 py-1 text-[11px] font-semibold text-[#8A2003] hover:bg-[#8A2003]/10"
                >
                  {p.title}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmitSimulation} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={simChannel}
                  onChange={(e) => setSimChannel(e.target.value as IntakeChannel)}
                  className="rounded-lg border border-stone-300 px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Correo electrónico</option>
                  <option value="partner_form">Formulario entidad</option>
                  <option value="phone">Llamada</option>
                  <option value="instagram">Instagram</option>
                </select>
                <input
                  required
                  value={simSender}
                  onChange={(e) => setSimSender(e.target.value)}
                  placeholder="Quién envía"
                  className="rounded-lg border border-stone-300 px-2.5 py-2 text-xs"
                />
                <input
                  required
                  value={simHandle}
                  onChange={(e) => setSimHandle(e.target.value)}
                  placeholder="Teléfono / correo / @usuario"
                  className="rounded-lg border border-stone-300 px-2.5 py-2 text-xs"
                />
              </div>

              <textarea
                required
                rows={4}
                value={simContent}
                onChange={(e) => setSimContent(e.target.value)}
                placeholder="Pega aquí un mensaje de WhatsApp, correo o nota de llamada..."
                className="w-full rounded-lg border border-stone-300 p-3 text-xs"
              />

              <button
                type="submit"
                disabled={simSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#8A2003] px-4 py-2 text-xs font-bold text-white hover:bg-[#681702]"
              >
                <Send className="h-3.5 w-3.5" />
                {simSubmitting ? "Analizando..." : "Enviar a la cola de revisión"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT RESOURCE MODAL */}
      {editingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-900">
                Editar #{editingResource.mapNumber} · {editingResource.name}
              </h2>
              <button
                onClick={() => setEditingResource(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="rounded-xl border border-stone-200 p-4">
                <p className="mb-3 font-bold uppercase text-stone-600">
                  Información pública (sale en el Mapa, el PDF y WhatsApp)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Nombre</label>
                    <input
                      value={editingResource.name}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, name: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Distrito</label>
                    <select
                      value={editingResource.district}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, district: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    >
                      {BARCELONA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Dirección</label>
                    <input
                      value={editingResource.address}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, address: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Metro / Transporte</label>
                    <input
                      value={editingResource.metro}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, metro: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Teléfono público</label>
                    <input
                      value={editingResource.phone}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, phone: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Animales de compañía</label>
                    <select
                      value={editingResource.petsAllowed}
                      onChange={(e) =>
                        setEditingResource({
                          ...editingResource,
                          petsAllowed: e.target.value as PetsPolicy,
                        })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    >
                      <option value="no">No se permiten</option>
                      <option value="entrance">En la entrada</option>
                      <option value="yes">Permitidos dentro</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="inline-flex items-center gap-2 font-semibold text-stone-800">
                      <input
                        type="checkbox"
                        checked={editingResource.womenAdapted}
                        onChange={(e) =>
                          setEditingResource({
                            ...editingResource,
                            womenAdapted: e.target.checked,
                          })
                        }
                        className="accent-[#8A2003]"
                      />
                      Espacio / horario adaptado a mujeres
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold">Horarios de verano / festivos</label>
                    <input
                      value={editingResource.summerExceptions}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, summerExceptions: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold">Notas públicas</label>
                    <textarea
                      rows={2}
                      value={editingResource.publicNotes}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, publicNotes: e.target.value })
                      }
                      className="w-full rounded border border-stone-300 p-2"
                    />
                  </div>
                </div>
              </div>

              {/* Services & Schedules */}
              <div className="rounded-xl border border-stone-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-bold uppercase text-stone-600">
                    Servicios y horarios ({editingResource.services.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSvc: ResourceService = {
                        id: `${editingResource.id}_svc_${Date.now().toString(36)}`,
                        resourceId: editingResource.id,
                        category: "food",
                        subcategory: "Nuevo servicio",
                        schedule: "De lunes a viernes de 9h a 14h",
                        requiresAppointment: false,
                        appointmentNotes: "",
                        womenSpecific: editingResource.womenAdapted,
                        womenSchedule: "",
                        petsPolicy: editingResource.petsAllowed,
                        directAccess: true,
                        notes: "",
                        active: true,
                      };
                      setEditingResource({
                        ...editingResource,
                        services: [...editingResource.services, nextSvc],
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#8A2003] px-2 py-1 text-[11px] font-bold text-[#8A2003] hover:bg-[#8A2003]/5"
                  >
                    <Plus className="h-3 w-3" /> Añadir servicio
                  </button>
                </div>
                <div className="space-y-2.5">
                  {editingResource.services.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3"
                    >
                      <div className="grid gap-2 sm:grid-cols-2">
                        <select
                          value={svc.category}
                          onChange={(e) => {
                            const next = [...editingResource.services];
                            next[idx] = { ...svc, category: e.target.value as ServiceCategory };
                            setEditingResource({ ...editingResource, services: next });
                          }}
                          className="rounded border border-stone-300 bg-white px-2 py-1 font-semibold"
                        >
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.shortLabels.es}
                            </option>
                          ))}
                        </select>
                        <input
                          value={svc.subcategory}
                          onChange={(e) => {
                            const next = [...editingResource.services];
                            next[idx] = { ...svc, subcategory: e.target.value };
                            setEditingResource({ ...editingResource, services: next });
                          }}
                          placeholder="Subtipo (ej: Duchas, Comedor)"
                          className="rounded border border-stone-300 bg-white px-2 py-1"
                        />
                      </div>
                      <input
                        value={svc.schedule}
                        onChange={(e) => {
                          const next = [...editingResource.services];
                          next[idx] = { ...svc, schedule: e.target.value };
                          setEditingResource({ ...editingResource, services: next });
                        }}
                        placeholder="Horario exacto"
                        className="w-full rounded border border-stone-300 bg-white px-2 py-1"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 font-semibold text-red-700">
                          <input
                            type="checkbox"
                            checked={Boolean(svc.temporarilyClosed)}
                            onChange={(e) => {
                              const next = [...editingResource.services];
                              next[idx] = {
                                ...svc,
                                temporarilyClosed: e.target.checked,
                                closureNotice: e.target.checked
                                  ? svc.closureNotice || "Cierre temporal confirmado por Arrels"
                                  : "",
                              };
                              setEditingResource({ ...editingResource, services: next });
                            }}
                          />
                          Cierre temporal
                        </label>
                        {svc.temporarilyClosed && (
                          <input
                            value={svc.closureNotice || ""}
                            onChange={(e) => {
                              const next = [...editingResource.services];
                              next[idx] = { ...svc, closureNotice: e.target.value };
                              setEditingResource({ ...editingResource, services: next });
                            }}
                            placeholder="Motivo del cierre temporal"
                            className="flex-1 rounded border border-red-200 bg-white px-2 py-1 text-[11px]"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-4">
                <p className="mb-3 font-bold uppercase text-amber-900">
                  Uso interno de Arrels (privado — nunca sale en la guía pública)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Persona de contacto</label>
                    <input
                      value={editingResource.internalContactName || ""}
                      onChange={(e) =>
                        setEditingResource({
                          ...editingResource,
                          internalContactName: e.target.value,
                        })
                      }
                      className="w-full rounded border border-amber-300 bg-white px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Correo interno</label>
                    <input
                      value={editingResource.internalContactEmail || ""}
                      onChange={(e) =>
                        setEditingResource({
                          ...editingResource,
                          internalContactEmail: e.target.value,
                        })
                      }
                      className="w-full rounded border border-amber-300 bg-white px-2.5 py-1.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold">Notas internas</label>
                    <textarea
                      rows={2}
                      value={editingResource.internalNotes || ""}
                      onChange={(e) =>
                        setEditingResource({ ...editingResource, internalNotes: e.target.value })
                      }
                      className="w-full rounded border border-amber-300 bg-white p-2"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingResource(null)}
                  className="rounded-lg border border-stone-300 px-4 py-2 font-semibold text-stone-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#8A2003] px-4 py-2 font-bold text-white hover:bg-[#681702]"
                >
                  Guardar y publicar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NEW CENTER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
                <Plus className="h-4 w-4 text-[#8A2003]" />
                Añadir centro nuevo a la Guía de Calle
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCenter} className="space-y-4 text-xs">
              <div className="rounded-xl border border-stone-200 p-4">
                <p className="mb-3 font-bold uppercase text-stone-600">
                  Información pública (Mapa, PDF y WhatsApp)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold">Nombre del centro *</label>
                    <input
                      required
                      value={newCenter.name}
                      onChange={(e) => setNewCenter({ ...newCenter, name: e.target.value })}
                      placeholder="Ej: Espacio de Acogida Sant Martí"
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Dirección *</label>
                    <input
                      required
                      value={newCenter.address}
                      onChange={(e) => setNewCenter({ ...newCenter, address: e.target.value })}
                      placeholder="Ej: c/ de Pujades, 120"
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div className="sm:col-span-2 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="font-semibold">📍 Ubicación exacta en el mapa</span>
                      <button
                        type="button"
                        onClick={handleLocateNewCenter}
                        className="rounded-md bg-emerald-700 px-2.5 py-1 font-bold text-white hover:bg-emerald-800"
                      >
                        Buscar coordenadas de la dirección
                      </button>
                      <span className="text-[11px] text-stone-600">{newCenterCoords.status}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={newCenterCoords.lat}
                        onChange={(e) => setNewCenterCoords({ ...newCenterCoords, lat: e.target.value })}
                        placeholder="Latitud (ej: 41.3751)"
                        className="rounded border border-stone-300 bg-white px-2.5 py-1.5"
                      />
                      <input
                        value={newCenterCoords.lng}
                        onChange={(e) => setNewCenterCoords({ ...newCenterCoords, lng: e.target.value })}
                        placeholder="Longitud (ej: 2.1688)"
                        className="rounded border border-stone-300 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    {Number.isFinite(parseFloat(newCenterCoords.lat)) &&
                      Number.isFinite(parseFloat(newCenterCoords.lng)) && (
                        <iframe
                          title="Vista previa del pin"
                          className="mt-2 h-40 w-full rounded border border-stone-200"
                          src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(newCenterCoords.lng) - 0.004},${parseFloat(newCenterCoords.lat) - 0.0025},${parseFloat(newCenterCoords.lng) + 0.004},${parseFloat(newCenterCoords.lat) + 0.0025}&layer=mapnik&marker=${newCenterCoords.lat},${newCenterCoords.lng}`}
                        />
                      )}
                    <p className="mt-1 text-[11px] text-stone-500">
                      Si lo dejas vacío, el sistema localiza la dirección automáticamente al publicar.
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Distrito *</label>
                    <select
                      value={newCenter.district}
                      onChange={(e) => setNewCenter({ ...newCenter, district: e.target.value })}
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    >
                      {BARCELONA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Metro / Transporte</label>
                    <input
                      value={newCenter.metro}
                      onChange={(e) => setNewCenter({ ...newCenter, metro: e.target.value })}
                      placeholder="Ej: L4 Llacuna"
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Teléfono público</label>
                    <input
                      value={newCenter.phone}
                      onChange={(e) => setNewCenter({ ...newCenter, phone: e.target.value })}
                      placeholder="Opcional"
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Categoría del servicio *</label>
                    <select
                      value={newCenter.initialCategory}
                      onChange={(e) =>
                        setNewCenter({
                          ...newCenter,
                          initialCategory: e.target.value as ServiceCategory,
                        })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.labels.es}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Subtipo de servicio *</label>
                    <input
                      required
                      value={newCenter.initialSubcategory}
                      onChange={(e) =>
                        setNewCenter({ ...newCenter, initialSubcategory: e.target.value })
                      }
                      placeholder="Ej: Duchas, Consigna, Comedor"
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold">Horario *</label>
                    <input
                      required
                      value={newCenter.initialSchedule}
                      onChange={(e) =>
                        setNewCenter({ ...newCenter, initialSchedule: e.target.value })
                      }
                      placeholder="Ej: De lunes a viernes de 9h a 14h"
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 font-semibold">
                      <input
                        type="checkbox"
                        checked={newCenter.womenAdapted}
                        onChange={(e) =>
                          setNewCenter({ ...newCenter, womenAdapted: e.target.checked })
                        }
                      />
                      Adaptado a mujeres
                    </label>
                  </div>
                  <div>
                    <select
                      value={newCenter.petsAllowed}
                      onChange={(e) =>
                        setNewCenter({
                          ...newCenter,
                          petsAllowed: e.target.value as PetsPolicy,
                        })
                      }
                      className="w-full rounded border border-stone-300 px-2.5 py-1.5"
                    >
                      <option value="no">Animales: No</option>
                      <option value="entrance">Animales: En la entrada</option>
                      <option value="yes">Animales: Dentro</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block font-semibold">Notas públicas</label>
                    <textarea
                      rows={2}
                      value={newCenter.publicNotes}
                      onChange={(e) => setNewCenter({ ...newCenter, publicNotes: e.target.value })}
                      className="w-full rounded border border-stone-300 p-2"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-4">
                <p className="mb-3 font-bold uppercase text-amber-900">
                  Uso interno Arrels (privado — nunca sale en la guía pública)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={newCenter.internalContactName}
                    onChange={(e) =>
                      setNewCenter({ ...newCenter, internalContactName: e.target.value })
                    }
                    placeholder="Persona de contacto"
                    className="rounded border border-amber-300 bg-white px-2.5 py-1.5"
                  />
                  <input
                    type="email"
                    value={newCenter.internalContactEmail}
                    onChange={(e) =>
                      setNewCenter({ ...newCenter, internalContactEmail: e.target.value })
                    }
                    placeholder="Correo interno"
                    className="rounded border border-amber-300 bg-white px-2.5 py-1.5"
                  />
                  <textarea
                    rows={2}
                    value={newCenter.internalNotes}
                    onChange={(e) => setNewCenter({ ...newCenter, internalNotes: e.target.value })}
                    placeholder="Notas internas del equipo Arrels"
                    className="rounded border border-amber-300 bg-white p-2 sm:col-span-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-stone-300 px-4 py-2 font-semibold text-stone-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="rounded-lg bg-[#8A2003] px-4 py-2 font-bold text-white hover:bg-[#681702] disabled:opacity-50"
                >
                  {createSubmitting ? "Guardando..." : "Crear y publicar centro"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
