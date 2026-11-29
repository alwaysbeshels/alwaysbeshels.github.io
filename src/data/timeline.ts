import type { Lang } from "../i18n/paths";

/**
 * Career timeline on the About page.
 * `experience` is paid work. `volunteer` is unpaid. `education` is degrees and certifications.
 * Bullets and tags are only public facts. Do not invent an achievement.
 */
export type TimelineKind = "work" | "education" | "certification" | "volunteer" | "project";

export type TimelineEntry = {
  id: string;
  placeholder: boolean;
  hidden?: boolean;
  datesUnknown?: boolean;
  kind: TimelineKind;
  group: "experience" | "volunteer" | "education";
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
  bullets: string[];
  tags: string[];
};

const copy = (
  en: Omit<TimelineCopy, "bullets" | "tags"> & { bullets?: string[]; tags?: string[] },
  fr: Omit<TimelineCopy, "bullets" | "tags"> & { bullets?: string[]; tags?: string[] },
): { en: TimelineCopy; fr: TimelineCopy } => ({
  en: { bullets: [], tags: [], ...en },
  fr: { bullets: [], tags: [], ...fr },
});

export const timeline: TimelineEntry[] = [
  {
    id: "snowpro-associate",
    placeholder: false,
    kind: "certification",
    group: "education",
    start: "2025-06",
    end: "2027-06",
    current: false,
    ...copy(
      {
        title: "SnowPro Associate: Platform Certification",
        org: "Snowflake",
        location: "",
        summary: "",
        bullets: ["Credential ID 150520706."],
        tags: ["Snowflake"],
      },
      {
        title: "SnowPro Associate: Platform Certification",
        org: "Snowflake",
        location: "",
        summary: "",
        bullets: ["Identifiant 150520706."],
        tags: ["Snowflake"],
      },
    ),
  },
  {
    id: "mcgill-personal-finance",
    placeholder: false,
    kind: "certification",
    group: "education",
    start: "2023-10",
    end: null,
    current: false,
    ...copy(
      {
        title: "McGill Personal Finance Essentials",
        org: "McGill University",
        location: "Montréal",
        summary: "",
      },
      {
        title: "McGill Personal Finance Essentials",
        org: "Université McGill",
        location: "Montréal",
        summary: "",
      },
    ),
  },
  {
    id: "ia-groupe-financier",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2021-10",
    end: null,
    current: true,
    ...copy(
      {
        title: "B. Data Engineer",
        org: "iA Financial Group",
        location: "Montréal",
        summary: "Specialization in data engineering for big data.",
        bullets: ["SQL data warehouse modelling."],
        tags: ["Azure Data Factory", "Snowflake", "Power BI", "SSIS", "SQL"],
      },
      {
        title: "B. Ingénieure de Données",
        org: "iA Groupe financier",
        location: "Montréal",
        summary: "Spécialisation en data engineering pour le big data.",
        bullets: ["Modélisation d’un entrepôt de données SQL."],
        tags: ["Azure Data Factory", "Snowflake", "Power BI", "SSIS", "SQL"],
      },
    ),
  },
  {
    id: "bach-montreal",
    placeholder: false,
    kind: "volunteer",
    group: "volunteer",
    start: "2021-10",
    end: "2025-12",
    current: false,
    ...copy(
      {
        title: "Manager of the bistro and after-show cocktails",
        org: "Festival International Bach Montréal",
        location: "Montréal",
        summary: "",
      },
      {
        title: "Responsable du bistro et des cocktails d’après-concert",
        org: "Festival International Bach Montréal",
        location: "Montréal",
        summary: "",
      },
    ),
  },
  {
    id: "ingtech",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2020-09",
    end: "2021-09",
    current: false,
    ...copy(
      {
        title: "Full-stack Developer",
        org: "INGTECH",
        location: "Laval",
        summary: "",
        tags: ["MySQL", "Flask"],
      },
      {
        title: "Développeuse full stack",
        org: "INGTECH",
        location: "Laval",
        summary: "",
        tags: ["MySQL", "Flask"],
      },
    ),
  },
  {
    id: "otomi-ai",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2020-03",
    end: "2020-09",
    current: false,
    ...copy(
      {
        title: "Software Engineer, Consulting",
        org: "Otomi AI",
        location: "",
        summary: "",
      },
      {
        title: "Software Engineer, consultation",
        org: "Otomi AI",
        location: "",
        summary: "",
      },
    ),
  },
  {
    id: "heyday",
    placeholder: false,
    kind: "work",
    group: "experience",
    start: "2020-01",
    end: "2020-04",
    current: false,
    ...copy(
      {
        title: "Data Engineer, part-time",
        org: "Heyday by Hootsuite",
        location: "Montréal",
        summary: "Customer Success and Data Analytics team.",
        bullets: [],
        tags: ["AWS", "NoSQL", "Node.js", "Kibana"],
      },
      {
        title: "Data Engineer, temps partiel",
        org: "Heyday by Hootsuite",
        location: "Montréal",
        summary: "Équipe Customer Success and Data Analytics.",
        bullets: [],
        tags: ["AWS", "NoSQL", "Node.js", "Kibana"],
      },
    ),
  },
  {
    id: "ets-computer-engineering",
    placeholder: false,
    kind: "education",
    group: "education",
    start: "2015",
    end: "2020",
    current: false,
    ...copy(
      {
        title: "B.Eng. in Computer Engineering",
        org: "École de technologie supérieure (ÉTS)",
        location: "Montréal",
        summary: "",
      },
      {
        title: "B.Ing. en génie informatique",
        org: "École de technologie supérieure (ÉTS)",
        location: "Montréal",
        summary: "",
      },
    ),
  },
  {
    id: "college-montmorency",
    placeholder: false,
    kind: "education",
    group: "education",
    start: "2012",
    end: "2015",
    current: false,
    ...copy(
      {
        title: "DEC in Computer Science",
        org: "Collège Montmorency",
        location: "Laval",
        summary: "",
      },
      {
        title: "DEC en informatique",
        org: "Collège Montmorency",
        location: "Laval",
        summary: "",
      },
    ),
  },
];

export function timelineCopy(entry: TimelineEntry, lang: Lang): TimelineCopy {
  return entry[lang];
}

export const visibleTimeline = timeline.filter((entry) => !entry.hidden);
