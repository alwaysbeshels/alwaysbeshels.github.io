import type { Lang } from "../i18n/paths";

/**
 * Career timeline, shown on the About page. Newest first.
 *
 * Dates are `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. Use `end: null` and
 * `current: true` when the role is ongoing. Do not invent a fact.
 * Job titles below are the ones on the public LinkedIn profile.
 */
export type TimelineKind = "work" | "education" | "certification" | "volunteer" | "project";

export type TimelineEntry = {
  id: string;
  placeholder: boolean;
  hidden?: boolean;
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

export const timeline: TimelineEntry[] = [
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
    id: "ia-groupe-financier",
    placeholder: false,
    kind: "work",
    start: "2021-10",
    end: null,
    current: true,
    en: {
      title: "Data Analyst",
      org: "iA Financial Group",
      location: "Montréal",
      summary:
        "Specialization in data engineering for big data. ETL pipelines, SQL data warehouse modelling, and cloud migration with Azure Data Factory, Snowflake, Power BI, and SSIS.",
    },
    fr: {
      title: "Analyste de données",
      org: "iA Groupe financier",
      location: "Montréal",
      summary:
        "Spécialisation en data engineering pour le big data. Pipelines ETL, modélisation d’un entrepôt SQL, et migration infonuagique avec Azure Data Factory, Snowflake, Power BI et SSIS.",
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
      title: "Responsable du bistro et des cocktails d’après-concert",
      org: "Festival International Bach Montréal",
      location: "Montréal",
      summary: "Bénévolat, d’octobre 2021 à décembre 2025.",
    },
  },
  {
    id: "ingtech",
    placeholder: false,
    kind: "work",
    start: "2020-09",
    end: "2021-09",
    current: false,
    en: {
      title: "Full-stack Developer",
      org: "INGTECH",
      location: "Laval",
      summary: "MySQL and Flask.",
    },
    fr: {
      title: "Développeuse full stack",
      org: "INGTECH",
      location: "Laval",
      summary: "MySQL et Flask.",
    },
  },
  {
    id: "otomi-ai",
    placeholder: false,
    kind: "work",
    start: "2020-03",
    end: "2020-09",
    current: false,
    en: {
      title: "Software Engineer, Consulting",
      org: "Otomi AI",
      location: "",
      summary: "",
    },
    fr: {
      title: "Software Engineer, consultation",
      org: "Otomi AI",
      location: "",
      summary: "",
    },
  },
  {
    id: "heyday",
    placeholder: false,
    kind: "work",
    start: "2020-01",
    end: "2020-04",
    current: false,
    en: {
      title: "Data Engineer, part-time",
      org: "Heyday by Hootsuite",
      location: "Montréal",
      summary: "Customer Success and Data Analytics team. AWS, NoSQL, Node.js, and Kibana.",
    },
    fr: {
      title: "Data Engineer, temps partiel",
      org: "Heyday by Hootsuite",
      location: "Montréal",
      summary: "Équipe Customer Success and Data Analytics. AWS, NoSQL, Node.js et Kibana.",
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
  {
    id: "college-montmorency",
    placeholder: false,
    kind: "education",
    start: "2012",
    end: "2015",
    current: false,
    en: {
      title: "DEC in Computer Science",
      org: "Collège Montmorency",
      location: "Laval",
      summary: "2012 – 2015.",
    },
    fr: {
      title: "DEC en informatique",
      org: "Collège Montmorency",
      location: "Laval",
      summary: "2012 – 2015.",
    },
  },
];

export function timelineCopy(entry: TimelineEntry, lang: Lang): TimelineCopy {
  return entry[lang];
}

export const visibleTimeline = timeline.filter((entry) => !entry.hidden);
