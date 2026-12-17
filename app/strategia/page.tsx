import type { Metadata } from "next";
import Orologio from "@/components/Orologio";
import Testata from "@/components/Testata";
import { LIMITI } from "@/lib/regole";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Strategia" };

export default function Strategia() {
  return (
    <>
      <Testata titolo="Strategia" />
      <div className="griglia">
        <section className="scheda s12">
          <h2>Cosa fa il bot, in breve</h2>
          <p style={{ margin: 0 }}>
            Il bot fa trading solo sull&apos;oro con tre regole automatiche, ognuna nella sua fascia oraria. Molti giorni non entra:
            aspetta che il mercato dia il segnale giusto. Ogni operazione ha lo stop già inviato al broker, che protegge anche se il
            bot si spegne.
          </p>
          <div className="regole">
            <div>
              <b>F3</b>
              <p className="tenue">Di notte.</p>
            </div>
            <div>
              <b>F2</b>
              <p className="tenue">Di giorno.</p>
            </div>
            <div>
              <b>Rottura di Londra</b>
              <p className="tenue">All&apos;apertura di Londra.</p>
            </div>
          </div>
        </section>

        <section className="scheda s8">
          <h2>Quando può entrare · ora italiana</h2>
          <Orologio />
        </section>

        <section className="scheda s4 cifra">
          <h2>Rischio</h2>
          <span className="medio">2% del conto</span>
          <span className="tenue">per operazione, fino al 5% quando serve il lotto minimo.</span>
          <span className="tenue">
            Perdita massima nella giornata {LIMITI.perdita_giorno_pct}%, rischio aperto massimo {LIMITI.rischio_aperto_pct}%, stop del bot al{" "}
            {LIMITI.calo_halt_pct}% di calo.
          </span>
        </section>
      </div>
    </>
  );
}
