import type { Metadata } from "next";
import Testata from "@/components/Testata";
import { leggiMercato } from "@/lib/dati";
import { classeSegno, dataOra, pct, prezzo } from "@/lib/formato";
import { classeDirezione, descriviDirezione } from "@/lib/mercato";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Simulazione IA" };

const fiducia = (f: number | null | undefined) => (f == null ? "" : ` · fiducia ${pct(f * 100, 0)}`);

function durata(minuti: number | null) {
  if (minuti == null) return "";
  if (minuti === 60) return " · per la prossima ora";
  return minuti > 60 ? ` · per le prossime ${(minuti / 60).toLocaleString("it-IT", { maximumFractionDigits: 1 })} ore` : ` · per i prossimi ${minuti} minuti`;
}

export default async function SimulazioneIa() {
  const m = (await leggiMercato())?.mercato;
  const parere = m?.parere_mattino;
  const direzioni = [...(m?.direzioni_oro ?? [])].sort((a, b) => b.ts.localeCompare(a.ts));
  const simulate = [...(m?.simulate ?? [])].sort((a, b) => b.ts_apertura.localeCompare(a.ts_apertura));
  const chiuse = simulate.filter((s) => s.risultato_pct != null);
  const giuste = chiuse.filter((s) => (s.risultato_pct ?? 0) > 0).length;
  const somma = chiuse.reduce((a, s) => a + (s.risultato_pct ?? 0), 0);

  return (
    <>
      <Testata titolo="Simulazione IA" sotto="Previsioni di Gemini sull'oro, ultimi 7 giorni" />
      <div className="avviso">Simulazione dell&apos;IA: nessun ordine reale. Queste previsioni non sono i trade del bot.</div>
      {!m && <div className="vuoto">Dati in arrivo: le previsioni arriveranno dal bot con la nuova fotografia.</div>}

      <div className="griglia">
        <section className="scheda s6">
          <h2>Parere del mattino</h2>
          {parere ? (
            <>
              <span className={`medio ${classeDirezione(parere.direzione)}`}>{descriviDirezione(parere.direzione)}</span>
              <span className="tenue">
                {dataOra(parere.ts)}
                {fiducia(parere.fiducia)}
              </span>
              {parere.motivo && <p style={{ margin: 0 }}>{parere.motivo}</p>}
              {parere.eventi_chiave && parere.eventi_chiave.length > 0 && <p className="nota">Eventi da guardare (ora UTC): {parere.eventi_chiave.join(" · ")}</p>}
            </>
          ) : (
            <p className="in-arrivo">Dati in arrivo.</p>
          )}
        </section>

        <section className="scheda s6">
          <h2>Quante volte ha avuto ragione</h2>
          {chiuse.length === 0 ? (
            <p className="in-arrivo">Nessuna operazione simulata chiusa negli ultimi 7 giorni.</p>
          ) : (
            <div className="cifre">
              <div className="cifra">
                <span className="tenue">Direzioni giuste</span>
                <span className="medio">
                  {giuste} su {chiuse.length}
                </span>
                <span className="tenue">{pct((giuste / chiuse.length) * 100, 0)}</span>
              </div>
              <div className="cifra">
                <span className="tenue">Somma dei risultati</span>
                <span className={`medio ${classeSegno(somma)}`}>
                  {somma > 0 ? "+" : ""}
                  {pct(somma, 2)}
                </span>
                <span className="tenue">del prezzo dell&apos;oro</span>
              </div>
            </div>
          )}
          <p className="nota">Con poche previsioni il conto delle giuste dice ancora poco.</p>
        </section>

        <section className="scheda s6">
          <h2>Operazioni simulate</h2>
          {simulate.length === 0 ? (
            <p className="in-arrivo">Dati in arrivo.</p>
          ) : (
            simulate.map((s) => (
              <div className="elenco-breve" key={`${s.ts_apertura}${s.origine}`}>
                <span>
                  <b className={classeDirezione(s.direzione)}>{descriviDirezione(s.direzione)}</b>{" "}
                  <span className="tenue">
                    {dataOra(s.ts_apertura)} · {s.origine} · da {prezzo(s.prezzo_apertura)}
                    {s.prezzo_chiusura != null && ` a ${prezzo(s.prezzo_chiusura)}`}
                  </span>
                </span>
                <b className={classeSegno(s.risultato_pct)}>
                  {s.risultato_pct == null ? <span className="in-arrivo">aperta</span> : `${s.risultato_pct > 0 ? "+" : ""}${pct(s.risultato_pct, 2)}`}
                </b>
              </div>
            ))
          )}
        </section>

        <section className="scheda s6">
          <h2>Direzioni previste</h2>
          {direzioni.length === 0 ? (
            <p className="in-arrivo">Dati in arrivo.</p>
          ) : (
            direzioni.map((d) => (
              <div className="saltato" key={d.ts}>
                <b className={classeDirezione(d.direzione)}>{descriviDirezione(d.direzione)}</b>{" "}
                <span className="tenue">
                  {dataOra(d.ts)}
                  {d.prezzo != null && ` · oro a ${prezzo(d.prezzo)}`}
                  {durata(d.orizzonte_min)}
                  {fiducia(d.fiducia)}
                </span>
                {d.motivo && <div className="tenue">{d.motivo}</div>}
              </div>
            ))
          )}
        </section>
      </div>
    </>
  );
}
