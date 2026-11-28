import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { readStore, writeStore } from "@/lib/store";
import { DISTRICT_CENTERS, ResourceRecord, ServiceCategory, inferDistrictFromCoords } from "@/lib/types";
import { isAuthorizedAdmin } from "@/lib/auth";
import { geocodeBarcelonaAddress } from "@/lib/geocode";

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return jsonWithCors({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<ResourceRecord> & {
      initialCategory?: ServiceCategory;
      initialSubcategory?: string;
      initialSchedule?: string;
      changedBy?: string;
      autoGeocode?: boolean;
    };

    if (!body.name?.trim() || !body.address?.trim()) {
      return jsonWithCors({ error: "Name and address are required" }, { status: 400 });
    }

    const store = readStore();
    const nowIso = new Date().toISOString();
    const nextNum = store.resources.reduce((m, r) => Math.max(m, r.mapNumber), 0) + 1;
    const id = `res_${nextNum}`;
    let geoLat: number | undefined;
    let geoLng: number | undefined;
    if ((body.lat === undefined || body.lng === undefined) && body.autoGeocode) {
      const geo = await geocodeBarcelonaAddress(body.address);
      if (geo) {
        geoLat = geo.lat;
        geoLng = geo.lng;
      }
    }
    const fallback = DISTRICT_CENTERS[body.district || ""] || [41.3809, 2.1734];
    const lat = body.lat ?? geoLat ?? fallback[0];
    const lng = body.lng ?? geoLng ?? fallback[1];
    const district = body.district || inferDistrictFromCoords(lat, lng);
    const cat: ServiceCategory = body.initialCategory || "food";

    const newRecord: ResourceRecord = {
      id,
      mapNumber: nextNum,
      name: body.name.trim(),
      address: body.address.trim(),
      district,
      metro: body.metro || "",
      lat,
      lng,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      phone: body.phone || "",
      website: body.website || "",
      isSocialService: cat === "social_services" || Boolean(body.isSocialService),
      active: body.active ?? true,
      status: body.status || "published",
      womenAdapted: Boolean(body.womenAdapted),
      petsAllowed: body.petsAllowed || "no",
      drugUseSpecific: Boolean(body.drugUseSpecific),
      directAccess: body.directAccess ?? true,
      publicNotes: body.publicNotes || "",
      summerExceptions: body.summerExceptions || "",
      internalContactName: body.internalContactName || "",
      internalContactEmail: body.internalContactEmail || "",
      internalContactPhone: body.internalContactPhone || "",
      internalCaller: body.changedBy || "Equipo Arrels",
      internalNotes: body.internalNotes || "",
      sourceChannel: "phone",
      lastReviewedAt: nowIso,
      updatedAt: nowIso,
      createdAt: nowIso,
      services:
        body.services && body.services.length > 0
          ? body.services
          : [
              {
                id: `svc_${crypto.randomUUID().slice(0, 8)}`,
                resourceId: id,
                category: cat,
                subcategory: body.initialSubcategory || "Servicio",
                schedule: body.initialSchedule || "Horario por confirmar",
                requiresAppointment: false,
                appointmentNotes: "",
                womenSpecific: Boolean(body.womenAdapted),
                womenSchedule: "",
                petsPolicy: body.petsAllowed || "no",
                directAccess: body.directAccess ?? true,
                notes: "",
                active: true,
              },
            ],
    };

    store.resources.push(newRecord);
    if (newRecord.status === "published") {
      store.lastPublishedAt = nowIso;
    }
    store.versions.unshift({
      id: `ver_${crypto.randomUUID().slice(0, 8)}`,
      resourceId: id,
      resourceName: newRecord.name,
      action: "created",
      changedBy: body.changedBy || "Equipo Arrels",
      summary: `Created directly in backoffice (${newRecord.status})`,
      createdAt: nowIso,
    });

    writeStore(store);
    return jsonWithCors({ resource: newRecord }, { status: 201 });
  } catch (err) {
    return jsonWithCors(
      { error: err instanceof Error ? err.message : "Failed to create resource" },
      { status: 500 }
    );
  }
}
