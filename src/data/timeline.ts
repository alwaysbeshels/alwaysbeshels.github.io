import type { Lang } from "../i18n/paths";

/**
 * Career timeline, shown on the About page.
 *
 * Newest first. The page skips any entry with `hidden: true`.
 *
 * HOW TO FILL A HIDDEN ENTRY
 * 1. Replace every "TODO" string with the real fact.
 * 2. Set `start` to `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. Use `end: null` and
 *    `current: true` when the role is ongoing.
 * 3. Set `hidden` to false and `placeholder` to false.
 * 4. Write both `en` and `fr`.
 * 5. Do not invent an employer, a title, or a date. Leave the entry hidden.
 *
 * Three work entries stay hidden because the public LinkedIn profile masks
 * the employer, the title, and the dates. They are not rendered.
 *
 * `datesUnknown` is for a role that is real but has no public dates. The
 * card is shown, with "Dates to be completed" instead of a range.
 */
export type TimelineKind = "work" | "education" | "certification" | "volunteer" | "project";

export type TimelineEntry = {
  id: string;
  placeholder: boolean;
  /** When true, the entry is kept in this file and left off the page. */
  hidden?: boolean;
  /** When true, the role is shown and the dates stay blank. */
  datesUnknown?: boolean;
  kind: TimelineKind;
  start: string | null;
  end: string | null;
  current: boolean;
  en: TimelineCopy;
  fr: TimelineCopy;
};

type TimelineCopy = {
  title: string;
  org: string;
  location: string;
  summary: string;
};

export type Mention = {
  en: { title: string; summary: string };
  fr: { title: string; summary: string };
};

const hiddenWork = (id: string): TimelineEntry => ({
  id,
  placeholder: true,
  hidden: true,
  kind: "work",
  start: null,
  end: null,
  current: false,
  en: {
    title: "TODO: role",
    org: "TODO: company",
    location: "TODO: city",
    summary: "Hidden until the public profile, or Shelsea, supplies the employer, the title, and the dates.",
  },
  fr: {
    title: "TODO\u202F: poste",
    org: "TODO\u202F: employeur",
    location: "TODO\u202F: ville",
    summary:
      "Cachée tant que le profil public, ou Shelsea, n'a pas donné l'employeur, le poste et les dates.",
  },
});

export const timeline: TimelineEntry[] = [
  {
    id: "ia-groupe-financier",
    placeholder: false,
    datesUnknown: true,
    kind: "work",
    start: null,
    end: null,
    current: true,
    en: {
      title: "Data engineer",
      org: "iA Groupe financier (Industrielle Alliance)",
      location: "Greater Montréal",
      summary: "Current role. The dates are not on the public profile.",
    },
    fr: {
      title: "Ingénieure de données",
      org: "iA Groupe financier (Industrielle Alliance)",
      location: "Grand Montréal",
      summary: "Poste actuel. Les dates ne sont pas sur le profil public.",
    },
  },
  {
    id: "cest-deja-lenfer",
    placeholder: false,
    kind: "project",
    start: "2026-09",
    end: null,
    current: true,
    en: {
      title: "C’est déjà l’enfer",
      org: "Personal project",
      location: "Greater Montréal",
      summary: "A live map of road restrictions in Greater Montréal.",
    },
    fr: {
      title: "C’est déjà l’enfer",
      org: "Projet personnel",
      location: "Grand Montréal",
      summary: "Une carte en ligne des entraves routières dans le Grand Montréal.",
    },
  },
  {
    id: "snowpro-associate",
    placeholder: false,
    kind: "certification",
    start: "2025-06",
    end: "2027-06",
    current: false,
    en: {
      title: "SnowPro Associate: Platform Certification",
      org: "Snowflake",
      location: "",
      summary: "Issued June 2025. Expires June 2027. Credential ID 150520706.",
    },
    fr: {
      title: "SnowPro Associate: Platform Certification",
      org: "Snowflake",
      location: "",
      summary: "Émise en juin 2025. Expire en juin 2027. Identifiant 150520706.",
    },
  },
  {
    id: "bach-montreal",
    placeholder: false,
    kind: "volunteer",
    start: "2021-10",
    end: "2025-12",
    current: false,
    en: {
      title: "Manager of the bistro and after-show cocktails",
      org: "Festival International Bach Montréal",
      location: "Montréal",
      summary: "Volunteer, from October 2021 to December 2025.",
    },
    fr: {
      title: "Responsable du bistro et des cocktails d'après-concert",
      org: "Festival International Bach Montréal",
      location: "Montréal",
      summary: "Bénévolat, d'octobre 2021 à décembre 2025.",
    },
  },
  {
    id: "mcgill-personal-finance",
    placeholder: false,
    kind: "certification",
    start: "2023-10",
    end: null,
    current: false,
    en: {
      title: "McGill Personal Finance Essentials",
      org: "McGill University",
      location: "Montréal",
      summary: "Issued October 2023.",
    },
    fr: {
      title: "McGill Personal Finance Essentials",
      org: "Université McGill",
      location: "Montréal",
      summary: "Émise en octobre 2023.",
    },
  },
  {
    id: "ets-computer-engineering",
    placeholder: false,
    kind: "education",
    start: "2015",
    end: "2020",
    current: false,
    en: {
      title: "B.Eng. in Computer Engineering",
      org: "École de technologie supérieure (ÉTS)",
      location: "Montréal",
      summary: "2015 – 2020.",
    },
    fr: {
      title: "B.Ing. en génie informatique",
      org: "École de technologie supérieure (ÉTS)",
      location: "Montréal",
      summary: "2015 – 2020.",
    },
  },
  hiddenWork("work-unpublished-1"),
  hiddenWork("work-unpublished-2"),
  hiddenWork("work-unpublished-3"),
];

/** On the LinkedIn profile, without dates. Not drawn as timeline entries. */
export const mentions: Mention[] = [
  {
    en: {
      title: "ETSClass",
      summary: "A React site for finding free classrooms at ÉTS.",
    },
    fr: {
      title: "ETSClass",
      summary: "Un site en React pour trouver les locaux libres à l'ÉTS.",
    },
  },
  {
    en: {
      title: "Machine learning on images",
      summary: "Letters and digits recognition, from scratch, in Python.",
    },
    fr: {
      title: "Apprentissage automatique sur des images",
      summary: "Reconnaissance de lettres et de chiffres, à partir de zéro, en Python.",
    },
  },
];

export function timelineCopy(entry: TimelineEntry, lang: Lang): TimelineCopy {
  return entry[lang];
}

export const visibleTimeline = timeline.filter((entry) => !entry.hidden);
