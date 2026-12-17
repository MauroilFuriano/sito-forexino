import type { Metadata } from "next";
import Testata from "@/components/Testata";
import VistaOperazioni from "@/components/VistaOperazioni";
import { leggiFotografia } from "@/lib/dati";
import { descriviSalto } from "@/lib/regole";
import { tradeDellaDemo } from "@/lib/statistiche";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Operazioni" };

export default async function Operazioni() {
  const f = await leggiFotografia();
  return (
    <>
      <Testata titolo="Operazioni" sotto="Orari italiani · solo trade chiusi" />
      <VistaOperazioni trade={tradeDellaDemo(f?.trade ?? [])} saltati={(f?.saltati ?? []).map((saltato) => ({ ...saltato, motivo: descriviSalto(saltato.motivo) }))} ritardoOre={f?.ritardo_ore ?? 24} />
    </>
  );
}
