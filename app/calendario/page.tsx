import type { Metadata } from "next";
import Eta from "@/components/Eta";
import GiorniCalendario, { type GiornoCalendario } from "@/components/GiorniCalendario";
import SchedeCalendario from "@/components/SchedeCalendario";
import Testata from "@/components/Testata";
import { leggiMercato } from "@/lib/dati";
import { dataOra, linkSicuro, pct } from "@/lib/formato";
import { classeDirezione, descriviDirezione } from "@/lib/mercato";
import { ZONA, giornoRoma } from "@/lib/tempo";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Calendario" };

const nomeGiorno = (ms: number) =>
  new Date(ms).toLocaleDateString("it-IT", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long" });
const giornoBreve = (ms: number) => new Date(ms).toLocaleDateString("it-IT", { timeZone: ZONA, weekday: "short", day: "numeric" });

export default async function Calendario() {
  const salvato = await leggiMercato();
  const m = salvato?.mercato;
  const adesso = Date.now();
  const eventi = [...(m?.calendario ?? [])].sort((a, b) => a.time.localeCompare(b.time));
  const giorni: GiornoCalendario[] = [];
  for (const e of eventi) {
    const ms = Date.parse(e.time);
    const chiave = giornoRoma(ms);
    const ultimo = giorni[giorni.length - 1];
    if (ultimo?.chiave === chiave) ultimo.eventi.push(e);
    else giorni.push({ chiave, nome: nomeGiorno(ms), breve: giornoBreve(ms), eventi: [e] });
  }
  const titoli = [...(m?.titoli ?? [])].sort((a, b) => b.ts.localeCompare(a.ts));

  return (
    <>
      <Testata titolo="Calendario" sotto="Settimana corrente · orari italiani" />
      {!salvato ? (
        <div className="vuoto">Dati in arrivo: il calendario arriverà dal bot con la nuova fotografia.</div>
      ) : (
        <p className="nota" style={{ margin: 0 }}>
          Ultimo aggiornamento dal bot <Eta ms={Date.parse(m?.aggiornato ?? salvato.ricevuto)} />.
        </p>
      )}

      <SchedeCalendario
        calendario={
          <section className="scheda s8 scheda-calendario">
            <h2>Calendario economico</h2>
            <div className="pillole" style={{ marginTop: 0 }}>
              <span className="pillola">
                <span className="impatto i3" style={{ display: "inline-block" }} /> alto impatto
              </span>
              <span className="pillola">
                <span className="impatto i2" style={{ display: "inline-block" }} /> medio
              </span>
            </div>
            {giorni.length === 0 ? (
              <p className="tenue">Nessun evento per questa settimana.</p>
            ) : (
              <GiorniCalendario giorni={giorni} oggi={giornoRoma(adesso)} adessoServer={adesso} />
            )}
            <p className="nota">
              Il dato uscito arriva circa 20 minuti dopo l&apos;evento, per gli eventi USA di impatto medio e alto. Sorpresa = uscito meno
              previsto.
            </p>
          </section>
        }
        notizie={
          <div className="s4 scheda-notizie" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <section className="scheda">
              <h2>Cosa fanno i piccoli trader sull&apos;oro</h2>
              {m?.sentiment?.long_pct != null && m.sentiment.short_pct != null ? (
                <>
                  <div
                    className="sentiment"
                    role="img"
                    aria-label={`${pct(m.sentiment.long_pct, 0)} comprano, ${pct(m.sentiment.short_pct, 0)} vendono`}
                  >
                    <i style={{ width: `${m.sentiment.long_pct}%` }} />
                    <i style={{ width: `${m.sentiment.short_pct}%` }} />
                  </div>
                  <div className="elenco-breve" style={{ borderTop: 0 }}>
                    <span className="pos">Comprano {pct(m.sentiment.long_pct, 0)}</span>
                    <span className="neg">Vendono {pct(m.sentiment.short_pct, 0)}</span>
                  </div>
                  <p className="nota">Fonte Myfxbook, {dataOra(m.sentiment.ora)}.</p>
                </>
              ) : (
                <p className="in-arrivo">Dati in arrivo.</p>
              )}
            </section>

            <section className="scheda">
              <h2>Notizie delle ultime 24 ore</h2>
              {titoli.length === 0 ? (
                <p className="in-arrivo">Dati in arrivo.</p>
              ) : (
                titoli.map((t) => {
                  const link = linkSicuro(t.link);
                  const corpo = (
                    <>
                      {t.titolo}
                      <br />
                      <span className="tenue">
                        {t.fonte} · {dataOra(t.ts)}
                        {t.effetto_oro && (
                          <>
                            {" "}
                            · per l&apos;oro{" "}
                            <span className={classeDirezione(t.effetto_oro)}>{descriviDirezione(t.effetto_oro).toLowerCase()}</span>
                          </>
                        )}
                      </span>
                    </>
                  );
                  return link ? (
                    <a className="titolo" key={`${t.ts}${t.titolo}`} href={link} target="_blank" rel="noopener noreferrer">
                      {corpo}
                    </a>
                  ) : (
                    <div className="titolo" key={`${t.ts}${t.titolo}`}>
                      {corpo}
                    </div>
                  );
                })
              )}
              <p className="nota">L&apos;effetto atteso sull&apos;oro è una stima di Gemini salvata dal bot.</p>
            </section>
          </div>
        }
      />
    </>
  );
}
