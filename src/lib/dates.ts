import type { Lang } from "../i18n/paths";

const zone = "UTC";

export function formatDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: zone,
  }).format(date);
}

const enMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const frMonths = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];

/** `2015`, `2025-06`, or `2025-06-01`. A bare year stays a year, so no month is invented. */
export function formatWhen(iso: string, lang: Lang): string {
  if (/^\d{4}$/.test(iso)) return iso;
  const match = /^(\d{4})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const year = match[1];
  const index = Number(match[2]) - 1;
  const names = lang === "fr" ? frMonths : enMonths;
  const month = names[index];
  if (!month) return iso;
  return `${month} ${year}`;
}

export function formatMonth(iso: string, lang: Lang): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    month: "short",
    year: "numeric",
    timeZone: zone,
  }).format(date);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
