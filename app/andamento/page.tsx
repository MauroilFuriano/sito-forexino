import type { Metadata } from "next";
import Testata from "@/components/Testata";
import VistaAndamento from "@/components/VistaAndamento";
import { leggiEquity, leggiFotografia } from "@/lib/dati";
import { tradeDellaDemo } from "@/lib/statistiche";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Andamento" };

export default async function Andamento() {
  const [f, equity] = await Promise.all([leggiFotografia(), leggiEquity()]);
  return (
    <>
      <Testata titolo="Andamento" />
      <VistaAndamento trade={tradeDellaDemo(f?.trade ?? [])} equity={equity} />
    </>
  );
}
