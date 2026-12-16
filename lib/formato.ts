import { ZONA } from "./tempo";

// In italiano 1.000-9.999 non hanno il punto delle migliaia senza "always"
const CIFRE = { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" } as Intl.NumberFormatOptions;

export const dollari = (v: number | null | undefined) =>
  v == null ? "—" : v.toLocaleString("it-IT", CIFRE) + " $";

export const segnoDollari = (v: number | null | undefined) => (v == null ? "—" : (v > 0 ? "+" : "") + dollari(v));

export const pct = (v: number | null | undefined, cifre = 1) =>
  v == null ? "—" : v.toLocaleString("it-IT", { minimumFractionDigits: cifre, maximumFractionDigits: cifre }) + "%";

export const volteStop = (v: number | null | undefined) =>
  v == null ? "—" : (v > 0 ? "+" : "") + v.toLocaleString("it-IT", { maximumFractionDigits: 2 }) + " volte lo stop";

export const prezzo = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("it-IT", CIFRE));

export const classeSegno = (v: number | null | undefined) => (v == null || v === 0 ? "" : v > 0 ? "pos" : "neg");

export const dataOra = (iso: string | number) =>
  new Date(iso).toLocaleString("it-IT", { timeZone: ZONA, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export const giornoMese = (iso: string | number) =>
  new Date(iso).toLocaleDateString("it-IT", { timeZone: ZONA, day: "2-digit", month: "2-digit" });

export const ora = (iso: string | number) =>
  new Date(iso).toLocaleTimeString("it-IT", { timeZone: ZONA, hour: "2-digit", minute: "2-digit" });

export function eta(ms: number | null | undefined, adesso = Date.now()): string {
  if (!ms) return "mai";
  const s = Math.max(0, Math.round((adesso - ms) / 1000));
  if (s < 90) return `${s} s fa`;
  if (s < 5400) return `${Math.round(s / 60)} min fa`;
  if (s < 172_800) return `${Math.round(s / 3600)} h fa`;
  return `${Math.round(s / 86_400)} giorni fa`;
}

export const linkSicuro = (link: string | null | undefined) => (link && /^https:\/\//i.test(link) ? link : null);
