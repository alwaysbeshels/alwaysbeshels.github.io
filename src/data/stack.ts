import type { Lang } from "../i18n/paths";

/**
 * Homepage tech stack.
 * Only the current role at iA Financial Group and the technologies published
 * for the projects on this site. Older jobs are not included.
 */
export type StackCard = {
  id: string;
  en: { title: string; tags: string[] };
  fr: { title: string; tags: string[] };
};

export const stack: StackCard[] = [
  {
    id: "engineering",
    en: { title: "Data Engineering", tags: ["ETL", "Azure Data Factory", "SSIS"] },
    fr: { title: "Ingénierie des données", tags: ["ETL", "Azure Data Factory", "SSIS"] },
  },
  {
    id: "modeling",
    en: { title: "Data Modeling", tags: ["SQL", "Snowflake", "Drizzle"] },
    fr: { title: "Modélisation", tags: ["SQL", "Snowflake", "Drizzle"] },
  },
  {
    id: "architecture",
    en: { title: "Data Architecture", tags: ["SQL warehouse", "Snowflake", "Neon Postgres"] },
    fr: { title: "Architecture de données", tags: ["Entrepôt SQL", "Snowflake", "Neon Postgres"] },
  },
  {
    id: "analytics",
    en: { title: "Analytics", tags: ["Power BI"] },
    fr: { title: "Analytique", tags: ["Power BI"] },
  },
  {
    id: "apis",
    en: { title: "APIs & ETL", tags: ["Hono", "Nylas", "Open-Meteo", "Leaflet"] },
    fr: { title: "APIs et ETL", tags: ["Hono", "Nylas", "Open-Meteo", "Leaflet"] },
  },
  {
    id: "cloud",
    en: { title: "Cloud", tags: ["Cloudflare", "Azure", "Neon"] },
    fr: { title: "Infonuagique", tags: ["Cloudflare", "Azure", "Neon"] },
  },
  {
    id: "pipelines",
    en: { title: "Pipelines", tags: ["Cloudflare Workflows", "Cron", "ETL"] },
    fr: { title: "Pipelines", tags: ["Cloudflare Workflows", "Cron", "ETL"] },
  },
  {
    id: "git",
    en: { title: "Version Control", tags: ["Git"] },
    fr: { title: "Gestion de versions", tags: ["Git"] },
  },
  {
    id: "automation",
    en: { title: "Automation", tags: ["Scheduled editions", "Daily map extraction"] },
    fr: { title: "Automatisation", tags: ["Éditions à l’heure choisie", "Extraction quotidienne de la carte"] },
  },
];

export function stackCopy(card: StackCard, lang: Lang): { title: string; tags: string[] } {
  return card[lang];
}
