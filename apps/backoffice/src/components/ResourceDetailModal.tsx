"use client";

import Link from "next/link";
import { PublicResource, SERVICE_CATEGORIES, Lang } from "@/lib/types";
import {
  AlertTriangle,
  Calendar,
  ClipboardEdit,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  PawPrint,
  Phone,
  ShieldCheck,
  TrainFront,
  Users,
  X,
} from "lucide-react";

interface ResourceDetailModalProps {
  resource: PublicResource | null;
  lang: Lang;
  onClose: () => void;
  onRequestUpdate: (resource: PublicResource) => void;
}

export function ResourceDetailModal({
  resource,
  lang,
  onClose,
  onRequestUpdate,
}: ResourceDetailModalProps) {
  if (!resource) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 bg-[#FAF8F6] px-6 py-4">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white ${
                resource.temporarilyClosed
                  ? "bg-red-600"
                  : resource.isSocialService
                    ? "bg-stone-900"
                    : "bg-[#8A2003]"
              }`}
            >
              {resource.mapNumber}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-stone-500">
                  {resource.district}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    resource.temporarilyClosed
                      ? "bg-red-100 text-red-800"
                      : resource.isOpenNow
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {resource.openStatusLabel}
                </span>
                {resource.isSocialService && (
                  <span className="rounded-full bg-[#8A2003] px-2 py-0.5 text-[10px] font-bold text-white">
                    Servicios Sociales
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-stone-900">{resource.name}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/70 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6 text-sm">
          {/* Closure Alert */}
          {resource.temporarilyClosed && (
            <div className="flex items-start gap-2.5 rounded-xl border-2 border-red-300 bg-red-50 p-3.5 text-xs text-red-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="font-extrabold uppercase">Cerrado temporalmente</p>
                <p className="mt-0.5">
                  {resource.closureNotice ||
                    "Servicio temporalmente suspendido. Confirmado por el equipo de Arrels."}
                </p>
              </div>
            </div>
          )}

          {/* Location & Access meta */}
          <div className="grid gap-2.5 rounded-xl border border-stone-200 bg-stone-50/70 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8A2003]" />
              <div>
                <p className="font-bold text-stone-900">{resource.address}</p>
                <p className="text-stone-500">{resource.district}, Barcelona</p>
              </div>
            </div>
            {resource.metro && (
              <div className="flex items-start gap-2">
                <TrainFront className="mt-0.5 h-4 w-4 shrink-0 text-stone-600" />
                <div>
                  <p className="font-bold text-stone-900">Transporte</p>
                  <p className="text-stone-600">{resource.metro}</p>
                </div>
              </div>
            )}
            {resource.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-stone-600" />
                <a
                  href={`tel:${resource.phone.replace(/\s+/g, "")}`}
                  className="font-semibold text-stone-800 hover:underline"
                >
                  {resource.phone}
                </a>
              </div>
            )}
            {resource.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-stone-600" />
                <a
                  href={resource.website}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate font-semibold text-[#8A2003] hover:underline"
                >
                  {resource.website.replace(/^https?:\/\//, "")}
                </a>
              </div>
            )}
          </div>

          {/* Access badges */}
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              {resource.directAccess ? "Acceso directo (sin derivación)" : "Consultar acceso"}
            </span>
            {resource.womenAdapted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-3 py-1 font-semibold text-pink-900">
                <Users className="h-3.5 w-3.5" /> Adaptado a mujeres
              </span>
            )}
            {resource.petsAllowed !== "no" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-900">
                <PawPrint className="h-3.5 w-3.5" />
                {resource.petsAllowed === "yes"
                  ? "Perros permitidos dentro"
                  : "Perros en la entrada"}
              </span>
            )}
          </div>

          {/* Services list */}
          <div>
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Servicios y horarios ({resource.services.length})
            </h3>
            <div className="space-y-2.5">
              {resource.services.map((s) => {
                const catMeta = SERVICE_CATEGORIES.find((c) => c.id === s.category);
                return (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-3.5 text-xs ${
                      s.temporarilyClosed
                        ? "border-red-200 bg-red-50/50"
                        : "border-stone-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: catMeta?.color || "#8A2003" }}
                        />
                        <span className="font-extrabold text-stone-900">{s.subcategory}</span>
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                          {catMeta?.shortLabels[lang] || s.category}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          s.temporarilyClosed
                            ? "bg-red-100 text-red-800"
                            : s.isOpenNow
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {s.openStatusLabel}
                      </span>
                    </div>

                    {s.temporarilyClosed ? (
                      <p className="mt-1.5 font-semibold text-red-800">
                        [CERRADO TEMPORALMENTE] {s.closureNotice || "Servicio suspendido"}{" "}
                        <span className="font-normal text-stone-500 line-through">
                          ({s.schedule})
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1.5 flex items-start gap-1.5 text-stone-700">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
                        <span>{s.schedule}</span>
                      </p>
                    )}

                    {s.requiresAppointment && (
                      <p className="mt-1 text-[11px] font-semibold text-amber-800">
                        Cita previa: {s.appointmentNotes || "Requerida"}
                      </p>
                    )}
                    {s.womenSchedule && (
                      <p className="mt-1 text-[11px] font-semibold text-pink-800">
                        Horario mujeres: {s.womenSchedule}
                      </p>
                    )}
                    {s.notes && <p className="mt-1 text-[11px] text-stone-500">{s.notes}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes & Summer */}
          {(resource.summerExceptions || resource.publicNotes) && (
            <div className="space-y-2 rounded-xl border border-stone-200 bg-[#FAF8F6] p-4 text-xs">
              {resource.summerExceptions && (
                <p className="text-stone-700">
                  <strong className="text-stone-900">Verano / festivos:</strong>{" "}
                  {resource.summerExceptions}
                </p>
              )}
              {resource.publicNotes && (
                <p className="text-stone-700">
                  <strong className="text-stone-900">Observaciones:</strong>{" "}
                  {resource.publicNotes}
                </p>
              )}
            </div>
          )}

          {/* Footer actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs">
            <span className="inline-flex items-center gap-1 text-stone-500">
              <Calendar className="h-3.5 w-3.5" />
              Revisado por Arrels: {resource.lastReviewedAt.slice(0, 10)}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={resource.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 font-bold text-stone-700 hover:bg-stone-50"
              >
                Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link
                href={`/partner/${resource.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8A2003]/30 bg-[#8A2003]/5 px-3.5 py-2 font-bold text-[#8A2003] hover:bg-[#8A2003]/10"
              >
                Formulario completo
              </Link>
              <button
                type="button"
                onClick={() => {
                  const target = resource;
                  onClose();
                  onRequestUpdate(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8A2003] px-4 py-2 font-bold text-white shadow-xs hover:bg-[#681702]"
              >
                <ClipboardEdit className="h-3.5 w-3.5" />
                Actualizar este centro
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
