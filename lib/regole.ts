// Fasce in ore del server (New York + 7), dal config del bot (intraday_v10.yaml, rottura_londra) al 16/12/2026
export type Fascia = { nome: string; dalle: number; alle: number; descrizione: string };

export const FASCE: Fascia[] = [
  { nome: "F3", dalle: 1, alle: 8, descrizione: "di notte" },
  { nome: "Londra", dalle: 8, alle: 21, descrizione: "all'apertura di Londra" },
  { nome: "F2", dalle: 10, alle: 23, descrizione: "di giorno" },
];

export const NOMI_REGOLE = FASCE.map((f) => f.nome);

export function nomeRegola(regola: string): string {
  if (regola.startsWith("F3")) return "F3";
  if (regola.startsWith("F2")) return "F2";
  if (/londra|london|rottura|P139|P211/i.test(regola)) return "Londra";
  return regola;
}

export const LIMITI = { perdita_giorno_pct: 4, calo_halt_pct: 25, rischio_aperto_pct: 8 };

export const DEPOSITO = 2000;
export const INIZIO_DEMO = "2026-11-09T00:00:00+01:00";

export const USCITE: Record<string, string> = { tp: "target", sl: "stop", tempo: "a orario", bot: "chiusa dal bot", altro: "altro" };
const MOTIVI_SALTO: [RegExp, string][] = [
  [/range/i, "movimento della notte fuori dai limiti"],
  [/tassi/i, "tassi contro la direzione"],
  [/rottura/i, "nessuna rottura"],
  [/lotto minimo/i, "rischio troppo alto per il lotto minimo"],
  [/perdita|calo|halt/i, "limite di perdita raggiunto"],
  [/media|sma/i, "oro sotto la media di lungo periodo"],
  [/spread|costi/i, "costi del broker troppo alti"],
  [/evento|notizi|calendario/i, "notizia importante in arrivo"],
];

// Il motivo del bot contiene le soglie dei filtri: sul sito va solo la frase semplice
export const descriviSalto = (motivo: string) => MOTIVI_SALTO.find(([schema]) => schema.test(motivo))?.[1] ?? "condizioni non adatte";

export const descriviUscita = (motivi: string[]) => motivi.filter(Boolean).map((m) => USCITE[m] ?? m).join(" + ") || "—";
