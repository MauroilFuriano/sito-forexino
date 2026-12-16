import type { NomeIcona } from "@/components/Icona";

export type Sezione = { href: string; nome: string; icona: NomeIcona };

export const PRINCIPALI: Sezione[] = [
  { href: "/", nome: "Pannello", icona: "pannello" },
  { href: "/andamento", nome: "Andamento", icona: "andamento" },
  { href: "/operazioni", nome: "Operazioni", icona: "operazioni" },
  { href: "/calendario", nome: "Calendario", icona: "calendario" },
];

export const SECONDARIE: Sezione[] = [
  { href: "/simulazione-ia", nome: "Simulazione IA", icona: "ia" },
  { href: "/strategia", nome: "Strategia", icona: "strategia" },
  { href: "/backtest", nome: "Backtest e realtà", icona: "backtest" },
  { href: "/rischi", nome: "Rischi", icona: "rischi" },
  { href: "/diario", nome: "Diario", icona: "diario" },
  { href: "/copy-trading", nome: "Copy trading", icona: "copy" },
];
