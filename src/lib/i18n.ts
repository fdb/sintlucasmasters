import type { ContextKey, Project } from "../types";
import type { ProgrammeCode } from "../sites";

export const PUBLIC_LOCALES = ["nl", "en"] as const;
export type PublicLocale = (typeof PUBLIC_LOCALES)[number];

export const DEFAULT_PUBLIC_LOCALE: PublicLocale = "nl";
export const PUBLIC_LOCALE_COOKIE = "slam_locale";

export function isPublicLocale(value: string | undefined | null): value is PublicLocale {
  return value === "nl" || value === "en";
}

export function toHtmlLang(locale: PublicLocale): "nl-BE" | "en-BE" {
  return locale === "nl" ? "nl-BE" : "en-BE";
}

const CONTEXT_LABELS = {
  en: {
    autonomous: { short: "Autonomous", full: "Autonomous Context" },
    applied: { short: "Applied", full: "Applied Context" },
    digital: { short: "Digital", full: "Digital Context" },
    sociopolitical: { short: "Socio-Political", full: "Socio-Political Context" },
    jewelry: { short: "Jewellery", full: "Jewellery Context" },
  },
  nl: {
    autonomous: { short: "Autonoom", full: "Autonome context" },
    applied: { short: "Toegepast", full: "Toegepaste context" },
    digital: { short: "Digitaal", full: "Digitale context" },
    sociopolitical: { short: "Socio-politiek", full: "Socio-politieke context" },
    jewelry: { short: "Sieraad", full: "Sieraadcontext" },
  },
} satisfies Record<PublicLocale, Record<ContextKey, { short: string; full: string }>>;

export function getContextShortLabel(context: ContextKey, locale: PublicLocale): string {
  return CONTEXT_LABELS[locale][context].short;
}

export function getContextFullLabel(context: ContextKey, locale: PublicLocale): string {
  return CONTEXT_LABELS[locale][context].full;
}

const PROGRAMME_LABELS = {
  en: {
    MA_BK: "Master",
    PREMA_BK: "Premaster",
    BA_FO: "Professional Bachelor Photography",
    BA_BK: "Professional Bachelor Visual Arts",
  },
  nl: {
    MA_BK: "Master",
    PREMA_BK: "Premaster",
    BA_FO: "Professionele bachelor fotografie",
    BA_BK: "Professionele bachelor beeldende kunsten",
  },
} satisfies Record<PublicLocale, Record<ProgrammeCode, string>>;

export function getProgrammeLabel(programme: ProgrammeCode, locale: PublicLocale): string {
  return PROGRAMME_LABELS[locale][programme];
}

// The label shown under a project title (and in OG descriptions). Identical
// across all three sites — only headers, navigation, and footers differ
// between domains; content stays consistent.
//
// - BA_FO / BA_BK: programme label only. The schema's `context` column has
//   no real taxonomy for these programmes, so we ignore it.
// - MA_BK / PREMA_BK: programme label + context full label
//   ("Master Jewellery Context"). Falls back to programme alone if context
//   is missing, or to context alone if programme is missing.
export function getProjectMetaLabel(
  programme: ProgrammeCode | null,
  context: ContextKey | null,
  locale: PublicLocale
): string {
  if (programme === "BA_FO" || programme === "BA_BK") {
    return getProgrammeLabel(programme, locale);
  }
  const contextLabel = context ? getContextFullLabel(context, locale) : "";
  if (!programme) return contextLabel;
  const programmeLabel = getProgrammeLabel(programme, locale);
  return contextLabel ? `${programmeLabel} ${contextLabel}` : programmeLabel;
}

const CONTEXT_ALIASES: Record<string, ContextKey> = {
  autonomous: "autonomous",
  "autonomous context": "autonomous",
  applied: "applied",
  "applied context": "applied",
  digital: "digital",
  "digital context": "digital",
  sociopolitical: "sociopolitical",
  "sociopolitical context": "sociopolitical",
  "socio-political": "sociopolitical",
  "socio-political context": "sociopolitical",
  jewellery: "jewelry",
  "jewellery context": "jewelry",
  jewelry: "jewelry",
  "jewelry context": "jewelry",
  sieraad: "jewelry",
  "sieraad context": "jewelry",
  juwelen: "jewelry",
  "juwelen context": "jewelry",
};

export function normalizeContextKey(input: string | null | undefined): ContextKey | null {
  if (!input) return null;
  const normalized = input.trim().toLowerCase();
  return CONTEXT_ALIASES[normalized] ?? null;
}

export function getLocalizedProjectTitle(
  project: Pick<Project, "project_title_en" | "project_title_nl">,
  locale: PublicLocale
): string {
  if (locale === "nl") {
    return project.project_title_nl || project.project_title_en || "";
  }
  return project.project_title_en || project.project_title_nl || "";
}

export function getLocalizedProjectBio(project: Project, locale: PublicLocale): string {
  if (locale === "nl") {
    return project.bio_nl || project.bio_en || "";
  }
  return project.bio_en || project.bio_nl || "";
}

export function getLocalizedProjectDescription(project: Project, locale: PublicLocale): string {
  if (locale === "nl") {
    return project.description_nl || project.description_en || "";
  }
  return project.description_en || project.description_nl || "";
}

export function getLocalizedProjectLocation(project: Project, locale: PublicLocale): string {
  if (locale === "nl") {
    return project.location_nl || project.location_en || "";
  }
  return project.location_en || project.location_nl || "";
}
