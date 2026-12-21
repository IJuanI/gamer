import type { FlyerBrand } from "@/lib/flyer-brands";
import { JAM_FLYER_DATA } from "@/lib/jam-flyer-data";

/** Flyer types. "event" is the standard announcement; teaser and countdown are pre-event; infographic explains details. */
export type FlyerKind = "event" | "teaser" | "countdown" | "infographic" | "schedule";

export const FLYER_KINDS: Record<FlyerKind, { label: string; hint: string }> = {
  event: { label: "Evento", hint: "Anuncio completo con fecha y lugar" },
  teaser: { label: "Save the date", hint: "Fecha destacada, sin lugar ni detalles" },
  countdown: { label: "Cuenta regresiva", hint: "Días, horas y minutos hasta el evento" },
  infographic: { label: "Infografía", hint: "Datos clave: precios, horarios, cupos, participantes" },
  schedule: { label: "Cronograma", hint: "Agenda de actividades, por día, por hora o ambos" },
};

/** Layouts the event flyer can take. Each one is a different composition, not a recolour. */
export type EventLayout = "centrado" | "editorial" | "ticket" | "hoy";

/**
 * Repost variants of the event flyer. Each variant has its own layout and emphasis,
 * so the same event can be shared again without looking copy-pasted.
 */
export const EVENT_VARIANTS = {
  principal: { label: "Principal", prefix: "", layout: "centrado" },
  recordatorio: { label: "Recordatorio", prefix: "Recordatorio · ", layout: "editorial" },
  "ultimos-lugares": { label: "Últimos lugares", prefix: "", layout: "ticket" },
  "dia-d": { label: "Día D", prefix: "¡Es hoy! · ", layout: "hoy" },
} as const satisfies Record<string, { label: string; prefix: string; layout: EventLayout }>;
export type EventVariant = keyof typeof EVENT_VARIANTS;

/** Layouts for the infographic flyer. */
export const INFOGRAPHIC_VARIANTS = {
  tarjetas: { label: "Tarjetas", hint: "Un bloque por dato, en grilla" },
  cronograma: { label: "Cronograma", hint: "Lista vertical en orden, para horarios y etapas" },
  cupos: { label: "Cupos", hint: "Barras de ocupación cuando el dato es “usados/total”" },
} as const;
export type InfographicVariant = keyof typeof INFOGRAPHIC_VARIANTS;

/** Where the event takes place. "mirador" is the MiradorTEC logo; "logo" is an uploaded image. */
export type VenueMode = "mirador" | "text" | "logo" | "none";

export interface VenueData {
  mode: VenueMode;
  text: string;
  logoSrc: string;
}

/** Content blocks that can be hidden from the flyer. Keys match the Contenido controls. */
export type FlyerFieldKey = "eyebrow" | "title" | "subtitle" | "date" | "venue" | "city" | "countdown" | "items" | "schedule" | "eventLogo" | "sponsors";

/** Sponsor or organiser logo for the footer. src is a path or a data URL. */
export interface SponsorLogo {
  name: string;
  src: string;
}

/** Layer tag set on the backdrop, so the design-elements export can tell decoration from content. */
export const BG_LAYER = "bg-elements";

/** Max sponsor logos drawn in the footer. */
export const MAX_SPONSORS = 6;

/** true = removed from the flyer. */
export type FlyerHidden = Partial<Record<FlyerFieldKey, boolean>>;

export interface FlyerData {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** Empty means not announced yet; layouts then show "Próximamente". */
  dateText: string;
  venue: VenueData;
  city: string;
  /** Target instant for countdown flyers, ISO 8601 with offset. */
  countdownTo: string;
  /** One data point per line, written as "Etiqueta | Valor". */
  itemsText: string;
  /** One activity per line: "Día | Hora | Actividad". Day and time are optional. */
  scheduleText: string;
  background: FlyerBackground;
  /** Event logo drawn in the upper right corner. Empty means none. */
  eventLogo: string;
  /** Sponsor or organiser logos drawn in the footer. */
  sponsors: SponsorLogo[];
}

export interface InfoItem {
  label: string;
  value: string;
}

/** Shown in every date slot while no date is set. */
export const DATE_FALLBACK = "Próximamente";

export function variantEyebrow(data: FlyerData, variant: EventVariant): string {
  // Edition names (Game Jam Plus / Global Game Jam) only pick the event logo, so they never lead the heading.
  const base = isJamEditionEyebrow(data.eyebrow) ? "" : data.eyebrow;
  const prefix = base ? EVENT_VARIANTS[variant].prefix : EVENT_VARIANTS[variant].prefix.replace(/ · $/, "");
  return `${prefix}${base}`;
}

export function isFieldHidden(hidden: FlyerHidden, key: FlyerFieldKey): boolean {
  return hidden[key] === true;
}

/** The venue line is drawn only when it has something to show. */
export function venueShown(venue: VenueData): boolean {
  if (venue.mode === "none") return false;
  if (venue.mode === "text") return venue.text.trim() !== "";
  if (venue.mode === "logo") return venue.logoSrc !== "";
  return true;
}

/** Text used for a text venue. MiradorTEC is always its own name; the logo is drawn by the layout. */
export function venueText(venue: VenueData): string {
  if (venue.mode === "mirador") return "MiradorTEC";
  return venue.text.trim();
}

export interface ScheduleEntry {
  day: string;
  time: string;
  title: string;
}

const TIME_LIKE = /^\d{1,2}([:.h]\d{2})?\s*(hs?|hrs?|am|pm)?(\s*[-–a]\s*\d{1,2}([:.h]\d{2})?\s*(hs?|hrs?|am|pm)?)?$/i;

/**
 * Parses schedule lines. "Día | Hora | Actividad" has three parts, and day or time can be left empty.
 * With two parts, the first is the time if it looks like one ("18:00", "9 hs", "10 a 12"), otherwise the day.
 * A line with one part is just an activity.
 */
export function parseSchedule(text: string): ScheduleEntry[] {
  const entries: ScheduleEntry[] = [];
  for (const raw of text.split("\n")) {
    const parts = raw.split("|").map((p) => p.trim());
    if (parts.every((p) => !p)) continue;
    let day = "";
    let time = "";
    let title = "";
    if (parts.length >= 3) {
      [day, time] = parts;
      title = parts.slice(2).join(" | ");
    } else if (parts.length === 2) {
      if (TIME_LIKE.test(parts[0])) time = parts[0];
      else day = parts[0];
      title = parts[1];
    } else {
      title = parts[0];
    }
    entries.push({ day, time, title });
  }
  return entries;
}

/** Parses "Etiqueta | Valor" lines. Lines without a label are skipped. */
export function parseItems(text: string): InfoItem[] {
  return text
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter(([label]) => label)
    .map(([label, value = ""]) => ({ label, value }));
}

export interface CountdownParts {
  finished: boolean;
  days: number;
  hours: number;
  minutes: number;
}

/** Splits the time left until `target` into days / hours / minutes. Never negative. */
export function countdownParts(target: string, now: Date): CountdownParts {
  const diff = new Date(target).getTime() - now.getTime();
  if (Number.isNaN(diff)) return { finished: false, days: 0, hours: 0, minutes: 0 };
  if (diff <= 0) return { finished: true, days: 0, hours: 0, minutes: 0 };
  const totalMin = Math.floor(diff / 60000);
  return {
    finished: false,
    days: Math.floor(totalMin / 1440),
    hours: Math.floor((totalMin % 1440) / 60),
    minutes: totalMin % 60,
  };
}

const EMPTY_VENUE: VenueData = { mode: "text", text: "", logoSrc: "" };

/**
 * Background patterns. "clasico" is each brand's own landing motif; the others are shared
 * patterns painted in the brand's accent colours.
 */
export const BACKGROUNDS = {
  clasico: { label: "Clásico", hint: "El fondo original de cada marca" },
  grilla: { label: "Grilla", hint: "Solo la retícula de la landing, pulsando" },
  resplandor: { label: "Resplandor", hint: "Dos brillos de marca que respiran desde arriba y abajo" },
  anillos: { label: "Anillos", hint: "Aros concéntricos de la landing de Jam" },
  puntos: { label: "Puntos", hint: "Campo de puntos doble, como el de GamER" },
  escaneo: { label: "Escaneo", hint: "Retícula con un barrido de luz que baja" },
  tablero: { label: "Tablero retro", hint: "Damero de 8 bits" },
  ondas: { label: "Ondas de radar", hint: "Anillos saliendo desde abajo" },
  burbujas: { label: "Burbujas", hint: "Manchas de color flotando" },
  cinta: { label: "Cinta de obra", hint: "Franjas diagonales, tipo precaución" },
} as const;
export type FlyerBackground = keyof typeof BACKGROUNDS;

/** Default copy per brand. Event data is placeholder until edited in the admin. */
export const FLYER_DEFAULTS: Record<FlyerBrand, FlyerData> = {
  jam: {
    eyebrow: JAM_FLYER_DATA.eyebrow,
    title: "Paraná Game Jam",
    subtitle: JAM_FLYER_DATA.heroText,
    dateText: JAM_FLYER_DATA.dateRange,
    venue: { mode: "mirador", text: "", logoSrc: "" },
    city: JAM_FLYER_DATA.city,
    countdownTo: "2026-10-16T09:00:00-03:00",
    itemsText: "Precio | A definir\nHorario | A definir\nCupos | 0/0\nParticipantes | 0",
    scheduleText: "Viernes | 18:00 | Acreditación y bienvenida\nViernes | 19:00 | Apertura y tema de la jam\nSábado | 10:00 | Mentorías\nSábado | 20:00 | Cena\nDomingo | 16:00 | Entrega de juegos\nDomingo | 18:00 | Premiación",
    background: "clasico",
    eventLogo: "/gamejamplus-logo.png",
    sponsors: [
      { name: "GameDevs", src: "/gamedevs-icon.svg" },
      { name: "Ghost Creative Studio", src: "/ghost-creative-studio-logo.png" },
    ],
  },
  gamedevs: {
    eyebrow: "Comunidad de desarrollo",
    title: "GameDevs",
    subtitle: "Creá, colaborá y publicá tu juego.",
    dateText: "",
    venue: EMPTY_VENUE,
    city: "Entre Ríos",
    countdownTo: "2026-11-30T19:00:00-03:00",
    itemsText: "Precio | A definir\nHorario | A definir\nCupos | 0/0\nParticipantes | 0",
    scheduleText: "Viernes | 18:00 | Acreditación y bienvenida\nViernes | 19:00 | Apertura y tema de la jam\nSábado | 10:00 | Mentorías\nSábado | 20:00 | Cena\nDomingo | 16:00 | Entrega de juegos\nDomingo | 18:00 | Premiación",
    background: "clasico",
    eventLogo: "",
    sponsors: [],
  },
  gamer: {
    eyebrow: "Próximo evento",
    title: "Torneo GamER",
    subtitle: "Competí con la comunidad gamer de Entre Ríos.",
    dateText: "",
    venue: EMPTY_VENUE,
    city: "Entre Ríos",
    countdownTo: "2026-11-30T19:00:00-03:00",
    itemsText: "Precio | A definir\nHorario | A definir\nCupos | 0/0\nParticipantes | 0",
    scheduleText: "Viernes | 18:00 | Acreditación y bienvenida\nViernes | 19:00 | Apertura y tema de la jam\nSábado | 10:00 | Mentorías\nSábado | 20:00 | Cena\nDomingo | 16:00 | Entrega de juegos\nDomingo | 18:00 | Premiación",
    background: "clasico",
    eventLogo: "",
    sponsors: [],
  },
};

/** The two events run under the Paraná Game Jam brand. They share its wordmark, palette and type; only the event logo and eyebrow change. */
export const JAM_EDITIONS = {
  gamejamplus: {
    label: "Game Jam Plus",
    eyebrow: JAM_FLYER_DATA.eyebrow,
    eventLogo: "/gamejamplus-logo.png",
    data: {
      dateText: JAM_FLYER_DATA.dateRange,
      sponsors: [
        { name: "GameDevs", src: "/gamedevs-icon.svg" },
        { name: "Ghost Creative Studio", src: "/ghost-creative-studio-logo.png" },
      ] as SponsorLogo[],
      countdownTo: "2026-10-16T17:00:00-03:00",
      itemsText: "Precio | A definir\nHorario | A definir\nCupos | 0/0\nParticipantes | 0",
      scheduleText:
        "Viernes | 18:00 | Acreditación y bienvenida\nViernes | 19:00 | Apertura y tema de la jam\nSábado | 10:00 | Mentorías\nSábado | 20:00 | Cena\nDomingo | 16:00 | Entrega de juegos\nDomingo | 18:00 | Premiación",
    },
  },
  globaljam: {
    label: "Global Game Jam",
    eyebrow: "Global Game Jam",
    eventLogo: "/jam/ggj-logo.png",
    // Real 2027 data. Applied to the flyer when this edition is picked.
    data: {
      dateText: "29 AL 31 DE ENERO",
      // UNER's logo is a blank placeholder: the space is reserved and the real logo gets placed over it.
      sponsors: [
        { name: "GameDevs", src: "/gamedevs-icon.svg" },
        { name: "UNER", src: "/jam/uner-placeholder.png" },
      ] as SponsorLogo[],
      countdownTo: "2027-01-29T17:00:00-03:00",
      itemsText: "Precio | Gratis\nModalidad | Mixto\nSede | MiradorTEC\nDuración | 3 días",
      scheduleText:
        "Viernes | 17:00 | Apertura y keynote\nViernes | 17:30 | Brainstorming\nViernes | 18:30 | Presentación de equipos\nSábado | Jornada de desarrollo, todo el día\nDomingo | 17:00 | Entrega de proyectos\nDomingo | 19:00 | Presentaciones y cierre",
    },
  },
} as const;
export type JamEdition = keyof typeof JAM_EDITIONS;

/** The edition names are only data labels (they pick the event logo). They are never drawn as a heading. */
export function isJamEditionEyebrow(text: string): boolean {
  const t = text.trim();
  return Object.values(JAM_EDITIONS).some((e) => e.eyebrow === t);
}

/** Which edition a flyer's data currently reflects. Anything but the Global Game Jam logo counts as Game Jam Plus. */
export function jamEditionOf(data: Pick<FlyerData, "eventLogo">): JamEdition {
  return data.eventLogo === JAM_EDITIONS.globaljam.eventLogo ? "globaljam" : "gamejamplus";
}
