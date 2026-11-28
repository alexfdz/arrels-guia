"use client";

import { useState } from "react";
import {
  BARCELONA_DISTRICTS,
  IntakeItem,
  PetsPolicy,
  ProposedUpdate,
  ResourceRecord,
  SERVICE_CATEGORIES,
  ServiceCategory,
} from "@/lib/types";
import { AlertTriangle, RefreshCw } from "lucide-react";

export interface ResolveResult {
  conflict?: boolean;
  error?: string;
  conflictingFields?: string[];
}

type Action = "approve_publish" | "save_draft" | "needs_call" | "reject";

interface FormState {
  name: string;
  address: string;
  district: string;
  lat: string;
  lng: string;
  metro: string;
  phone: string;
  category: string;
  subcategory: string;
  schedule: string;
  directAccess: boolean;
  womenAdapted: boolean;
  petsAllowed: PetsPolicy;
  publicNotes: string;
  targetServiceId: string;
}

const PETS_ES: Record<PetsPolicy, string> = {
  no: "No",
  entrance: "Solo en la entrada",
  yes: "Sí",
};

const STATUS_ES: Record<string, string> = {
  approved_published: "Publicado ✓",
  rejected: "Descartado",
};

const INPUT = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm";
const LABEL = "mb-1 block text-xs font-bold text-stone-700";

function categoryLabel(id?: string): string {
  if (!id) return "";
  return SERVICE_CATEGORIES.find((c) => c.id === id)?.labels.es ?? id;
}

function Missing() {
  return <span className="font-semibold text-amber-600">— falta</span>;
}

export function AdminTriageCard({
  item,
  matchedResource,
  onResolve,
}: {
  item: IntakeItem;
  matchedResource?: ResourceRecord | null;
  onResolve: (
    id: string,
    action: "approve_publish" | "save_draft" | "needs_call" | "reject",
    overrides?: ProposedUpdate,
    notes?: string,
    expectedBaseUpdatedAt?: string | null
  ) => Promise<ResolveResult>;
}) {
  const p = item.proposedData;
  const m = matchedResource ?? null;
  const targetService = m?.services.find((s) => s.id === p.targetServiceId);

  // Initial (displayed) values: proposedData first, then matchedResource.
  const initial: FormState = {
    name: p.name ?? m?.name ?? "",
    address: p.address ?? m?.address ?? "",
    district: p.district ?? m?.district ?? "",
    lat: String(p.lat ?? m?.lat ?? ""),
    lng: String(p.lng ?? m?.lng ?? ""),
    metro: p.metro ?? m?.metro ?? "",
    phone: p.phone ?? m?.phone ?? "",
    category: p.category ?? targetService?.category ?? "",
    subcategory: p.subcategory ?? targetService?.subcategory ?? "",
    schedule: p.schedule ?? targetService?.schedule ?? "",
    directAccess: p.directAccess ?? m?.directAccess ?? false,
    womenAdapted: p.womenAdapted ?? m?.womenAdapted ?? false,
    petsAllowed: p.petsAllowed ?? m?.petsAllowed ?? "no",
    publicNotes: p.publicNotes ?? m?.publicNotes ?? "",
    targetServiceId: p.targetServiceId || "__new__",
  };
  const hasDirectAccess = p.directAccess !== undefined || m !== null;
  const hasWomen = p.womenAdapted !== undefined || m !== null;
  const hasPets = p.petsAllowed !== undefined || m !== null;

  const [form, setForm] = useState<FormState>(initial);
  const [editing, setEditing] = useState(false);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const isFinal = item.triageStatus === "approved_published" || item.triageStatus === "rejected";

  const hasDanger = item.flags.some((f) => f.severity === "danger");
  const status =
    item.reliabilityScore < 50 || hasDanger
      ? { label: "Llamar antes de publicar", cls: "bg-red-100 text-red-900 border-red-300" }
      : item.reliabilityScore >= 80 && item.completenessScore >= 90
        ? { label: "Lista para publicar", cls: "bg-emerald-100 text-emerald-900 border-emerald-300" }
        : { label: "Revisar antes", cls: "bg-amber-100 text-amber-900 border-amber-300" };

  const title = item.matchedResourceName
    ? item.matchedResourceName
    : `Centro nuevo: ${p.name || "Sin identificar"}`;

  function buildOverrides(): ProposedUpdate {
    const o: ProposedUpdate = {};
    const text = ["name", "address", "district", "metro", "phone", "subcategory", "schedule", "publicNotes"] as const;
    for (const k of text) {
      if (form[k].trim() !== initial[k].trim()) o[k] = form[k].trim();
    }
    if (form.category !== initial.category && form.category) {
      o.category = form.category as ServiceCategory;
    }
    for (const k of ["lat", "lng"] as const) {
      if (form[k].trim() !== initial[k].trim()) {
        const n = Number(form[k]);
        if (form[k].trim() !== "" && Number.isFinite(n)) o[k] = n;
      }
    }
    if (form.directAccess !== initial.directAccess) o.directAccess = form.directAccess;
    if (form.womenAdapted !== initial.womenAdapted) o.womenAdapted = form.womenAdapted;
    if (form.petsAllowed !== initial.petsAllowed) o.petsAllowed = form.petsAllowed;
    if (m && form.targetServiceId !== initial.targetServiceId) {
      o.targetServiceId = form.targetServiceId;
    }
    return o;
  }

  async function runAction(action: Action) {
    setBusy(true);
    try {
      const overrides = buildOverrides();
      const res = await onResolve(
        item.id,
        action,
        Object.keys(overrides).length > 0 ? overrides : undefined,
        item.reviewerNotes || "",
        item.baseResourceUpdatedAt ?? null
      );
      if (res.conflict) {
        setConflictMsg(
          "Alguien de Arrels actualizó este centro hace un momento. Hemos refrescado la comparación para que no pises su cambio sin verlo."
        );
      } else {
        setConflictMsg(null);
        if (!res.error) setEditing(false);
      }
    } finally {
      setBusy(false);
    }
  }

  function cancelEdit() {
    setForm(initial);
    setEditing(false);
  }

  // Final items: compact one-line summary only.
  if (isFinal) {
    return (
      <article className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-600">
        <span>
          <strong className="text-stone-900">{title}</strong> · {STATUS_ES[item.triageStatus]}
        </span>
        <span className="text-xs">
          {item.reviewedBy || "Equipo Arrels"}
          {item.reviewedAt ? ` · ${item.reviewedAt.slice(0, 10)}` : ""}
        </span>
      </article>
    );
  }

  const lat = p.lat ?? m?.lat;
  const lng = p.lng ?? m?.lng;
  const showMap = !item.matchedResourceId && p.lat !== undefined && p.lng !== undefined;

  const serviceText = [categoryLabel(initial.category), initial.subcategory].filter(Boolean).join(" · ");
  const conditions: string[] = [];
  if (hasDirectAccess) conditions.push(`Acceso directo: ${initial.directAccess ? "Sí" : "No"}`);
  if (hasWomen) conditions.push(`Mujeres: ${initial.womenAdapted ? "Sí" : "No"}`);
  if (hasPets) conditions.push(`Animales: ${PETS_ES[initial.petsAllowed]}`);

  const rows: { label: string; value: string | null }[] = [
    { label: "Nombre", value: initial.name || null },
    { label: "Dirección", value: initial.address || null },
    { label: "Distrito", value: initial.district || null },
    { label: "Metro", value: initial.metro || null },
    { label: "Teléfono", value: initial.phone || null },
    { label: "Servicio", value: serviceText || null },
    { label: "Horario", value: initial.schedule || null },
    { label: "Condiciones", value: conditions.length ? conditions.join(" · ") : null },
  ];

  const btn = "rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-50";

  return (
    <article className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      {/* 1. Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-stone-900">{title}</h3>
          <p className="text-xs text-stone-500">
            Enviado por <strong>{item.senderName}</strong> ({item.senderHandle})
          </p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-bold ${status.cls}`}>
          {status.label}
        </span>
      </div>

      {/* 2. Data table */}
      <div>
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
          Datos que se publicarán
        </h4>
        <table className="w-full overflow-hidden rounded-xl border border-stone-200 text-sm">
          <tbody className="divide-y divide-stone-100">
            {rows.map((r) => (
              <tr key={r.label}>
                <th className="w-1/3 bg-stone-50 px-3 py-2 text-left text-xs font-semibold text-stone-600">
                  {r.label}
                </th>
                <td className="px-3 py-2 text-stone-900">{r.value ?? <Missing />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3. Map preview */}
      {showMap && (
        <div className="overflow-hidden rounded-xl border border-stone-200">
          <iframe
            title="Vista previa del pin"
            className="h-44 w-full"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${p.lng! - 0.004},${p.lat! - 0.0025},${p.lng! + 0.004},${p.lat! + 0.0025}&layer=mapnik&marker=${p.lat},${p.lng}`}
          />
        </div>
      )}

      {/* 4. Original message + checks */}
      <details className="rounded-xl bg-stone-50 p-3 text-sm">
        <summary className="cursor-pointer text-xs font-semibold text-stone-700">
          Ver mensaje original y comprobaciones
        </summary>
        <p className="mt-2 italic text-stone-800">&ldquo;{item.rawContent}&rdquo;</p>
        {item.flags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {item.flags.map((f, idx) => (
              <div
                key={`${f.code}-${idx}`}
                className={`rounded-lg border px-3 py-2 text-xs ${
                  f.severity === "danger"
                    ? "border-red-300 bg-red-50 text-red-900"
                    : f.severity === "warning"
                      ? "border-amber-300 bg-amber-50 text-amber-900"
                      : "border-sky-200 bg-sky-50 text-sky-900"
                }`}
              >
                <div className="flex items-center gap-1 font-bold">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {f.label}
                </div>
                <p className="mt-0.5 text-[11px] opacity-90">{f.detail}</p>
              </div>
            ))}
          </div>
        )}
      </details>

      {/* Conflict alert */}
      {conflictMsg && (
        <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4 text-xs text-amber-950">
          <div className="flex items-center gap-1.5 text-sm font-bold">
            <RefreshCw className="h-4 w-4 text-amber-700" />
            Cambio actualizado hace un momento — revisa antes de confirmar
          </div>
          <p className="mt-1">{conflictMsg}</p>
          <button
            onClick={() => runAction("approve_publish")}
            disabled={busy}
            className="mt-3 rounded-lg bg-amber-700 px-4 py-2 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-50"
          >
            Sí, ya lo he revisado — Confirmar y publicar
          </button>
        </div>
      )}

      {/* 6. Edit mode */}
      {editing && (
        <div className="space-y-3 rounded-xl bg-stone-50 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL}>Nombre</label>
              <input className={INPUT} value={form.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div>
              <label className={LABEL}>Dirección</label>
              <input className={INPUT} value={form.address} onChange={(e) => set("address", e.target.value)} />
            </div>
            <div>
              <label className={LABEL}>Distrito</label>
              <select className={INPUT} value={form.district} onChange={(e) => set("district", e.target.value)}>
                <option value="">— elegir —</option>
                {form.district && !(BARCELONA_DISTRICTS as readonly string[]).includes(form.district) && (
                  <option value={form.district}>{form.district}</option>
                )}
                {BARCELONA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Metro</label>
              <input className={INPUT} value={form.metro} onChange={(e) => set("metro", e.target.value)} />
            </div>
            <div>
              <label className={LABEL}>Teléfono</label>
              <input className={INPUT} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div>
              <label className={LABEL}>Horario</label>
              <input className={INPUT} value={form.schedule} onChange={(e) => set("schedule", e.target.value)} />
            </div>
            <div>
              <label className={LABEL}>Categoría</label>
              <select className={INPUT} value={form.category} onChange={(e) => set("category", e.target.value)}>
                <option value="">— elegir —</option>
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.labels.es}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Subcategoría</label>
              <input
                className={INPUT}
                value={form.subcategory}
                onChange={(e) => set("subcategory", e.target.value)}
              />
            </div>
            <div>
              <label className={LABEL}>Animales</label>
              <select
                className={INPUT}
                value={form.petsAllowed}
                onChange={(e) => set("petsAllowed", e.target.value as PetsPolicy)}
              >
                <option value="no">No</option>
                <option value="entrance">Solo en la entrada</option>
                <option value="yes">Sí</option>
              </select>
            </div>
            <div className="flex items-end gap-5 pb-2 text-sm text-stone-800">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.directAccess}
                  onChange={(e) => set("directAccess", e.target.checked)}
                />
                Acceso directo
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.womenAdapted}
                  onChange={(e) => set("womenAdapted", e.target.checked)}
                />
                Mujeres
              </label>
            </div>
            {m && (
              <div className="sm:col-span-2">
                <label className={LABEL}>¿A qué servicio aplica?</label>
                <select
                  className={INPUT}
                  value={form.targetServiceId}
                  onChange={(e) => set("targetServiceId", e.target.value)}
                >
                  {m.services.map((s) => (
                    <option key={s.id} value={s.id}>
                      Actualizar: {s.subcategory} ({categoryLabel(s.category)})
                    </option>
                  ))}
                  <option value="__new__">+ Añadir servicio nuevo</option>
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className={LABEL}>Aviso público (opcional)</label>
              <input
                className={INPUT}
                value={form.publicNotes}
                onChange={(e) => set("publicNotes", e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => runAction("approve_publish")}
              disabled={busy}
              className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800`}
            >
              Guardar y publicar
            </button>
            <button
              onClick={cancelEdit}
              disabled={busy}
              className={`${btn} border border-stone-300 bg-white text-stone-700 hover:bg-stone-50`}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* 5. Action row */}
      {!editing && (
        <div className="grid grid-cols-3 gap-3 border-t border-stone-100 pt-4">
          <button
            onClick={() => runAction("approve_publish")}
            disabled={busy}
            className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800`}
          >
            ✓ Confirmar y publicar
          </button>
          <button
            onClick={() => setEditing(true)}
            disabled={busy}
            className={`${btn} border-2 border-stone-300 bg-white text-stone-800 hover:bg-stone-50`}
          >
            ✏️ Editar
          </button>
          <button
            onClick={() => runAction("reject")}
            disabled={busy}
            className={`${btn} border-2 border-red-300 bg-white text-red-700 hover:bg-red-50`}
          >
            🗑 Descartar
          </button>
        </div>
      )}
    </article>
  );
}
