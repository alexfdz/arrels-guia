"use client";

import { useEffect, useRef } from "react";
import type LType from "leaflet";
import { PublicResource, ResourceRecord } from "@/lib/types";

export type MapResourceItem = Pick<
  PublicResource | ResourceRecord,
  "id" | "mapNumber" | "name" | "address" | "district" | "lat" | "lng" | "isSocialService" | "temporarilyClosed"
> & {
  active?: boolean;
  isOpenNow?: boolean | null;
  openStatusLabel?: string;
};

interface BarcelonaMapProps<T extends MapResourceItem = MapResourceItem> {
  resources: T[];
  selectedId?: string | null;
  onSelect?: (resource: T) => void;
  editable?: boolean;
  placingNew?: boolean;
  onMovePin?: (resourceId: string, lat: number, lng: number) => void;
  onMapClickNew?: (lat: number, lng: number) => void;
  heightClass?: string;
  fitToResources?: boolean;
  printFriendly?: boolean;
}

export default function BarcelonaMap<T extends MapResourceItem = MapResourceItem>({
  resources,
  selectedId,
  onSelect,
  editable = false,
  placingNew = false,
  onMovePin,
  onMapClickNew,
  heightClass = "h-[520px]",
  fitToResources = false,
  printFriendly = false,
}: BarcelonaMapProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const markersLayerRef = useRef<LType.LayerGroup | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);

  const onSelectRef = useRef(onSelect);
  const onMovePinRef = useRef(onMovePin);
  const onMapClickNewRef = useRef(onMapClickNew);
  const placingNewRef = useRef(placingNew);

  useEffect(() => {
    onSelectRef.current = onSelect;
    onMovePinRef.current = onMovePin;
    onMapClickNewRef.current = onMapClickNew;
    placingNewRef.current = placingNew;
  }, [onSelect, onMovePin, onMapClickNew, placingNew]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [41.392, 2.168],
        zoom: 12,
        zoomControl: !printFriendly,
        attributionControl: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap · Arrels Fundació",
        maxZoom: 19,
      }).addTo(map);

      const group = L.layerGroup().addTo(map);
      mapRef.current = map;
      markersLayerRef.current = group;

      map.on("click", (e: LType.LeafletMouseEvent) => {
        if (placingNewRef.current && onMapClickNewRef.current) {
          onMapClickNewRef.current(
            Number(e.latlng.lat.toFixed(5)),
            Number(e.latlng.lng.toFixed(5))
          );
        }
      });

      renderMarkers();
    }

    init();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersLayerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [printFriendly]);

  function renderMarkers() {
    const L = leafletRef.current;
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!L || !map || !group) return;

    group.clearLayers();
    const bounds: [number, number][] = [];

    for (const r of resources) {
      if (!Number.isFinite(r.lat) || !Number.isFinite(r.lng)) continue;
      const isSelected = r.id === selectedId;
      const isInactive = r.active === false;
      const isClosed = Boolean(r.temporarilyClosed);

      const classes = [
        "arrels-pin",
        r.isSocialService ? "arrels-pin-social" : "",
        isClosed ? "arrels-pin-closed" : "",
        !isClosed && r.isOpenNow === true ? "arrels-pin-open" : "",
        isInactive ? "arrels-pin-inactive" : "",
        isSelected ? "arrels-pin-selected" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const safeTitle = r.name.replace(/"/g, "&quot;");
      const icon = L.divIcon({
        className: "",
        html: `<div class="${classes}" title="${safeTitle}">${r.mapNumber}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([r.lat, r.lng], {
        icon,
        draggable: editable,
        zIndexOffset: isSelected ? 1000 : r.isSocialService ? 500 : 0,
      });

      marker.on("click", () => {
        if (onSelectRef.current) onSelectRef.current(r);
      });

      if (editable) {
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          if (onMovePinRef.current) {
            onMovePinRef.current(
              r.id,
              Number(pos.lat.toFixed(5)),
              Number(pos.lng.toFixed(5))
            );
          }
        });
      }

      if (!printFriendly) {
        const statusHint = isClosed
          ? "<br/><strong style='color:#dc2626'>Cerrado temporalmente</strong>"
          : r.openStatusLabel
            ? `<br/><span style='color:#57534e'>${r.openStatusLabel}</span>`
            : "";
        marker.bindTooltip(
          `<strong>#${r.mapNumber} ${r.name}</strong><br/><span>${r.address} · ${r.district}</span>${statusHint}`,
          { direction: "top", offset: [0, -14] }
        );
      }

      marker.addTo(group);
      bounds.push([r.lat, r.lng]);
    }

    if (fitToResources && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
    }
  }

  useEffect(() => {
    renderMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resources, selectedId, editable, fitToResources]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId || printFriendly) return;
    const found = resources.find((r) => r.id === selectedId);
    if (found && Number.isFinite(found.lat) && Number.isFinite(found.lng)) {
      map.panTo([found.lat, found.lng], { animate: true });
    }
  }, [selectedId, resources, printFriendly]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-stone-200 bg-[#ebe5dc] ${heightClass} ${
        placingNew ? "cursor-crosshair ring-2 ring-[#8a2003]" : ""
      }`}
    >
      <div ref={containerRef} className="h-full w-full" />
      {placingNew && (
        <div className="pointer-events-none absolute top-3 left-1/2 z-[400] -translate-x-1/2 rounded-full bg-[#8a2003] px-4 py-1.5 text-xs font-bold text-white shadow-lg">
          Haz clic en cualquier punto del mapa de Barcelona para situar el nuevo recurso
        </div>
      )}
    </div>
  );
}
