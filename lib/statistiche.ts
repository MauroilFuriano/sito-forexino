import type { PuntoEquity, Trade } from "./dati";
import { DEPOSITO, INIZIO_DEMO, nomeRegola } from "./regole";
import { giornoRoma, lunediRoma, meseRoma } from "./tempo";

export const tradeDellaDemo = (trade: Trade[]) => trade.filter((t) => Date.parse(t.chiusa) >= Date.parse(INIZIO_DEMO));

export function curvaSaldo(trade: Trade[]): PuntoEquity[] {
  const curva: PuntoEquity[] = [{ t: Date.parse(INIZIO_DEMO), v: DEPOSITO }];
  for (const t of [...trade].sort((a, b) => a.chiusa.localeCompare(b.chiusa))) {
    curva.push({ t: Date.parse(t.chiusa), v: +(curva[curva.length - 1].v + t.profitto).toFixed(2) });
  }
  return curva;
}

export function storiaConto(saldo: PuntoEquity[], equity: PuntoEquity[]): PuntoEquity[] {
  if (equity.length < 2) return saldo;
  // Prima che il sito registrasse l'equity, la storia del conto e' il saldo ricostruito dai trade chiusi
  return [...saldo.filter((p) => p.t < equity[0].t), ...equity];
}

export function caloDalMassimo(serie: PuntoEquity[]): number[] {
  let massimo = -Infinity;
  return serie.map((p) => {
    massimo = Math.max(massimo, p.v);
    return massimo > 0 ? ((massimo - p.v) / massimo) * 100 : 0;
  });
}

export const caloMassimo = (serie: PuntoEquity[]) => Math.max(0, ...caloDalMassimo(serie));

export type Periodo = "giorno" | "settimana" | "mese";
const CHIAVE_PERIODO: Record<Periodo, (ms: number) => string> = { giorno: giornoRoma, settimana: lunediRoma, mese: meseRoma };

export function risultatiPer(trade: Trade[], periodo: Periodo): [string, number][] {
  const somme = new Map<string, number>();
  for (const t of trade) {
    const k = CHIAVE_PERIODO[periodo](Date.parse(t.chiusa));
    somme.set(k, (somme.get(k) ?? 0) + t.profitto);
  }
  return [...somme.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

export type Statistiche = {
  trade: number;
  vincenti_pct: number | null;
  vincita_media: number | null;
  perdita_media: number | null;
  rapporto: number | null;
  r_medio: number | null;
  totale: number;
};

const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function statistiche(trade: Trade[]): Statistiche {
  const vinti = trade.filter((t) => t.profitto > 0).map((t) => t.profitto);
  const persi = trade.filter((t) => t.profitto < 0).map((t) => t.profitto);
  const vm = media(vinti);
  const pm = media(persi);
  return {
    trade: trade.length,
    vincenti_pct: trade.length ? (vinti.length / trade.length) * 100 : null,
    vincita_media: vm,
    perdita_media: pm,
    rapporto: vm != null && pm != null && pm !== 0 ? Math.abs(vm / pm) : null,
    r_medio: media(trade.map((t) => t.r).filter((r): r is number => r != null)),
    totale: trade.reduce((a, t) => a + t.profitto, 0),
  };
}

export const perRegola = (trade: Trade[], regola: string) => trade.filter((t) => nomeRegola(t.regola) === regola);
