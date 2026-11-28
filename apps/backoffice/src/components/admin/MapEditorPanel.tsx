"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  History,
  Lock,
  MapPin,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import {
  BARCELONA_DISTRICTS,
  inferDistrictFromCoords,
  PetsPolicy,
  ResourceRecord,
  ResourceService,
  SERVICE_CATEGORIES,
  ServiceCategory,
  VersionEntry,
} from "@/lib/types";

const BarcelonaMap = dynamic(() => import("@/components/BarcelonaMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[520px] items-center justify-center rounded-xl border border-[#dfd3c3] bg-[#ebe5dc] text-sm font-semibold text-[#57534e]">
      Cargando mapa interactivo de Barcelona...
    </div>
  ),
});

interface MapEditorPanelProps {
  resources: ResourceRecord[];
  initialSelectedId?: string | null;
  onRefresh: () => Promise<void>;
}

export default function MapEditorPanel({
  resources,
  initialSelectedId,
  onRefresh,
}: MapEditorPanelProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(initialSelectedId || resources[0]?.id || "");
  const [draft, setDraft] = useState<ResourceRecord | null>(null);
  const [history, setHistory] = useState<VersionEntry[]>([]);
  const [placingNew, setPlacingNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialSelectedId) setSelectedId(initialSelectedId);
  }, [initialSelectedId]);

  const currentResource = useMemo(
    () => resources.find((r) => r.id === selectedId) || resources[0] || null,
    [resources, selectedId]
  );

  useEffect(() => {
    if (currentResource) {
      setDraft(JSON.parse(JSON.stringify(currentResource)));
      fetch(`/api/resources/${currentResource.id}?includeInternal=1`)
        .then((r) => r.json())
        .then((d) => setHistory(d.history || []))
        .catch(() => setHistory([]));
    }
  }, [currentResource]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return resources;
    return resources.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.address.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        String(r.mapNumber) === q
    );
  }, [resources, search]);

  async function handleMovePin(resourceId: string, lat: number, lng: number) {
    const inferredDistrict = inferDistrictFromCoords(lat, lng);
    setSelectedId(resourceId);
    const res = await fetch(`/api/resources/${resourceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lat,
        lng,
        district: inferredDistrict,
        changedBy: "Editor Visual Mapa",
        changeSummary: `Pin recolocado en mapa (${lat}, ${lng} · ${inferredDistrict})`,
      }),
    });
    if (res.ok) {
      await onRefresh();
      setNotice(`Ubicación actualizada en el mapa (${inferredDistrict}) y sincronizada con la guía pública.`);
      setTimeout(() => setNotice(null), 4000);
    }
  }

  async function handleMapClickNew(lat: number, lng: number) {
    setPlacingNew(false);
    const district = inferDistrictFromCoords(lat, lng);
    const res = await fetch("/api/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Nuevo Recurso Arrels (Editar nombre)",
        address: `Ubicación mapa (${lat}, ${lng})`,
        district,
        lat,
        lng,
        status: "published",
        active: true,
        services: [
          {
            category: "rest",
            subcategory: "Servicio general",
            schedule: "De lunes a viernes de 9h a 14h",
          },
        ],
        changedBy: "Editor Visual Mapa",
      }),
    });
    const data = await res.json();
    if (res.ok && data.resource) {
      await onRefresh();
      setSelectedId(data.resource.id);
      setNotice(`Nuevo recurso #${data.resource.mapNumber} creado en ${district}. Edita sus detalles a la derecha.`);
      setTimeout(() => setNotice(null), 5000);
    }
  }

  async function handleSave() {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/resources/${draft.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          changedBy: "Equipo Arrels (Back Office)",
          changeSummary: `Ficha #${draft.mapNumber} actualizada (${draft.services.length} servicios)`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
        await onRefresh();
        setNotice(`Guardado: #${draft.mapNumber} ${draft.name} actualizado en el mapa digital y la guía PDF.`);
        setTimeout(() => setNotice(null), 4500);
      }
    } finally {
      setSaving(false);
    }
  }

  function addService() {
    if (!draft) return;
    const newSvc: ResourceService = {
      id: `${draft.id}-svc-${Date.now().toString(36)}`,
      resourceId: draft.id,
      category: "food",
      subcategory: "Nuevo servicio",
      schedule: "",
      requiresAppointment: false,
      appointmentNotes: "",
      womenSpecific: false,
      womenSchedule: "",
      petsPolicy: draft.petsAllowed,
      directAccess: true,
      notes: "",
      active: true,
    };
    setDraft({ ...draft, services: [...draft.services, newSvc] });
  }

  function updateService(idx: number, patch: Partial<ResourceService>) {
    if (!draft) return;
    const next = [...draft.services];
    next[idx] = { ...next[idx], ...patch };
    setDraft({ ...draft, services: next });
  }

  function removeService(idx: number) {
    if (!draft) return;
    setDraft({ ...draft, services: draft.services.filter((_, i) => i !== idx) });
  }

  function copyPartnerFormLink() {
    if (!draft) return;
    const url = `${window.location.origin}/submit?resourceId=${draft.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  }

  return (
    <div className="space-y-4">
      {notice && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900">
          {notice}
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dfd3c3] bg-white p-3.5 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-[#57534e]">
          <MapPin className="h-4 w-4 text-[#8a2003]" />
          <span>
            <strong>Modo Editor Visual:</strong> Arrastra cualquier pin en el mapa para ajustar su ubicación exacta o
            haz clic en un recurso para editar sus horarios y servicios.
          </span>
        </div>

        <button
          onClick={() => setPlacingNew((p) => !p)}
          className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
            placingNew
              ? "bg-stone-900 text-white"
              : "bg-[#8a2003] text-white hover:bg-[#6b1802]"
          }`}
        >
          <Plus className="h-4 w-4" />
          {placingNew ? "Cancelar colocación" : "Añadir Nuevo Pin en el Mapa"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Map + Searchable Resource List */}
        <div className="space-y-3 lg:col-span-6">
          <BarcelonaMap
            resources={resources}
            selectedId={selectedId}
            onSelect={(r) => setSelectedId(r.id)}
            editable
            placingNew={placingNew}
            onMovePin={handleMovePin}
            onMapClickNew={handleMapClickNew}
            heightClass="h-[420px]"
          />

          <div className="rounded-xl border border-[#dfd3c3] bg-white p-3 shadow-sm">
            <div className="relative mb-2.5">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#78716c]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre, calle, distrito o número de mapa (1–40)..."
                className="w-full rounded-lg border border-[#dfd3c3] bg-[#faf7f2] py-2 pr-3 pl-9 text-xs"
              />
            </div>

            <div className="max-h-[260px] space-y-1 overflow-y-auto pr-1">
              {filteredList.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                    r.id === selectedId
                      ? "bg-[#fdf2ee] font-bold text-[#8a2003] ring-1 ring-[#8a2003]/40"
                      : "hover:bg-[#faf7f2] text-[#292524]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white ${
                        !r.active ? "bg-stone-400" : r.isSocialService ? "bg-stone-900" : "bg-[#8a2003]"
                      }`}
                    >
                      {r.mapNumber}
                    </span>
                    <div className="truncate">
                      <div className="truncate font-semibold">{r.name}</div>
                      <div className="truncate text-[11px] text-[#78716c]">
                        {r.address} · {r.district}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 pl-2">
                    {!r.active && (
                      <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-bold text-stone-700">
                        Inactivo
                      </span>
                    )}
                    <span className="rounded bg-[#f5efe6] px-1.5 py-0.5 text-[10px] font-bold text-[#57534e]">
                      {r.services.length} serv.
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Structured Non-Technical Editor */}
        <div className="lg:col-span-6">
          {draft && (
            <div className="space-y-4 rounded-xl border border-[#dfd3c3] bg-white p-5 shadow-sm">
              {/* Editor Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efe6d8] pb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#8a2003] text-sm font-extrabold text-white">
                    {draft.mapNumber}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1c1917]">{draft.name}</h3>
                    <p className="text-[11px] text-[#78716c]">
                      Última revisión: <strong>{draft.lastReviewedAt}</strong> · Coords: {draft.lat}, {draft.lng}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, active: !draft.active })}
                    className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                      draft.active
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                        : "border-stone-300 bg-stone-100 text-stone-700"
                    }`}
                  >
                    {draft.active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {draft.active ? "Visible en guía" : "Desactivado (oculto)"}
                  </button>

                  <button
                    type="button"
                    onClick={copyPartnerFormLink}
                    className="flex items-center gap-1 rounded-lg border border-[#dfd3c3] bg-[#faf7f2] px-2.5 py-1.5 text-xs font-bold text-[#1c1917] hover:bg-[#f5efe6]"
                    title="Compartir enlace pre-rellenado para que la entidad actualice sus datos sin registrarse"
                  >
                    {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedLink ? "Enlace copiado" : "Enlace entidad"}
                  </button>
                </div>
              </div>

              {/* PUBLIC SECTION */}
              <div className="space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#8a2003]">
                  1. Información Pública (Mapa Digital y PDF)
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[#44403c]">Nombre de la entidad / recurso</label>
                    <input
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#44403c]">Dirección</label>
                    <input
                      value={draft.address}
                      onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#44403c]">Distrito de Barcelona</label>
                    <select
                      value={draft.district}
                      onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-2.5 py-1.5 text-xs"
                    >
                      {BARCELONA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#44403c]">Metro / Transporte</label>
                    <input
                      value={draft.metro}
                      onChange={(e) => setDraft({ ...draft, metro: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#44403c]">Teléfono público</label>
                    <input
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 rounded-lg bg-[#faf7f2] p-2.5 text-xs">
                  <label className="flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={draft.womenAdapted}
                      onChange={(e) => setDraft({ ...draft, womenAdapted: e.target.checked })}
                      className="accent-[#8a2003]"
                    />
                    Adaptado mujeres
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold">
                    <input
                      type="checkbox"
                      checked={draft.isSocialService}
                      onChange={(e) => setDraft({ ...draft, isSocialService: e.target.checked })}
                      className="accent-[#8a2003]"
                    />
                    Servicios Sociales (siempre visible)
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold">
                    <span>Animales:</span>
                    <select
                      value={draft.petsAllowed}
                      onChange={(e) => setDraft({ ...draft, petsAllowed: e.target.value as PetsPolicy })}
                      className="rounded border border-[#dfd3c3] bg-white px-1.5 py-0.5 text-xs"
                    >
                      <option value="yes">Sí (pueden entrar)</option>
                      <option value="entrance">En la entrada</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#44403c]">Observaciones públicas / condiciones</label>
                  <textarea
                    rows={2}
                    value={draft.publicNotes}
                    onChange={(e) => setDraft({ ...draft, publicNotes: e.target.value })}
                    className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#44403c]">Excepciones verano / festivos</label>
                  <input
                    value={draft.summerExceptions}
                    onChange={(e) => setDraft({ ...draft, summerExceptions: e.target.value })}
                    placeholder="Ej: Cerrado agosto..."
                    className="mt-0.5 w-full rounded-lg border border-[#dfd3c3] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>

              {/* MULTI-SERVICE EDITOR */}
              <div className="space-y-2 border-t border-[#efe6d8] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#8a2003]">
                    2. Servicios y Horarios ({draft.services.length})
                  </span>
                  <button
                    type="button"
                    onClick={addService}
                    className="flex items-center gap-1 rounded-md border border-[#8a2003] px-2 py-1 text-[11px] font-bold text-[#8a2003] hover:bg-[#fdf2ee]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Añadir servicio
                  </button>
                </div>

                <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                  {draft.services.map((svc, idx) => (
                    <div key={svc.id} className="rounded-lg border border-[#dfd3c3] bg-[#faf7f2] p-2.5 space-y-2">
                      <div className="flex items-center gap-2">
                        <select
                          value={svc.category}
                          onChange={(e) => updateService(idx, { category: e.target.value as ServiceCategory })}
                          className="rounded border border-[#dfd3c3] bg-white px-2 py-1 text-xs font-bold"
                        >
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.shortLabels.es}
                            </option>
                          ))}
                        </select>
                        <input
                          value={svc.subcategory}
                          onChange={(e) => updateService(idx, { subcategory: e.target.value })}
                          placeholder="Subtipo (ej. Ducha, Desayuno)"
                          className="flex-1 rounded border border-[#dfd3c3] bg-white px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => removeService(idx)}
                          className="rounded p-1 text-red-700 hover:bg-red-100"
                          title="Eliminar servicio"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={svc.schedule}
                        onChange={(e) => updateService(idx, { schedule: e.target.value })}
                        placeholder="Días y horarios exactos"
                        className="w-full rounded border border-[#dfd3c3] bg-white px-2.5 py-1 text-xs"
                      />
                      <div className="flex flex-wrap items-center gap-3 text-[11px]">
                        <label className="flex items-center gap-1 font-semibold">
                          <input
                            type="checkbox"
                            checked={svc.requiresAppointment}
                            onChange={(e) => updateService(idx, { requiresAppointment: e.target.checked })}
                            className="accent-[#8a2003]"
                          />
                          Cita previa
                        </label>
                        {svc.requiresAppointment && (
                          <input
                            value={svc.appointmentNotes}
                            onChange={(e) => updateService(idx, { appointmentNotes: e.target.value })}
                            placeholder="¿Cómo se pide cita?"
                            className="flex-1 rounded border border-[#dfd3c3] bg-white px-2 py-0.5 text-[11px]"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* INTERNAL ONLY SECTION */}
              <div className="space-y-2.5 rounded-xl border border-amber-300 bg-amber-50/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900">
                  <Lock className="h-3.5 w-3.5" />
                  3. Uso Interno Exclusivo Arrels (Nunca se muestra al público)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    value={draft.internalContactName || ""}
                    onChange={(e) => setDraft({ ...draft, internalContactName: e.target.value })}
                    placeholder="Persona de contacto"
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={draft.internalContactEmail || ""}
                    onChange={(e) => setDraft({ ...draft, internalContactEmail: e.target.value })}
                    placeholder="Email interno entidad"
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={draft.internalCaller || ""}
                    onChange={(e) => setDraft({ ...draft, internalCaller: e.target.value })}
                    placeholder="Voluntario/a que revisó"
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={draft.internalContactPhone || ""}
                    onChange={(e) => setDraft({ ...draft, internalContactPhone: e.target.value })}
                    placeholder="Teléfono directo interno"
                    className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.internalNotes || ""}
                  onChange={(e) => setDraft({ ...draft, internalNotes: e.target.value })}
                  placeholder="Notas privadas del equipo Arrels (trato, incidencias, historial)..."
                  className="w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              {/* Save Button + Version History */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-[11px] text-[#78716c]">
                  <History className="h-3.5 w-3.5" />
                  {history.length} versiones registradas
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="flex items-center gap-1.5 rounded-lg bg-[#8a2003] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#6b1802] disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Guardando..." : "Guardar y Sincronizar Mapa + PDF"}
                </button>
              </div>

              {history.length > 0 && (
                <div className="border-t border-[#efe6d8] pt-3">
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#78716c]">
                    Historial de versiones
                  </div>
                  <div className="max-h-28 space-y-1 overflow-y-auto text-[11px] text-[#57534e]">
                    {history.map((h) => (
                      <div key={h.id} className="flex items-center justify-between gap-2 rounded bg-[#faf7f2] px-2 py-1">
                        <span className="truncate">
                          <strong>{h.changedBy}:</strong> {h.summary}
                        </span>
                        <span className="flex shrink-0 items-center gap-1 text-[10px] text-[#78716c]">
                          <Clock className="h-3 w-3" />
                          {h.createdAt.slice(0, 10)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
