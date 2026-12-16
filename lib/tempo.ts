export const ZONA = "Europe/Rome";
const NEW_YORK = "America/New_York";

function parti(ms: number, zona: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return { anno: +p.year, mese: +p.month, giorno: +p.day, ora: +p.hour, minuto: +p.minute };
}

export function giornoRoma(ms: number): string {
  const p = parti(ms, ZONA);
  return `${p.anno}-${String(p.mese).padStart(2, "0")}-${String(p.giorno).padStart(2, "0")}`;
}

export const meseRoma = (ms: number) => giornoRoma(ms).slice(0, 7);

export function lunediRoma(ms: number): string {
  const [a, m, g] = giornoRoma(ms).split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, g));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function inizioGiornoRoma(ms: number): number {
  const p = parti(ms, ZONA);
  return ms - (p.ora * 60 + p.minuto) * 60_000 - (ms % 60_000);
}

export function oraRoma(ms: number): number {
  const p = parti(ms, ZONA);
  return p.ora + p.minuto / 60;
}

// Il server del broker e' a New York + 7: la sua giornata riparte alle 17:00 di New York
export function prossimoCambioGiornoServer(ms: number): number {
  const ny = parti(ms, NEW_YORK);
  let minuti = 17 * 60 - (ny.ora * 60 + ny.minuto);
  if (minuti <= 0) minuti += 24 * 60;
  return ms - (ms % 60_000) + minuti * 60_000;
}

// Ore italiane meno ore del server: di solito -1, -2 nelle settimane in cui l'ora legale USA e UE non coincidono
export function scartoServerRoma(ms: number): number {
  const ny = parti(ms, NEW_YORK);
  const roma = parti(ms, ZONA);
  let scarto = roma.ora - ((ny.ora + 7) % 24);
  if (scarto > 12) scarto -= 24;
  if (scarto < -12) scarto += 24;
  return scarto;
}

export const orarioRoma = (ms: number) =>
  new Date(ms).toLocaleTimeString("it-IT", { timeZone: ZONA, hour: "2-digit", minute: "2-digit" });
