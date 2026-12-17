import type { Metadata } from "next";
import Testata from "@/components/Testata";
import { leggiFotografia } from "@/lib/dati";
import { pct } from "@/lib/formato";
import { INIZIO_DEMO, NOMI_REGOLE } from "@/lib/regole";
import { perRegola, statistiche, tradeDellaDemo } from "@/lib/statistiche";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Backtest e realtà" };

const numero = (v: number | null | undefined, cifre = 2) => (v == null ? "—" : v.toLocaleString("it-IT", { maximumFractionDigits: cifre }));

function Confronto({ titolo, atteso, demo, formato }: { titolo: string; atteso: number | null | undefined; demo: number | null; formato: (v: number | null | undefined) => string }) {
  const scala = Math.max(Math.abs(atteso ?? 0), Math.abs(demo ?? 0)) * 1.25 || 1;
  const larghezza = (v: number | null | undefined) => `${v == null ? 0 : (Math.max(0, v) / scala) * 100}%`;
  return (
    <div style={{ margin: "10px 0" }}>
      <div className="tenue">{titolo}</div>
      <div className="confronto">
        <span>Atteso</span>
        <div className="barra">
          <i style={{ width: larghezza(atteso), background: "#5b7a82" }} />
        </div>
        <b>{atteso == null ? <span className="in-arrivo">in arrivo</span> : formato(atteso)}</b>
        <span>Demo</span>
        <div className="barra">
          <i style={{ width: larghezza(demo) }} />
        </div>
        <b>{formato(demo)}</b>
      </div>
    </div>
  );
}

export default async function Backtest() {
  const f = await leggiFotografia();
  const trade = tradeDellaDemo(f?.trade ?? []);
  const mesiDemo = Math.max(0.25, (Date.now() - Date.parse(INIZIO_DEMO)) / (30.4 * 86_400_000));

  return (
    <>
      <Testata titolo="Backtest e realtà" sotto="La demo serve a vedere se dal vivo il bot fa quello che faceva sul passato" />
      <div className="griglia">
        {NOMI_REGOLE.map((regola) => {
          const s = statistiche(perRegola(trade, regola));
          const attesa = f?.attese?.[regola];
          return (
            <section className="scheda s4" key={regola}>
              <h2>{regola}</h2>
              <Confronto titolo="Trade al mese" atteso={attesa?.trade_al_mese} demo={s.trade / mesiDemo} formato={(v) => numero(v, 1)} />
              <Confronto titolo="Vincenti" atteso={attesa?.vincenti_pct} demo={s.vincenti_pct} formato={(v) => pct(v, 0)} />
              <Confronto titolo="Risultato medio (volte lo stop)" atteso={attesa?.r_medio} demo={s.r_medio} formato={(v) => numero(v)} />
              <p className="nota">{s.trade} trade in demo.</p>
            </section>
          );
        })}
        <section className="scheda s12">
          <h2>Quanto conta il confronto</h2>
          <p style={{ margin: 0 }}>
            In demo i trade sono ancora pochi rispetto alle centinaia della prova sul passato: una differenza di qualche punto può essere solo
            caso. Il confronto diventa utile dopo qualche mese.
          </p>
        </section>
      </div>
    </>
  );
}
