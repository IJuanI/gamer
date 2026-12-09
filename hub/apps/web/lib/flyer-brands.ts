/**
 * Brand tokens for the admin flyer generator.
 * Colors are taken from each brand's source site / tokens:
 * - jam: /jam page palette (components/flyers/jam-flyer.tsx)
 * - globaljam: Global Game Jam globe colours, sampled from public/jam/ggj-logo.png
 * - gamedevs: lib/gamedevs-tokens.ts (approved palette only)
 * - gamer: docs/brand.md + root CLAUDE.md (approved palette only)
 */

export type FlyerBrand = "jam" | "globaljam" | "gamedevs" | "gamer";

export interface FlyerBrandTokens {
  id: FlyerBrand;
  name: string;
  bg: string;
  grid: string;
  accent: string;
  accentAlt: string;
  text: string;
  muted: string;
  /** Colour for the big title. Defaults to text when unset. */
  titleColor?: string;
  /** Font family for the big title. GamER and GameDevs headlines are AZONIX, matching their landing pages. */
  titleFont: "azonix" | "sans";
  logo: string;
  logoAlt: string;
  /** Optional image used in place of the text title (jam uses its wordmark while the title is the default). */
  titleImage?: string;
}

/** Details only the Jam-style artwork uses. Colours are "r,g,b" so they can sit inside rgba(). */
export interface JamArtwork {
  accentRgb: string;
  accentAltRgb: string;
  /** Hero copy colour. */
  body: string;
  /** Fill behind the venue pill. */
  panel: string;
  /** Mark drawn at the top centre of the artwork. */
  mark: string;
  markRotate: number;
}

export const JAM_ARTWORK: Record<"jam" | "globaljam", JamArtwork> = {
  jam: {
    accentRgb: "60,255,158",
    accentAltRgb: "139,108,255",
    body: "#d6dcff",
    panel: "rgba(18,24,45,0.5)",
    mark: "/jam/logo.svg",
    markRotate: -26,
  },
  globaljam: {
    accentRgb: "242,233,58",
    accentAltRgb: "41,168,224",
    body: "#d4ecf8",
    panel: "rgba(6,24,38,0.5)",
    mark: "/jam/ggj-logo.png",
    markRotate: 0,
  },
};

export const FLYER_BRANDS: Record<FlyerBrand, FlyerBrandTokens> = {
  gamer: {
    id: "gamer",
    name: "GamER",
    bg: "#0a0a12",
    grid: "rgba(179,57,196,0.1)",
    accent: "#B339C4",
    accentAlt: "#84C552",
    text: "#ffffff",
    muted: "#c4bccf",
    titleFont: "azonix",
    logo: "/logo.png",
    logoAlt: "GamER",
  },
  gamedevs: {
    id: "gamedevs",
    name: "GameDevs",
    bg: "#000000",
    grid: "rgba(114,179,65,0.06)",
    accent: "#72b341",
    accentAlt: "#619f2f",
    text: "#ffffff",
    muted: "#a8a8a8",
    titleColor: "#72b341",
    titleFont: "azonix",
    logo: "/gamedevs-icon.svg",
    logoAlt: "GameDevs",
  },
  jam: {
    id: "jam",
    name: "Paraná Game Jam",
    bg: "#0b1020",
    grid: "rgba(60,255,158,0.08)",
    accent: "#3cff9e",
    accentAlt: "#8b6cff",
    text: "#ffffff",
    muted: "#b6c2ff",
    titleFont: "sans",
    logo: "/gamejamplus-logo.png",
    logoAlt: "Game Jam Plus",
    titleImage: "/jam/pgj-logo.png",
  },
  globaljam: {
    id: "globaljam",
    name: "Global Game Jam",
    bg: "#061826",
    grid: "rgba(41,168,224,0.08)",
    accent: "#f2e93a",
    accentAlt: "#29a8e0",
    text: "#ffffff",
    muted: "#a9d8f0",
    titleFont: "sans",
    logo: "/jam/ggj-logo.png",
    logoAlt: "Global Game Jam",
  },
};

export const FLYER_BRAND_LIST = Object.values(FLYER_BRANDS);
