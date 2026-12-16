import type { Evento } from "./dati";

const NUMERO = /^\s*([+-]?\d+(?:[.,]\d+)?)\s*([KMBT%]?)\s*$/i;

function leggi(valore: string | null): { n: number; unita: string; decimali: number } | null {
  const m = valore?.match(NUMERO);
  if (!m) return null;
  const cifre = m[1].replace(",", ".");
  return { n: parseFloat(cifre), unita: m[2].toUpperCase(), decimali: cifre.split(".")[1]?.length ?? 0 };
}

// Uscito meno previsione, solo se sono numeri con la stessa unita' (K, M, %...)
export function sorpresa(e: Pick<Evento, "previsione" | "uscito">): { valore: number; testo: string } | null {
  const p = leggi(e.previsione);
  const u = leggi(e.uscito);
  if (!p || !u || p.unita !== u.unita) return null;
  const valore = u.n - p.n;
  const testo = (valore > 0 ? "+" : "") + valore.toLocaleString("it-IT", { maximumFractionDigits: Math.max(p.decimali, u.decimali) }) + u.unita;
  return { valore, testo };
}

export const IMPATTO = { 1: "basso", 2: "medio", 3: "alto" } as Record<number, string>;

export function descriviDirezione(d: string | null | undefined): string {
  if (!d) return "—";
  const x = d.toLowerCase();
  if (x === "rialzo" || x === "buy" || x === "long") return "Rialzo";
  if (x === "ribasso" || x === "sell" || x === "short") return "Ribasso";
  if (x === "neutro") return "Neutro";
  return d;
}

export const classeDirezione = (d: string | null | undefined) => {
  const x = descriviDirezione(d);
  return x === "Rialzo" ? "pos" : x === "Ribasso" ? "neg" : "";
};
