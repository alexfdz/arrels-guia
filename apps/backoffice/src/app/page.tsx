"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TopNav } from "@/components/TopNav";
import { SubmitResourceDrawer } from "@/components/SubmitResourceDrawer";
import { ResourceDetailModal } from "@/components/ResourceDetailModal";
import {
  BARCELONA_DISTRICTS,
  Lang,
  PublicResource,
  PublicResourcesResponse,
  SERVICE_CATEGORIES,
  ServiceCategory,
} from "@/lib/types";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardEdit,
  Clock,
  Code2,
  Database,
  Download,
  ExternalLink,
  Eye,
  Filter,
  HeartHandshake,
  Info,
  LayoutGrid,
  Lock,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  PlusCircle,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const BarcelonaMap = dynamic(() => import("@/components/BarcelonaMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-2xl border border-stone-200 bg-[#ebe5dc] text-xs font-semibold text-stone-600">
      Cargando mapa interactivo de Barcelona...
    </div>
  ),
});

const UI_COPY: Record<
  Lang,
  {
    badge: string;
    title: string;
    subtitle: string;
    addUpdateBtn: string;
    printBtn: string;
    adminBtn: string;
    filterTitle: string;
    briefScenario: string;
    reset: string;
    searchPlaceholder: string;
    openNow: string;
    women: string;
    harmReduction: string;
    serviceType: string;
    districts: string;
    alwaysOn: string;
    socialTitle: string;
    matchingTitle: string;
    noMatches: string;
    noMatchesHint: string;
    viewSheet: string;
    updateCenter: string;
    noticesTitle: string;
    allNotices: string;
  }
> = {
  es: {
    badge: "Fuente única en tiempo real · Mapa, WhatsApp, PDF y Entidades",
    title: "Panel Central de Recursos — Guía de Calle de Barcelona",
    subtitle:
      "Filtra todos los recursos de acceso directo validados por Arrels, visualiza los canales conectados y añade o actualiza información de centros sin duplicar trabajo.",
    addUpdateBtn: "Añadir o actualizar centro",
    printBtn: "Imprimir guía filtrada (PDF)",
    adminBtn: "Panel Arrels",
    filterTitle: "Filtros en tiempo real",
    briefScenario: "Escenario Arrels: Duchas + Consigna en Ciutat Vella y Sant Martí",
    reset: "Limpiar filtros",
    searchPlaceholder: "Buscar por nombre, calle, metro o servicio...",
    openNow: "Abierto ahora",
    women: "Adaptado a mujeres",
    harmReduction: "Reducción de daños",
    serviceType: "Tipo de servicio",
    districts: "Distritos de Barcelona",
    alwaysOn: "Siempre visible",
    socialTitle: "Servicios Sociales — Siempre visibles aunque apliques filtros",
    matchingTitle: "Recursos de acceso directo",
    noMatches: "Ningún recurso coincide exactamente con esta combinación de filtros.",
    noMatchesHint:
      "Los Servicios Sociales de arriba siguen visibles para garantizar siempre orientación y apoyo.",
    viewSheet: "Ver ficha",
    updateCenter: "Actualizar",
    noticesTitle: "Avisos oficiales y teléfonos de emergencia",
    allNotices: "Ver los 6 avisos oficiales",
  },
  ca: {
    badge: "Font única en temps real · Mapa, WhatsApp, PDF i Entitats",
    title: "Panell Central de Recursos — Guia de Carrer de Barcelona",
    subtitle:
      "Filtra tots els recursos d'accés directe validats per Arrels, consulta els canals connectats i afegeix o actualitza informació sense duplicar feina.",
    addUpdateBtn: "Afegir o actualitzar centre",
    printBtn: "Imprimir guia filtrada (PDF)",
    adminBtn: "Panell Arrels",
    filterTitle: "Filtres en temps real",
    briefScenario: "Escenari Arrels: Dutxes + Consigna a Ciutat Vella i Sant Martí",
    reset: "Netejar filtres",
    searchPlaceholder: "Cercar per nom, carrer, metro o servei...",
    openNow: "Obert ara",
    women: "Adaptat a dones",
    harmReduction: "Reducció de danys",
    serviceType: "Tipus de servei",
    districts: "Districtes de Barcelona",
    alwaysOn: "Sempre visible",
    socialTitle: "Serveis Socials — Sempre visibles encara que apliquis filtres",
    matchingTitle: "Recursos d'accés directe",
    noMatches: "Cap recurs coincideix exactament amb aquesta combinació de filtres.",
    noMatchesHint:
      "Els Serveis Socials de dalt continuen visibles per garantir sempre orientació i suport.",
    viewSheet: "Veure fitxa",
    updateCenter: "Actualitzar",
    noticesTitle: "Avisos oficials i telèfons d'emergència",
    allNotices: "Veure els 6 avisos oficials",
  },
  en: {
    badge: "Live Single Source of Truth · Map, WhatsApp, PDF & Partners",
    title: "Central Resource Dashboard — Barcelona Street Guide",
    subtitle:
      "Filter all Arrels-verified direct-access services in real time, monitor connected channels, and submit updates or new centres from one place.",
    addUpdateBtn: "Add or update centre",
    printBtn: "Print filtered guide (PDF)",
    adminBtn: "Arrels Backoffice",
    filterTitle: "Live Filtration",
    briefScenario: "Arrels Brief: Showers + Storage in Ciutat Vella & Sant Martí",
    reset: "Reset filters",
    searchPlaceholder: "Search by name, street, metro, or service...",
    openNow: "Open right now",
    women: "Women-adapted",
    harmReduction: "Harm reduction",
    serviceType: "Service type",
    districts: "Barcelona districts",
    alwaysOn: "Always visible",
    socialTitle: "Social Services — Always included regardless of filters",
    matchingTitle: "Matching direct-access resources",
    noMatches: "No resources match this exact filter combination right now.",
    noMatchesHint:
      "Notice the Social Services block above stays visible to guarantee orientation and support.",
    viewSheet: "Full details",
    updateCenter: "Update",
    noticesTitle: "Official notices & emergency hotlines",
    allNotices: "Show all 6 official notices",
  },
};

export default function ArrelsCentralDashboardPage() {
  const [lang, setLang] = useState<Lang>("es");
  const [selectedCats, setSelectedCats] = useState<ServiceCategory[]>([]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [womenOnly, setWomenOnly] = useState(false);
  const [petsFilter, setPetsFilter] = useState<"" | "any_allowed" | "yes" | "entrance">("");
  const [openNow, setOpenNow] = useState(false);
  const [drugUseOnly, setDrugUseOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"split" | "cards" | "map">("split");
  const [showAllNotices, setShowAllNotices] = useState(false);
  const [showTechDrawer, setShowTechDrawer] = useState(false);

  const [data, setData] = useState<PublicResourcesResponse | null>(null);
  const [allCatalog, setAllCatalog] = useState<PublicResource[]>([]);
  const [totalServicesCount, setTotalServicesCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const [selectedMapId, setSelectedMapId] = useState<string | null>(null);
  const [detailResource, setDetailResource] = useState<PublicResource | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"existing" | "new">("existing");
  const [drawerResource, setDrawerResource] = useState<PublicResource | null>(null);

  const t = UI_COPY[lang];

  // Fetch full unfiltered catalog once for the Add/Update drawer & total service count
  useEffect(() => {
    fetch("/api/public/resources?includeAllServices=true")
      .then((r) => r.json())
      .then((json: PublicResourcesResponse) => {
        const list = json.allForDisplay || [];
        setAllCatalog(list);
        setTotalServicesCount(list.reduce((sum, r) => sum + r.services.length, 0));
      })
      .catch(() => {});
  }, []);

  const apiPath = useMemo(() => {
    const sp = new URLSearchParams();
    sp.set("lang", lang);
    if (selectedCats.length > 0) sp.set("categories", selectedCats.join(","));
    if (selectedDistricts.length > 0) sp.set("districts", selectedDistricts.join(","));
    if (womenOnly) sp.set("women", "true");
    if (petsFilter) sp.set("pets", petsFilter);
    if (openNow) sp.set("openNow", "true");
    if (drugUseOnly) sp.set("drugUseSpecific", "true");
    if (query.trim()) sp.set("q", query.trim());
    const qs = sp.toString();
    return `/api/public/resources${qs ? `?${qs}` : ""}`;
  }, [lang, selectedCats, selectedDistricts, womenOnly, petsFilter, openNow, drugUseOnly, query]);

  const printHref = useMemo(() => {
    const sp = new URLSearchParams();
    if (selectedCats.length > 0) sp.set("categories", selectedCats.join(","));
    if (selectedDistricts.length > 0) sp.set("districts", selectedDistricts.join(","));
    if (womenOnly) sp.set("women", "1");
    if (petsFilter) sp.set("pets", "1");
    const qs = sp.toString();
    return `/print${qs ? `?${qs}` : ""}`;
  }, [selectedCats, selectedDistricts, womenOnly, petsFilter]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(apiPath)
      .then((r) => r.json())
      .then((json: PublicResourcesResponse) => {
        if (active) setData(json);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiPath]);

  const activeFilterCount =
    selectedCats.length +
    selectedDistricts.length +
    (womenOnly ? 1 : 0) +
    (petsFilter ? 1 : 0) +
    (openNow ? 1 : 0) +
    (drugUseOnly ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const relevantNotices = useMemo(() => {
    const all = data?.generalNotices || [];
    if (showAllNotices) return all;
    if (selectedCats.length === 0) {
      return all.filter((n) => n.urgentPhones && n.urgentPhones.length > 0);
    }
    const matched = all.filter((n) =>
      n.relatedCategories.some((c) => selectedCats.includes(c))
    );
    return matched.length > 0
      ? matched
      : all.filter((n) => n.urgentPhones && n.urgentPhones.length > 0);
  }, [data?.generalNotices, selectedCats, showAllNotices]);

  const selectedMapResource = useMemo(
    () => (data?.allForDisplay || []).find((r) => r.id === selectedMapId) || null,
    [data?.allForDisplay, selectedMapId]
  );

  const toggleCategory = (cat: ServiceCategory) => {
    if (cat === "social_services") return;
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleDistrict = (d: string) => {
    setSelectedDistricts((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const clearFilters = () => {
    setSelectedCats([]);
    setSelectedDistricts([]);
    setWomenOnly(false);
    setPetsFilter("");
    setOpenNow(false);
    setDrugUseOnly(false);
    setQuery("");
    setSelectedMapId(null);
  };

  const openAddDrawer = (mode: "existing" | "new", resource: PublicResource | null = null) => {
    setDrawerMode(mode);
    setDrawerResource(resource);
    setDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F6]">
      <TopNav />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Compact Editorial Hero */}
        <section className="rounded-3xl border border-[#8A2003]/20 bg-gradient-to-br from-[#8A2003] via-[#7A1C03] to-[#561201] p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.badge}
                </span>
                {/* Language Switcher */}
                <div className="inline-flex rounded-full bg-black/20 p-0.5 text-[11px] font-bold">
                  {(["es", "ca", "en"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`rounded-full px-2.5 py-0.5 uppercase transition ${
                        lang === code
                          ? "bg-white text-[#8A2003]"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t.title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-white/90">{t.subtitle}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openAddDrawer("new", null)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#8A2003] shadow-sm transition hover:bg-stone-100"
              >
                <PlusCircle className="h-4 w-4" />
                {t.addUpdateBtn}
              </button>
              <Link
                href={printHref}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Printer className="h-4 w-4" />
                {t.printBtn}
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-black/20 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-black/30"
              >
                <Lock className="h-4 w-4" />
                {t.adminBtn}
              </Link>
            </div>
          </div>
        </section>

        {/* Connected Channels Strip — Visually connects all data flows */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600">
                <Database className="h-4 w-4 text-[#8A2003]" />
                Base central verificada
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Activa
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-stone-900">
              {data?.meta.totalPublishedResources ?? allCatalog.length}{" "}
              <span className="text-sm font-semibold text-stone-500">centros</span>
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              {totalServicesCount || 76} servicios · Privacidad interna filtrada
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600">
                <MapIcon className="h-4 w-4 text-[#8A2003]" />
                Mapa y filtros vivos
              </span>
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700">
                10 distritos
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-stone-900">
              {data?.allForDisplay.length ?? 0}{" "}
              <span className="text-sm font-semibold text-stone-500">en pantalla</span>
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              {data?.socialServices.length ?? 3} Serv. Sociales fijos + {data?.resources.length ?? 0}{" "}
              filtrados
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600">
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                WhatsApp + Guía PDF
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Sincronizados
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-stone-900">
              1 cambio = todos los canales
            </p>
            <div className="mt-1.5 flex items-center gap-3 text-xs">
              <Link href={printHref} className="font-bold text-[#8A2003] hover:underline">
                Abrir PDF filtrado →
              </Link>
              <a
                href="/api/admin/export?format=csv&scope=public"
                className="inline-flex items-center gap-1 font-semibold text-stone-500 hover:text-stone-800"
              >
                <Download className="h-3 w-3" /> CSV
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openAddDrawer("existing", null)}
            className="group rounded-2xl border border-[#8A2003]/25 bg-[#8A2003]/[0.04] p-4 text-left shadow-2xs transition hover:border-[#8A2003]/50 hover:bg-[#8A2003]/[0.08]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8A2003]">
                <ClipboardEdit className="h-4 w-4" />
                Aportar / actualizar datos
              </span>
              <span className="rounded-full bg-[#8A2003] px-2 py-0.5 text-[10px] font-bold text-white">
                5 filtros
              </span>
            </div>
            <p className="mt-2 text-sm font-extrabold text-stone-900">
              ¿Cambio de horario o nuevo centro?
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#8A2003] group-hover:underline">
              Enviar ahora para validación Arrels →
            </p>
          </button>
        </section>

        {/* Filter Workbench */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#8A2003]" />
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-stone-800">
                {t.filterTitle}
              </h2>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#8A2003] px-2 py-0.5 text-[11px] font-bold text-white">
                  {activeFilterCount} activos
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCats(["hygiene", "luggage"]);
                  setSelectedDistricts(["Ciutat Vella", "Sant Martí"]);
                }}
                className="rounded-full border border-[#8A2003]/30 bg-[#8A2003]/5 px-3 py-1 text-xs font-bold text-[#8A2003] transition hover:bg-[#8A2003]/10"
              >
                {t.briefScenario}
              </button>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t.reset}
                </button>
              )}
            </div>
          </div>

          {/* Search + Condition Toggles */}
          <div className="mb-4 grid gap-3 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-xl border border-stone-300 bg-[#FAF8F6] py-2 pl-9 pr-3 text-sm focus:border-[#8A2003] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:col-span-8">
              <button
                type="button"
                onClick={() => setOpenNow((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  openNow
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {t.openNow}
              </button>

              <button
                type="button"
                onClick={() => setWomenOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  womenOnly
                    ? "border-pink-700 bg-pink-700 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                {t.women}
              </button>

              <select
                value={petsFilter}
                onChange={(e) =>
                  setPetsFilter(e.target.value as "" | "any_allowed" | "yes" | "entrance")
                }
                aria-label="Filtro de animales de compañía"
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 focus:border-[#8A2003] focus:outline-none"
              >
                <option value="">Animales: Cualquiera</option>
                <option value="any_allowed">Animales: Dentro o entrada</option>
                <option value="yes">Animales: Permitidos dentro</option>
                <option value="entrance">Animales: En la entrada</option>
              </select>

              <button
                type="button"
                onClick={() => setDrugUseOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  drugUseOnly
                    ? "border-indigo-700 bg-indigo-700 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                }`}
              >
                {t.harmReduction}
              </button>

              {/* View Mode Toggle */}
              <div className="ml-auto inline-flex rounded-xl border border-stone-200 bg-stone-100 p-0.5 text-xs font-bold">
                {(
                  [
                    { id: "split", label: "Mapa + Lista", icon: MapIcon },
                    { id: "cards", label: "Tarjetas", icon: LayoutGrid },
                    { id: "map", label: "Mapa", icon: MapPin },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setViewMode(m.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                        viewMode === m.id
                          ? "bg-white text-stone-900 shadow-2xs"
                          : "text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-stone-500">
              {t.serviceType}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SERVICE_CATEGORIES.map((cat) => {
                const pinned = cat.alwaysVisible;
                const active = pinned || selectedCats.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      pinned
                        ? "cursor-default border-[#8A2003] bg-[#8A2003] text-white"
                        : active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: pinned || active ? "#ffffff" : cat.color }}
                    />
                    {cat.shortLabels[lang]}
                    {pinned ? ` (${t.alwaysOn})` : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Districts */}
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-stone-500">
              {t.districts}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {BARCELONA_DISTRICTS.map((d) => {
                const active = selectedDistricts.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDistrict(d)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border-[#8A2003] bg-[#8A2003]/10 font-bold text-[#8A2003]"
                        : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contextual Official Arrels General Notices & Emergency Hotlines */}
        {relevantNotices.length > 0 && (
          <section className="rounded-2xl border border-amber-200/90 bg-amber-50/60 p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-950">
                <Info className="h-4 w-4 text-[#8A2003]" />
                {t.noticesTitle}
              </div>
              <button
                type="button"
                onClick={() => setShowAllNotices((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#8A2003] hover:underline"
              >
                {showAllNotices ? "Mostrar solo destacados" : t.allNotices}
                {showAllNotices ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="grid gap-2.5 md:grid-cols-3">
              {relevantNotices.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-amber-200 bg-white p-3.5 text-xs shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <h3 className="font-extrabold text-stone-900">{n.title[lang]}</h3>
                    {n.urgentPhones && n.urgentPhones.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {n.urgentPhones.map((ph) => (
                          <a
                            key={ph}
                            href={`tel:${ph.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#8A2003] px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-[#681702]"
                          >
                            <Phone className="h-2.5 w-2.5" />
                            {ph}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="mt-1.5 leading-relaxed text-stone-600">{n.body[lang]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Map Section (Split or Full Map) */}
        {viewMode !== "cards" && (
          <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-stone-800">
                <MapPin className="h-4 w-4 text-[#8A2003]" />
                Mapa interactivo sincronizado ({data?.allForDisplay.length ?? 0} puntos)
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-stone-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-stone-900" /> Servicios Sociales (fijos)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[#8A2003]" /> Recursos filtrados
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full border-2 border-emerald-500 bg-[#8A2003]" />{" "}
                  Abierto ahora
                </span>
              </div>
            </div>

            <div className={viewMode === "split" ? "grid gap-4 lg:grid-cols-12" : ""}>
              <div className={viewMode === "split" ? "lg:col-span-8" : ""}>
                <BarcelonaMap
                  resources={data?.allForDisplay || []}
                  selectedId={selectedMapId}
                  onSelect={(r) => setSelectedMapId(r.id)}
                  heightClass={viewMode === "map" ? "h-[560px]" : "h-[430px]"}
                  fitToResources={activeFilterCount > 0}
                />
              </div>

              {viewMode === "split" && (
                <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-[#FAF8F6] p-4 lg:col-span-4">
                  {selectedMapResource ? (
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold text-white ${
                              selectedMapResource.isSocialService
                                ? "bg-stone-900"
                                : selectedMapResource.temporarilyClosed
                                  ? "bg-red-600"
                                  : "bg-[#8A2003]"
                            }`}
                          >
                            {selectedMapResource.mapNumber}
                          </span>
                          <span className="text-xs font-bold text-stone-500">
                            {selectedMapResource.district}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            selectedMapResource.temporarilyClosed
                              ? "bg-red-100 text-red-800"
                              : selectedMapResource.isOpenNow
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {selectedMapResource.openStatusLabel}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-extrabold text-stone-900">
                          {selectedMapResource.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-stone-600">
                          {selectedMapResource.address}
                          {selectedMapResource.metro ? ` · ${selectedMapResource.metro}` : ""}
                        </p>
                      </div>

                      {selectedMapResource.temporarilyClosed && (
                        <div className="rounded-xl border border-red-300 bg-red-50 p-2.5 text-xs font-bold text-red-900">
                          [CERRADO TEMPORALMENTE]{" "}
                          {selectedMapResource.closureNotice || "Consultar antes de acudir"}
                        </div>
                      )}

                      <div className="max-h-[190px] space-y-2 overflow-y-auto pr-1">
                        {selectedMapResource.services.map((s) => (
                          <div
                            key={s.id}
                            className="rounded-xl border border-stone-200 bg-white p-2.5 text-xs"
                          >
                            <p className="font-bold text-stone-900">{s.subcategory}</p>
                            <p className="mt-0.5 text-stone-600">{s.schedule}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setDetailResource(selectedMapResource)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2 text-xs font-bold text-white hover:bg-stone-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t.viewSheet}
                        </button>
                        <button
                          type="button"
                          onClick={() => openAddDrawer("existing", selectedMapResource)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#8A2003] px-3 py-2 text-xs font-bold text-white hover:bg-[#681702]"
                        >
                          <ClipboardEdit className="h-3.5 w-3.5" />
                          {t.updateCenter}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto py-8 text-center">
                      <MapPin className="mx-auto mb-2.5 h-8 w-8 text-[#8A2003]/50" />
                      <h3 className="text-sm font-extrabold text-stone-800">
                        Haz clic en cualquier pin del mapa
                      </h3>
                      <p className="mt-1 text-xs text-stone-500">
                        Verás los horarios filtrados de ese centro al instante y podrás abrir su
                        ficha completa o enviar una actualización de datos.
                      </p>
                      <button
                        type="button"
                        onClick={() => openAddDrawer("new", null)}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#8A2003]/30 bg-white px-3.5 py-2 text-xs font-bold text-[#8A2003] hover:bg-[#8A2003]/5"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        ¿Falta algún centro? Proponer aquí
                      </button>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-3 text-[11px] text-stone-500">
                    <span>
                      Última publicación:{" "}
                      {data?.meta.lastPublishedAt
                        ? data.meta.lastPublishedAt.slice(0, 16).replace("T", " ")
                        : "—"}
                    </span>
                    <Link href={printHref} className="font-bold text-[#8A2003] hover:underline">
                      Imprimir selección →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Loading State */}
        {loading && !data ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
            Cargando datos validados de Arrels Fundació...
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pinned Social Services Block (Arrels Invariant) */}
            <section className="rounded-2xl border-2 border-[#8A2003]/25 bg-[#8A2003]/[0.03] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HeartHandshake className="h-5 w-5 text-[#8A2003]" />
                  <h2 className="text-base font-extrabold text-[#8A2003]">{t.socialTitle}</h2>
                </div>
                <span className="rounded-full bg-[#8A2003] px-2.5 py-0.5 text-xs font-bold text-white">
                  {data?.socialServices.length ?? 0} fijos
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {data?.socialServices.map((r) => (
                  <article
                    key={r.id}
                    onClick={() => setSelectedMapId(r.id)}
                    className={`cursor-pointer rounded-xl border bg-white p-4 shadow-2xs transition hover:border-[#8A2003]/50 ${
                      selectedMapId === r.id
                        ? "border-[#8A2003] ring-2 ring-[#8A2003]/20"
                        : "border-[#8A2003]/20"
                    }`}
                  >
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">
                        {r.mapNumber}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          r.temporarilyClosed
                            ? "bg-red-100 text-red-800"
                            : r.isOpenNow
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {r.openStatusLabel}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-stone-900">{r.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-stone-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8A2003]" />
                      {r.address} · {r.district}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs text-stone-700">
                      {r.services[0]?.schedule || r.publicNotes}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2 text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailResource(r);
                        }}
                        className="font-bold text-[#8A2003] hover:underline"
                      >
                        {t.viewSheet}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openAddDrawer("existing", r);
                        }}
                        className="font-semibold text-stone-500 hover:text-stone-900"
                      >
                        {t.updateCenter} →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Filtered Direct-Access Resources */}
            {viewMode !== "map" && (
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-stone-900">
                    {t.matchingTitle} ({data?.resources.length ?? 0} de{" "}
                    {Math.max(
                      0,
                      (data?.meta.totalPublishedResources ?? 0) -
                        (data?.socialServices.length ?? 0)
                    )}
                    )
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    Datos verificados por Arrels · Sin contactos privados
                  </span>
                </div>

                {data?.resources.length === 0 ? (
                  <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                    <ShieldAlert className="mx-auto mb-2 h-7 w-7 text-stone-400" />
                    <p className="text-sm font-bold text-stone-800">{t.noMatches}</p>
                    <p className="mt-1 text-xs text-stone-500">{t.noMatchesHint}</p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 rounded-xl bg-[#8A2003] px-4 py-2 text-xs font-bold text-white hover:bg-[#681702]"
                    >
                      {t.reset}
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {data?.resources.map((r) => (
                      <article
                        key={r.id}
                        onClick={() => setSelectedMapId(r.id)}
                        className={`flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition hover:border-stone-300 hover:shadow-xs ${
                          selectedMapId === r.id
                            ? "border-[#8A2003] ring-2 ring-[#8A2003]/20"
                            : "border-stone-200"
                        }`}
                      >
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold text-white ${
                                  r.temporarilyClosed ? "bg-red-600" : "bg-[#8A2003]"
                                }`}
                              >
                                {r.mapNumber}
                              </span>
                              <span className="text-xs font-bold text-stone-500">{r.district}</span>
                            </div>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                r.temporarilyClosed
                                  ? "bg-red-100 text-red-800"
                                  : r.isOpenNow
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-stone-100 text-stone-600"
                              }`}
                            >
                              {r.openStatusLabel}
                            </span>
                          </div>

                          <h3 className="text-sm font-extrabold text-stone-900">{r.name}</h3>
                          <p className="mt-0.5 text-xs text-stone-600">
                            {r.address} {r.metro ? `· ${r.metro}` : ""}
                          </p>

                          {r.temporarilyClosed && (
                            <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-900">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                              <span>
                                Cerrado temporalmente
                                {r.closureNotice ? `: ${r.closureNotice}` : ""}
                              </span>
                            </div>
                          )}

                          {/* Badges */}
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {r.womenAdapted && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-pink-50 px-2 py-0.5 text-[11px] font-semibold text-pink-800">
                                <Users className="h-3 w-3" /> Mujeres
                              </span>
                            )}
                            {r.petsAllowed !== "no" && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                <PawPrint className="h-3 w-3" />
                                {r.petsAllowed === "yes" ? "Perros dentro" : "Perros entrada"}
                              </span>
                            )}
                            {r.services.map((s) => (
                              <span
                                key={s.id}
                                className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                              >
                                {s.subcategory}
                              </span>
                            ))}
                          </div>

                          {/* Service schedules */}
                          <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-2.5">
                            {r.services.slice(0, 2).map((s) => (
                              <p key={s.id} className="line-clamp-2 text-xs text-stone-600">
                                <span className="font-bold text-stone-800">{s.subcategory}:</span>{" "}
                                {s.temporarilyClosed ? (
                                  <span className="font-semibold text-red-700">
                                    [Cerrado temporalmente]
                                  </span>
                                ) : (
                                  s.schedule
                                )}
                              </p>
                            ))}
                            {r.services.length > 2 && (
                              <p className="text-[11px] font-semibold text-stone-400">
                                +{r.services.length - 2} servicios más en ficha
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-xs">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDetailResource(r);
                              }}
                              className="font-bold text-stone-800 hover:text-[#8A2003]"
                            >
                              {t.viewSheet}
                            </button>
                            <a
                              href={r.googleMapsUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 font-medium text-stone-500 hover:text-[#8A2003]"
                            >
                              Maps <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAddDrawer("existing", r);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#8A2003]/8 px-2.5 py-1 font-bold text-[#8A2003] hover:bg-[#8A2003]/15"
                          >
                            <ClipboardEdit className="h-3 w-3" />
                            {t.updateCenter}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* Discreet Technical Inspector Footer (collapsed by default) */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4">
          <button
            type="button"
            onClick={() => setShowTechDrawer((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-bold text-stone-600 hover:text-stone-900"
          >
            <span className="inline-flex items-center gap-2">
              <Code2 className="h-4 w-4 text-stone-400" />
              Vista técnica de sincronización (JSON en vivo para Mapa, Bot WhatsApp y PDF)
            </span>
            {showTechDrawer ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showTechDrawer && (
            <div className="mt-3 rounded-xl bg-stone-950 p-4 text-xs text-emerald-200">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-2 font-mono text-[11px] text-stone-400">
                <span>GET {apiPath}</span>
                <span>
                  {data?.socialServices.length ?? 0} socialServices + {data?.resources.length ?? 0}{" "}
                  resources
                </span>
              </div>
              <pre className="max-h-[380px] overflow-auto">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </section>
      </main>

      {/* Embedded Add / Update Drawer */}
      <SubmitResourceDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        allResources={allCatalog.length > 0 ? allCatalog : data?.allForDisplay || []}
        initialResource={drawerResource}
        initialMode={drawerMode}
      />

      {/* Full Resource Detail Modal */}
      <ResourceDetailModal
        resource={detailResource}
        lang={lang}
        onClose={() => setDetailResource(null)}
        onRequestUpdate={(res) => openAddDrawer("existing", res)}
      />
    </div>
  );
}
