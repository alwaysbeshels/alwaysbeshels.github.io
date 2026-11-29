import type { Lang } from "../i18n/paths";

/** Homepage tech stack. Titles only. No technology pills. */
export type StackCard = {
  id: string;
  en: string;
  fr: string;
};

export const stack: StackCard[] = [
  { id: "engineering", en: "Data Engineering", fr: "Ingénierie des données" },
  { id: "modeling", en: "Data Modeling", fr: "Modélisation des données" },
  { id: "architecture", en: "Data Architecture", fr: "Architecture de données" },
  { id: "analytics", en: "Analytics", fr: "Analytique" },
  { id: "apis", en: "APIs & ETL", fr: "APIs et ETL" },
  { id: "cloud", en: "Cloud", fr: "Infonuagique" },
  { id: "pipelines", en: "Pipelines", fr: "Pipelines" },
  { id: "git", en: "Version Control / Gitflow", fr: "Gestion de versions / Gitflow" },
  { id: "automation", en: "Automation", fr: "Automatisation" },
];

export function stackCopy(card: StackCard, lang: Lang): string {
  return card[lang];
}
