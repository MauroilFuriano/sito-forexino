import Link from "next/link";
import ContoAllaRovescia from "@/components/ContoAllaRovescia";
import Grafico from "@/components/Grafico";
import Orologio from "@/components/Orologio";
import Testata from "@/components/Testata";
import { leggiEquity, leggiFotografia } from "@/lib/dati";
import { classeSegno, dollari, giornoMese, pct, segnoDollari } from "@/lib/formato";
import { DEPOSITO, LIMITI, nomeRegola } from "@/lib/regole";
import { caloMassimo, curvaSaldo, tradeDellaDemo } from "@/lib/statistiche";

export const dynamic = "force-static";
export const revalidate = 60;

function Barra({ titolo, valore, massimo, nota }: { titolo: string; valore: number | null | undefined; massimo: number; nota: string }) {
  const quota = valore == null ? 0 : Math.min(100, Math.max(0, (valore / massimo) * 100));
  return (
    <div className="limite">
      <div className="riga">
        <span>{titolo}</span>
        <span>
          <b>{pct(valore)}</b> <span className="tenue">su {pct(massimo, 0)}</span>
        </span>
      </div>
      <div className="barra" role="meter" aria-valuemin={0} aria-valuemax={massimo} aria-valuenow={valore ?? 0} aria-label={titolo}>
        <i className={quota > 75 ? "vicino" : quota > 50 ? "attento" : ""} style={{ width: `${quota}%` }} />
      </div>
      <p className="nota">{nota}</p>
    </div>
  );
}

export default async function Pannello() {
  const [f, puntiEquity] = await Promise.all([leggiFotografia(), leggiEquity()]);
  const c = f?.conto;
  const trade = tradeDellaDemo(f?.trade ?? []);
  const saldo = curvaSaldo(trade);
  const curva = puntiEquity.length >= 2 ? puntiEquity : saldo;
  const equity = c?.equity ?? saldo[saldo.length - 1].v;
  const variazione = equity - DEPOSITO;
  const recenti = [...trade].reverse().slice(0, 5);

  return (
    <>
      <Testata titolo="Pannello" />
      {!f && <div className="vuoto">Il bot non ha ancora spedito dati al sito.</div>}

      <div className="griglia">
        <section className="scheda s8">
          <div className="saldo">
            <div>
              <div className="tenue">Equity del conto</div>
              <div className="grande">{dollari(equity)}</div>
              <div className={classeSegno(variazione)}>
                {segnoDollari(variazione)} ({pct((variazione / DEPOSITO) * 100)}) dall&apos;inizio della demo
              </div>
            </div>
          </div>
          <Grafico
            serie={curva}
            iniziale="mese"
            etichetta={puntiEquity.length >= 2 ? "Equity del conto ogni 15 minuti" : "Saldo del conto dai trade chiusi"}
          />
          <p className="nota">
            {puntiEquity.length >= 2 ? "Equity registrata ogni 15 minuti." : "Saldo ricostruito dai trade chiusi pubblicati."}
          </p>
        </section>

        <section className="scheda s4 limiti">
          <h2>Limiti di sicurezza</h2>
          <Barra titolo="Perdita di oggi" valore={c?.rischio.perdita_oggi_pct} massimo={c?.rischio.limite_giorno_pct ?? LIMITI.perdita_giorno_pct} nota="Oltre il limite niente nuovi trade fino a domani" />
          <Barra titolo="Calo dal massimo" valore={c?.pnl.drawdown_pct} massimo={LIMITI.calo_halt_pct} nota="Al 25% il bot si ferma del tutto" />
          <Barra
            titolo="Rischio aperto"
            valore={c?.rischio.aperto_pct}
            massimo={c?.rischio.limite_aperto_pct ?? LIMITI.rischio_aperto_pct}
            nota={`${c?.posizioni_aperte ?? 0} ${c?.posizioni_aperte === 1 ? "posizione aperta" : "posizioni aperte"}`}
          />
          <ContoAllaRovescia />
        </section>

        {(
          [
            ["Oggi", c?.pnl.giorno],
            ["Settimana", c?.pnl.settimana],
            ["Mese", c?.pnl.mese],
          ] as const
        ).map(([nome, valore]) => (
          <section className="scheda s3 cifra" key={nome}>
            <span className="tenue">{nome}</span>
            <span className={`medio ${classeSegno(valore)}`}>{segnoDollari(valore)}</span>
          </section>
        ))}
        <section className="scheda s3 cifra">
          <span className="tenue">Calo massimo della demo</span>
          <span className="medio">{pct(caloMassimo(curva))}</span>
        </section>

        <section className="scheda s8">
          <h2>Orologio delle regole · ora italiana</h2>
          <Orologio />
        </section>

        <section className="scheda s4">
          <h2>Operazioni recenti</h2>
          {recenti.length === 0 ? (
            <p className="tenue">Ancora nessun trade chiuso.</p>
          ) : (
            recenti.map((t) => (
              <div className="elenco-breve" key={t.trade_id}>
                <span>
                  {giornoMese(t.chiusa)} · {nomeRegola(t.regola)}
                </span>
                <b className={classeSegno(t.profitto)}>{segnoDollari(t.profitto)}</b>
              </div>
            ))
          )}
          <Link href="/operazioni" className="tenue">
            Tutte le operazioni
          </Link>
        </section>
      </div>
    </>
  );
}
