import type { Metadata } from "next";
import Testata from "@/components/Testata";
import { LIMITI } from "@/lib/regole";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Rischi" };

const PUNTI = [
  ["Si possono perdere soldi.", "Il bot può avere periodi lunghi di perdite. Un risultato buono del passato non garantisce quello futuro."],
  ["Il mercato cambia.", "Le regole sono state provate su anni di dati passati; i mesi che verranno possono comportarsi in modo diverso."],
  [
    "Limiti automatici.",
    `Il bot non apre nuovi trade dopo una perdita del ${LIMITI.perdita_giorno_pct}% nella giornata, non tiene mai più dell'${LIMITI.rischio_aperto_pct}% di rischio aperto e si ferma del tutto al ${LIMITI.calo_halt_pct}% di calo dal massimo. A quel punto riparte solo con una decisione umana.`,
  ],
  ["Leva.", "L'oro si tratta con la leva: un movimento piccolo del prezzo vale molto sul conto, nei due sensi."],
  ["Tecnica.", "Il bot gira su un server. Se cade la connessione gli stop restano comunque sul broker, ma un'uscita può avvenire a un prezzo peggiore del previsto."],
  ["Demo.", "Oggi il conto è una demo con soldi virtuali: su un conto vero costi ed esecuzione possono essere un po' diversi."],
] as const;

export default function Rischi() {
  return (
    <>
      <Testata titolo="Rischi" />
      <section className="scheda">
        <h2>Cosa può andare storto</h2>
        {PUNTI.map(([titolo, testo]) => (
          <p key={titolo} style={{ margin: "6px 0" }}>
            <b>{titolo}</b> {testo}
          </p>
        ))}
      </section>
    </>
  );
}
