import type { Metadata } from "next";
import Link from "next/link";
import Testata from "@/components/Testata";
import { elencoArticoli } from "@/lib/diario";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Diario" };

const dataBreve = (d: string) => (d ? new Date(d).toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");

export default async function Diario() {
  const articoli = await elencoArticoli();
  return (
    <>
      <Testata titolo="Diario" sotto="Studi, appunti e ragionamenti sul bot" />
      <section className="scheda" style={{ gap: 0 }}>
        {articoli.length === 0 ? (
          <div className="vuoto">Ancora nessun articolo.</div>
        ) : (
          articoli.map((a) => (
            <div className="post" key={a.slug}>
              <span className="tenue" style={{ minWidth: 96 }}>{dataBreve(a.data)}</span>
              <span className="etichetta">{a.tag}</span>
              <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column" }}>
                <Link href={`/diario/${a.slug}`}>{a.titolo}</Link>
                {a.descrizione && <span className="tenue">{a.descrizione}</span>}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
