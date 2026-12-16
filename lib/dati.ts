import { Redis } from "@upstash/redis";
import { cache } from "react";

export const CHIAVE_FOTOGRAFIA = "fotografia";
export const CHIAVE_MERCATO = "mercato";
export const CHIAVE_EQUITY = "equity_punti";
export const CHIAVE_ULTIMO_PUNTO = "equity_ultimo";
export const PASSO_EQUITY_S = 900;
export const MAX_PUNTI_EQUITY = 40_000;

export type Trade = {
  trade_id: string;
  simbolo: string;
  regola: string;
  lato: "buy" | "sell";
  aperta: string;
  chiusa: string;
  lotti: number;
  rischio_pct: number | null;
  profitto: number;
  r: number | null;
  slittamento: number | null;
  uscite: string[];
  prezzo_ingresso?: number | null;
  prezzo_stop?: number | null;
  prezzo_uscita?: number | null;
};

export type Saltato = { trade_id: string; simbolo: string; regola: string; giorno: string; motivo: string; ts: string };

export type Evento = {
  time: string;
  valuta: string;
  titolo: string;
  impatto: number;
  previsione: string | null;
  precedente: string | null;
  uscito: string | null;
  fonte: string | null;
  cercato?: boolean | null;
};

export type Direzione = "rialzo" | "ribasso" | "neutro" | string;

export type Mercato = {
  aggiornato: string | null;
  calendario: Evento[] | null;
  parere_mattino: { ts: string; direzione: Direzione; fiducia: number | null; motivo: string | null; eventi_chiave: string[] | null } | null;
  direzioni_oro: { ts: string; direzione: Direzione; orizzonte_min: number | null; fiducia: number | null; motivo: string | null; prezzo: number | null }[] | null;
  simulate: {
    ts_apertura: string;
    origine: string;
    direzione: string;
    prezzo_apertura: number | null;
    scadenza: string | null;
    ts_chiusura: string | null;
    prezzo_chiusura: number | null;
    risultato_pct: number | null;
  }[] | null;
  titoli: { ts: string; fonte: string; titolo: string; link: string | null; effetto_oro: Direzione | null; sorpresa: number | null }[] | null;
  sentiment: { ora: string; long_pct: number | null; short_pct: number | null } | null;
};

export type Attesa = { vincenti_pct: number | null; r_medio: number | null; trade_al_mese: number | null };

export type Fotografia = {
  schema: number;
  generata: string;
  ritardo_ore: number;
  conto: {
    ts: number | null;
    stato: "ATTIVO" | "PAUSA" | "HALT" | null;
    connesso: boolean | null;
    equity: number | null;
    pnl: { giorno?: number; settimana?: number; mese?: number; drawdown_pct?: number };
    rischio: { aperto_pct?: number; limite_aperto_pct?: number; perdita_oggi_pct?: number; limite_giorno_pct?: number };
    posizioni_aperte: number;
  };
  trade: Trade[];
  saltati: Saltato[];
  mercato?: Mercato | null;
  attese?: Record<string, Attesa> | null;
};

export type MercatoSalvato = { ricevuto: string; mercato: Mercato };
export type PuntoEquity = { t: number; v: number };

// Vercel antepone al nome il prefisso scelto all'installazione (es. kv_KV_REST_API_URL): si cerca per suffisso
function variabile(suffisso: string): string | undefined {
  const nome = Object.keys(process.env).find((k) => k.toUpperCase().endsWith(suffisso) && !k.toUpperCase().includes("READ_ONLY"));
  return nome ? process.env[nome] : undefined;
}

export function redis(): Redis | null {
  const url = variabile("REST_API_URL") ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = variabile("REST_API_TOKEN") ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

export const leggiFotografia = cache(async (): Promise<Fotografia | null> => {
  const db = redis();
  if (!db) return null;
  try {
    return (await db.get<Fotografia>(CHIAVE_FOTOGRAFIA)) ?? null;
  } catch {
    return null;
  }
});

export async function leggiMercato(): Promise<MercatoSalvato | null> {
  const db = redis();
  if (!db) return null;
  try {
    return (await db.get<MercatoSalvato>(CHIAVE_MERCATO)) ?? null;
  } catch {
    return null;
  }
}

export async function leggiEquity(): Promise<PuntoEquity[]> {
  const db = redis();
  if (!db) return [];
  try {
    return (await db.lrange<PuntoEquity>(CHIAVE_EQUITY, 0, -1)).filter((p) => typeof p?.t === "number" && typeof p?.v === "number");
  } catch {
    return [];
  }
}

export async function salva(f: Fotografia): Promise<void> {
  const db = redis();
  if (!db) throw new Error("storage non configurato");
  const { mercato, ...resto } = f;
  await db.set(CHIAVE_FOTOGRAFIA, resto);
  if (mercato && typeof mercato === "object") {
    await db.set(CHIAVE_MERCATO, { ricevuto: new Date().toISOString(), mercato } satisfies MercatoSalvato);
  }
  const { ts, equity } = f.conto;
  if (typeof ts === "number" && typeof equity === "number") {
    // SET NX con scadenza: al massimo un punto ogni 15 minuti anche se il bot spedisce ogni minuto
    const nuovo = await db.set(CHIAVE_ULTIMO_PUNTO, ts, { nx: true, ex: PASSO_EQUITY_S - 30 });
    if (nuovo) {
      await db.rpush(CHIAVE_EQUITY, { t: ts * 1000, v: equity } satisfies PuntoEquity);
      await db.ltrim(CHIAVE_EQUITY, -MAX_PUNTI_EQUITY, -1);
    }
  }
}

export function valida(corpo: unknown): corpo is Fotografia {
  if (!corpo || typeof corpo !== "object") return false;
  const f = corpo as Record<string, unknown>;
  const base = typeof f.conto === "object" && f.conto !== null && Array.isArray(f.trade) && Array.isArray(f.saltati);
  if (f.schema === 1) return base;
  if (f.schema === 2) return base && (f.mercato == null || typeof f.mercato === "object");
  return false;
}
