export type Lang = "es" | "ca" | "en";

export type ServiceCategory =
  | "social_services"
  | "rest"
  | "food"
  | "hygiene"
  | "luggage"
  | "aggression"
  | "gender_violence"
  | "post_prison"
  | "healthcare";

export type PetsPolicy = "yes" | "entrance" | "no";

export type ResourceStatus = "published" | "draft" | "pending_review" | "archived";

export type IntakeChannel =
  | "whatsapp"
  | "instagram"
  | "email"
  | "phone"
  | "partner_form"
  | "excel_import";

export type ImportanceLevel = "critical" | "high" | "medium" | "low";
export type ReliabilityLevel = "high" | "medium" | "low" | "unverified";
export type DirectAccessVerdict = "direct" | "conditional" | "referral_only_warning" | "unknown";
export type TriageStatus = "new" | "needs_call" | "draft" | "approved_published" | "rejected";

export interface ScheduleSlot {
  /** 0 = Sunday, 1 = Monday ... 6 = Saturday */
  days: number[];
  /** Minutes from 00:00 (e.g., 540 = 09:00) */
  startMinutes: number;
  /** Minutes from 00:00 (e.g., 1080 = 18:00, 1440 = 24:00) */
  endMinutes: number;
}

export interface ResourceService {
  id: string;
  resourceId: string;
  category: ServiceCategory;
  subcategory: string;
  schedule: string;
  requiresAppointment: boolean;
  appointmentNotes: string;
  womenSpecific: boolean;
  womenSchedule: string;
  petsPolicy: PetsPolicy;
  directAccess: boolean;
  notes: string;
  active: boolean;
  temporarilyClosed?: boolean;
  closureNotice?: string;
}

export interface PublicResourceService extends ResourceService {
  isOpenNow: boolean | null;
  openStatusLabel: string;
}

export interface ResourceRecord {
  id: string;
  mapNumber: number;
  name: string;
  address: string;
  district: string;
  metro: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  phone: string;
  website: string;
  isSocialService: boolean;
  active: boolean;
  status: ResourceStatus;
  womenAdapted: boolean;
  petsAllowed: PetsPolicy;
  drugUseSpecific: boolean;
  directAccess: boolean;
  publicNotes: string;
  summerExceptions: string;
  temporarilyClosed?: boolean;
  closureNotice?: string;
  // Internal-only fields (STRICTLY stripped from all public APIs)
  internalContactName?: string;
  internalContactEmail?: string;
  internalContactPhone?: string;
  internalCaller?: string;
  internalNotes?: string;
  sourceChannel?: IntakeChannel;
  lastReviewedAt: string;
  updatedAt: string;
  createdAt: string;
  services: ResourceService[];
}

export interface PublicResource {
  id: string;
  mapNumber: number;
  name: string;
  address: string;
  district: string;
  metro: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  phone: string;
  website: string;
  isSocialService: boolean;
  womenAdapted: boolean;
  petsAllowed: PetsPolicy;
  drugUseSpecific: boolean;
  directAccess: boolean;
  publicNotes: string;
  summerExceptions: string;
  temporarilyClosed?: boolean;
  closureNotice?: string;
  lastReviewedAt: string;
  updatedAt: string;
  isOpenNow: boolean | null;
  openStatusLabel: string;
  services: PublicResourceService[];
}

export interface TriageFlag {
  code:
    | "REFERRAL_ONLY_RISK"
    | "UNVERIFIED_SOCIAL_SOURCE"
    | "URGENT_CLOSURE"
    | "SCHEDULE_ANOMALY"
    | "SCHEDULE_CHANGE"
    | "COORDINATE_ANOMALY"
    | "MISSING_HOURS"
    | "MISSING_ADDRESS"
    | "MISSING_DISTRICT"
    | "MISSING_CATEGORY"
    | "POTENTIAL_DUPLICATE"
    | "WOMEN_ACCESS_UPDATE"
    | "PETS_POLICY_UPDATE"
    | "SUMMER_EXCEPTION"
    | "COMPLETE_NEW_CENTRE"
    | "COORDS_FROM_ADDRESS"
    | "COORDS_VERIFIED"
    | "COORDS_MISMATCH";
  severity: "danger" | "warning" | "info";
  label: string;
  detail: string;
}

export interface FieldDiff {
  field: string;
  label: string;
  before: string;
  after: string;
}

export interface ProposedUpdate {
  name?: string;
  address?: string;
  district?: string;
  metro?: string;
  lat?: number;
  lng?: number;
  phone?: string;
  website?: string;
  womenAdapted?: boolean;
  petsAllowed?: PetsPolicy;
  drugUseSpecific?: boolean;
  directAccess?: boolean;
  publicNotes?: string;
  summerExceptions?: string;
  targetServiceId?: string;
  category?: ServiceCategory;
  subcategory?: string;
  schedule?: string;
  requiresAppointment?: boolean;
  appointmentNotes?: string;
  internalContactName?: string;
  internalContactEmail?: string;
  internalContactPhone?: string;
  internalNotes?: string;
  isConfirmationOnly?: boolean;
  temporaryClosure?: boolean;
}

export interface IntakeItem {
  id: string;
  channel: IntakeChannel;
  senderName: string;
  senderHandle: string;
  rawContent: string;
  matchedResourceId: string | null;
  matchedResourceName?: string | null;
  /** Published resource updatedAt when this intake/diff was last computed (optimistic lock) */
  baseResourceUpdatedAt?: string | null;
  /** Snapshot of field values at the time diffs were computed */
  baseSnapshot?: Record<string, string>;
  proposedData: ProposedUpdate;
  diffs?: FieldDiff[];
  importance: ImportanceLevel;
  reliabilityScore: number;
  reliabilityLevel: ReliabilityLevel;
  directAccessStatus: DirectAccessVerdict;
  completenessScore: number;
  flags: TriageFlag[];
  aiSummary: string;
  triageStatus: TriageStatus;
  reviewerNotes: string;
  reviewedBy: string;
  reviewedAt: string | null;
  createdAt: string;
}

export interface VersionEntry {
  id: string;
  resourceId: string;
  resourceName?: string;
  action: string;
  changedBy: string;
  summary: string;
  createdAt: string;
}

export interface ExcelAuditIssue {
  rowNumber: number;
  entityName: string;
  issueType:
    | "TEST_ROW"
    | "COORDINATE_OUT_OF_BOUNDS"
    | "MISSING_COORDINATES"
    | "REFERRAL_ONLY"
    | "DUPLICATE_NAME"
    | "SCHEDULE_ANOMALY"
    | "INACTIVE_ENTITY";
  severity: "danger" | "warning" | "info";
  detail: string;
}

export interface ExcelAuditReport {
  fileName: string;
  auditedAt: string;
  totalRows: number;
  uniqueEntities: number;
  cleanReadyCount: number;
  stats: {
    testRows: number;
    coordinateAnomalies: number;
    missingCoordinates: number;
    referralOnlyRows: number;
    duplicateClusters: number;
    scheduleAnomalies: number;
    inactiveEntities: number;
  };
  duplicateGroups: { canonical: string; variants: string[]; rowCount: number }[];
  sampleIssues: ExcelAuditIssue[];
}

export interface StoreData {
  schemaVersion: string;
  lastPublishedAt: string;
  trustedDomains: string[];
  trustedSenderKeywords: string[];
  resources: ResourceRecord[];
  intakeQueue: IntakeItem[];
  versions: VersionEntry[];
}

export interface ResourceFilterParams {
  categories?: ServiceCategory[];
  districts?: string[];
  women?: boolean;
  pets?: "any_allowed" | "yes" | "entrance";
  openNow?: boolean;
  drugUseSpecific?: boolean;
  ids?: string[];
  q?: string;
  lang?: Lang;
  /** When false (default), r.services is filtered to services matching the active filters */
  includeAllServices?: boolean;
}

export interface GeneralNotice {
  id:
    | "general_access"
    | "municipal_canteens"
    | "empadronamiento"
    | "gender_violence_hotlines"
    | "healthcare_no_card"
    | "aggression_protocol";
  relatedCategories: ServiceCategory[];
  urgentPhones?: string[];
  title: Record<Lang, string>;
  body: Record<Lang, string>;
}

export interface PublicResourcesResponse {
  meta: {
    schemaVersion: string;
    generatedAt: string;
    lastPublishedAt: string;
    lang: Lang;
    totalPublishedResources: number;
    matchedCount: number;
    socialServicesAlwaysIncluded: true;
    servicesFilteredByQuery: boolean;
    appliedFilters: {
      categories: ServiceCategory[];
      districts: string[];
      women: boolean;
      pets: string | null;
      openNow: boolean;
      drugUseSpecific: boolean | null;
      ids: string[];
      q: string;
    };
  };
  /** Official Arrels Street Guide general notices (hotlines, 3-day rule, 112, municipal shelters) */
  generalNotices: GeneralNotice[];
  /** Always populated regardless of filters (Arrels mandatory invariant) */
  socialServices: PublicResource[];
  /** Filtered non-social-service resources (with services narrowed to matching criteria) */
  resources: PublicResource[];
  /** Combined deduplicated list (socialServices + resources) ready for map/PDF rendering */
  allForDisplay: PublicResource[];
}

export const ARRELS_GENERAL_NOTICES: GeneralNotice[] = [
  {
    id: "general_access",
    relatedCategories: ["social_services", "rest"],
    title: {
      es: "Ten en cuenta (acceso directo y albergues municipales)",
      ca: "Tingues en compte (accés directe i albergs municipals)",
      en: "Keep in mind (direct access & municipal shelters)",
    },
    body: {
      es: "Todos los recursos de esta guía son de acceso directo (sin derivación), aunque a veces hay que hablar con una persona responsable, pedir cita previa o puede haber lista de espera. En Barcelona hay 3 albergues municipales: para acceder a plazas nocturnas necesitas que Servicios Sociales (SOASS/SIS) haga la derivación.",
      ca: "Tots els recursos d'aquesta guia són d'accés directe (sense derivació), tot i que de vegades cal parlar amb una persona responsable, demanar cita prèvia o hi pot haver llista d'espera. A Barcelona hi ha 3 albergs municipals: per accedir-hi cal tramitar la derivació amb Serveis Socials (SOASS/SIS).",
      en: "All resources in this guide are direct-access (no referral needed), though some require speaking to staff, booking an appointment, or joining a waitlist. Barcelona has 3 municipal overnight shelters: accessing them requires a Social Services (SOASS/SIS) referral.",
    },
  },
  {
    id: "municipal_canteens",
    relatedCategories: ["food"],
    title: {
      es: "Comedores municipales (límite de 3 días al año sin derivación)",
      ca: "Menjadors municipals (límit de 3 dies a l'any sense derivació)",
      en: "Municipal canteens (3 days/year direct-access limit)",
    },
    body: {
      es: "En los comedores municipales (Paralelo, Navas y La Terrasseta) puedes ir por tu cuenta un máximo de 3 días al año. Si necesitas ir más días, pide a tu trabajador/a social que tramite una derivación.",
      ca: "Als menjadors municipals (Paral·lel, Navas i La Terrasseta) pots anar-hi pel teu compte un màxim de 3 dies a l'any. Si necessites anar-hi més dies, demana al teu treballador/a social que faci una derivació.",
      en: "At municipal canteens (Paralelo, Navas, La Terrasseta) you can walk in on your own up to 3 days per year. If you need more days, ask your social worker for a referral.",
    },
  },
  {
    id: "empadronamiento",
    relatedCategories: ["social_services"],
    title: {
      es: "Empadronamiento sin domicilio fijo",
      ca: "Empadronament sense domicili fix",
      en: "City registration (empadronamiento) without a fixed address",
    },
    body: {
      es: "Si vives en la calle en Barcelona puedes empadronarte sin domicilio fijo. Pregunta a tu trabajador/a social, en el SOASS, en el SAIER o en una Oficina de Atención al Ciudadano (OAC).",
      ca: "Si vius al carrer a Barcelona pots empadronar-te sense domicili fix. Pregunta al teu treballador/a social, al SOASS, al SAIER o a una Oficina d'Atenció Ciutadana (OAC).",
      en: "If you live on the street in Barcelona you can register on the city padrón without a fixed address. Ask your social worker, SOASS, SAIER, or any Citizen Service Office (OAC).",
    },
  },
  {
    id: "gender_violence_hotlines",
    relatedCategories: ["gender_violence"],
    urgentPhones: ["900 900 120", "016"],
    title: {
      es: "Violencia de género — Teléfonos 24h gratuitos y confidenciales",
      ca: "Violència de gènere — Telèfons 24h gratuïts i confidencials",
      en: "Gender-based violence — Free confidential 24/7 hotlines",
    },
    body: {
      es: "Puedes llamar gratis y de forma confidencial al 900 900 120 (Catalunya) o al 016. Ve lo antes posible a un centro médico (Urgencias del Hospital Clínic es el centro de referencia 24h para agresiones sexuales). No te duches ni te cambies de ropa para conservar las pruebas.",
      ca: "Pots trucar gratuïtament i de forma confidencial al 900 900 120 o al 016. Ves com més aviat millor a un centre mèdic (Urgències de l'Hospital Clínic és el centre de referència 24h). No et dutxis ni et canviïs de roba per conservar les proves.",
      en: "Call 900 900 120 (Catalonia) or 016 free and confidentially 24/7. Go to a medical centre as soon as possible (Hospital Clínic ER is the 24/7 reference centre for sexual assault). Do not shower or change clothes so evidence is preserved.",
    },
  },
  {
    id: "healthcare_no_card",
    relatedCategories: ["healthcare"],
    urgentPhones: ["112"],
    title: {
      es: "Ir al médico sin tarjeta sanitaria",
      ca: "Anar al metge sense targeta sanitària",
      en: "Medical care without a health card",
    },
    body: {
      es: "Si te encuentras mal y no tienes tarjeta sanitaria, puedes ir igualmente a urgencias o llamar al 112. Tramitar la tarjeta sanitaria es gratis: pregunta en cualquier centro de salud (CAP).",
      ca: "Si et trobes malament i no tens targeta sanitària, pots anar igualment a urgències o trucar al 112. Tramitar la targeta sanitària és gratuït: pregunta a qualsevol centre de salut (CAP).",
      en: "If you feel unwell and do not have a health card, you can still go to emergency care or call 112. Getting a public health card is free: ask at any local health centre (CAP).",
    },
  },
  {
    id: "aggression_protocol",
    relatedCategories: ["aggression"],
    urgentPhones: ["635 439 400"],
    title: {
      es: "Si alguien te agrede en la calle",
      ca: "Si algú t'agredeix al carrer",
      en: "If someone assaults you on the street",
    },
    body: {
      es: "Ve a urgencias médicas y pide el informe como prueba haciendo constar que has sufrido una agresión. Para denunciar o pedir orientación jurídica antes de ir a la policía, puedes escribir por WhatsApp al equipo de abogadas de Arrels (635 439 400).",
      ca: "Ves a urgències mèdiques i demana l'informe com a prova fent constar l'agressió. Per denunciar o rebre orientació jurídica abans d'anar a la policia, pots escriure per WhatsApp a l'equip d'advocades d'Arrels (635 439 400).",
      en: "Go to medical emergency care and ask for a written report documenting the assault. For legal guidance before reporting to police, message Arrels' legal team on WhatsApp (635 439 400).",
    },
  },
];

export const BARCELONA_DISTRICTS = [
  "Ciutat Vella",
  "Eixample",
  "Sants-Montjuïc",
  "Les Corts",
  "Sarrià-Sant Gervasi",
  "Gràcia",
  "Horta-Guinardó",
  "Nou Barris",
  "Sant Andreu",
  "Sant Martí",
] as const;

export const BARCELONA_BBOX = {
  minLat: 41.31,
  maxLat: 41.48,
  minLng: 2.05,
  maxLng: 2.24,
} as const;

export const DISTRICT_CENTERS: Record<string, [number, number]> = {
  "Ciutat Vella": [41.3809, 2.1734],
  Eixample: [41.3917, 2.1649],
  "Sants-Montjuïc": [41.3638, 2.1503],
  "Les Corts": [41.3855, 2.1299],
  "Sarrià-Sant Gervasi": [41.4013, 2.1338],
  Gràcia: [41.4067, 2.1564],
  "Horta-Guinardó": [41.4255, 2.1628],
  "Nou Barris": [41.4416, 2.1773],
  "Sant Andreu": [41.4352, 2.1901],
  "Sant Martí": [41.4074, 2.2038],
};

export interface CategoryMeta {
  id: ServiceCategory;
  labels: Record<Lang, string>;
  shortLabels: Record<Lang, string>;
  color: string;
  alwaysVisible?: boolean;
}

export const SERVICE_CATEGORIES: CategoryMeta[] = [
  {
    id: "social_services",
    labels: {
      es: "Servicios Sociales",
      ca: "Serveis Socials",
      en: "Social Services",
    },
    shortLabels: { es: "Serv. Sociales", ca: "Serv. Socials", en: "Social Services" },
    color: "#8A2003",
    alwaysVisible: true,
  },
  {
    id: "rest",
    labels: {
      es: "Descansar durante el día",
      ca: "Descansar durant el dia",
      en: "Daytime Rest",
    },
    shortLabels: { es: "Descansar", ca: "Descansar", en: "Rest" },
    color: "#5B3A29",
  },
  {
    id: "food",
    labels: {
      es: "Alimentarte",
      ca: "Alimentar-te",
      en: "Food & Meals",
    },
    shortLabels: { es: "Alimentación", ca: "Alimentació", en: "Food" },
    color: "#B45309",
  },
  {
    id: "hygiene",
    labels: {
      es: "Higiene personal",
      ca: "Higiene personal",
      en: "Showers & Hygiene",
    },
    shortLabels: { es: "Higiene / Duchas", ca: "Higiene / Dutxes", en: "Hygiene" },
    color: "#0F766E",
  },
  {
    id: "luggage",
    labels: {
      es: "Protege tus cosas",
      ca: "Protegeix les teves coses",
      en: "Luggage & Docs",
    },
    shortLabels: { es: "Consigna", ca: "Consigna", en: "Storage" },
    color: "#4338CA",
  },
  {
    id: "gender_violence",
    labels: {
      es: "Violencia de género",
      ca: "Violència de gènere",
      en: "Gender Violence",
    },
    shortLabels: { es: "Violencia género", ca: "Violència gènere", en: "Women Safety" },
    color: "#9D174D",
  },
  {
    id: "aggression",
    labels: {
      es: "Si alguien te agrede",
      ca: "Si algú t'agredeix",
      en: "Aggression / Legal",
    },
    shortLabels: { es: "Agresiones", ca: "Agressions", en: "Legal Help" },
    color: "#991B1B",
  },
  {
    id: "healthcare",
    labels: {
      es: "Ir al médico",
      ca: "Anar al metge",
      en: "Healthcare",
    },
    shortLabels: { es: "Salud", ca: "Salut", en: "Health" },
    color: "#1D4ED8",
  },
  {
    id: "post_prison",
    labels: {
      es: "Si sales de la cárcel",
      ca: "Si surts de la presó",
      en: "Post-Prison Support",
    },
    shortLabels: { es: "Post-prisión", ca: "Post-presó", en: "Reentry" },
    color: "#4B5563",
  },
];

export const CHANNEL_META: Record<
  IntakeChannel,
  { label: string; trustBaseline: number; badgeClass: string }
> = {
  partner_form: {
    label: "Partner Form",
    trustBaseline: 85,
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  phone: {
    label: "Phone Call",
    trustBaseline: 88,
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
  },
  email: {
    label: "Email",
    trustBaseline: 76,
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
  },
  whatsapp: {
    label: "WhatsApp",
    trustBaseline: 64,
    badgeClass: "bg-green-100 text-green-900 border-green-300",
  },
  instagram: {
    label: "Instagram",
    trustBaseline: 42,
    badgeClass: "bg-pink-100 text-pink-900 border-pink-300",
  },
  excel_import: {
    label: "Excel Audit",
    trustBaseline: 70,
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
};

export function isValidBarcelonaCoord(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= BARCELONA_BBOX.minLat &&
    lat <= BARCELONA_BBOX.maxLat &&
    lng >= BARCELONA_BBOX.minLng &&
    lng <= BARCELONA_BBOX.maxLng
  );
}

export function inferDistrictFromCoords(lat: number, lng: number): string {
  let best = "Ciutat Vella";
  let minDist = Infinity;
  for (const [name, [dLat, dLng]] of Object.entries(DISTRICT_CENTERS)) {
    const dist = Math.hypot(lat - dLat, lng - dLng);
    if (dist < minDist) {
      minDist = dist;
      best = name;
    }
  }
  return best;
}
