"use client";

import { Fragment, useMemo, useState } from "react";
import type { Saltato, Trade } from "@/lib/dati";
import { classeSegno, dataOra, dollari, pct, prezzo, segnoDollari, volteStop } from "@/lib/formato";
import { NOMI_REGOLE, descriviUscita, nomeRegola } from "@/lib/regole";
import { perRegola, statistiche } from "@/lib/statistiche";

type Filtri = { regola: string; lato: string; esito: string };

const numero = (v: number | null, cifre = 2) => (v == null ? "—" : v.toLocaleString("it-IT", { maximumFractionDigits: cifre }));

export default function VistaOperazioni({ trade, saltati, ritardoOre }: { trade: Trade[]; saltati: Saltato[]; ritardoOre: number }) {
  const [filtri, setFiltri] = useState<Filtri>({ regola: "tutte", lato: "tutti", esito: "tutti" });
  const [aperto, setAperto] = useState<string | null>(null);

  const elenco = useMemo(
    () =>
      trade
        .filter(
          (t) =>
            (filtri.regola === "tutte" || nomeRegola(t.regola) === filtri.regola) &&
            (filtri.lato === "tutti" || t.lato === filtri.lato) &&
            (filtri.esito === "tutti" || (filtri.esito === "vinti" ? t.profitto > 0 : t.profitto <= 0)),
        )
        .reverse(),
    [trade, filtri],
  );
  const s = statistiche(elenco);
  const cambia = (campo: keyof Filtri) => (e: React.ChangeEvent<HTMLSelectElement>) => setFiltri({ ...filtri, [campo]: e.target.value });

  return (
    <div className="griglia">
      <section className="scheda s12">
        <h2>Statistiche{filtri.regola !== "tutte" ? ` · ${filtri.regola}` : ""}</h2>
        <div className="cifre">
          {(
            [
              ["Trade", String(s.trade), ""],
              ["Vincenti", pct(s.vincenti_pct), ""],
              ["Vincita media", segnoDollari(s.vincita_media), "pos"],
              ["Perdita media", segnoDollari(s.perdita_media), "neg"],
              ["Vincita media / perdita media", numero(s.rapporto), ""],
              ["Risultato medio", volteStop(s.r_medio), classeSegno(s.r_medio)],
            ] as const
          ).map(([nome, valore, classe]) => (
            <div className="cifra" key={nome}>
              <span className="tenue">{nome}</span>
              <span className={`medio ${classe}`}>{valore}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="scheda s8">
        <div className="filtri">
          <select aria-label="Regola" value={filtri.regola} onChange={cambia("regola")}>
            <option value="tutte">Tutte le regole</option>
            {NOMI_REGOLE.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select aria-label="Verso" value={filtri.lato} onChange={cambia("lato")}>
            <option value="tutti">Compra e vendi</option>
            <option value="buy">Compra</option>
            <option value="sell">Vendi</option>
          </select>
          <select aria-label="Esito" value={filtri.esito} onChange={cambia("esito")}>
            <option value="tutti">Ogni esito</option>
            <option value="vinti">In guadagno</option>
            <option value="persi">In perdita o pari</option>
          </select>
        </div>
        <p className="nota">{ritardoOre > 0 ? `Le operazioni compaiono ${ritardoOre} ore dopo la chiusura.` : "Le operazioni compaiono appena chiuse."} Tocca una riga per il dettaglio.</p>
        <div className="lista">
          {elenco.length === 0 && <div className="vuoto">Nessuna operazione con questi filtri.</div>}
          {elenco.map((t) => (
            <Fragment key={t.trade_id}>
              <button type="button" className="trade" aria-expanded={aperto === t.trade_id} onClick={() => setAperto(aperto === t.trade_id ? null : t.trade_id)}>
                <span className={`verso ${t.lato === "buy" ? "compra" : "vendi"}`}>{t.lato === "buy" ? "Compra" : "Vendi"}</span>
                <span>
                  <b>{nomeRegola(t.regola)}</b>{" "}
                  <span className="tenue">
                    · {dataOra(t.chiusa)} · {t.lotti.toLocaleString("it-IT")} lotti
                  </span>
                </span>
                <span style={{ textAlign: "right" }}>
                  <b className={classeSegno(t.profitto)}>{segnoDollari(t.profitto)}</b>
                  <br />
                  <span className="tenue">{volteStop(t.r)}</span>
                </span>
              </button>
              {aperto === t.trade_id && (
                <div className="dettaglio">
                  <div>
                    <span className="tenue">Aperta</span>
                    <b>{dataOra(t.aperta)}</b>
                  </div>
                  <div>
                    <span className="tenue">Chiusa</span>
                    <b>{dataOra(t.chiusa)}</b>
                  </div>
                  <div>
                    <span className="tenue">Ingresso</span>
                    <b>{prezzo(t.prezzo_ingresso)}</b>
                  </div>
                  <div>
                    <span className="tenue">Stop</span>
                    <b>{prezzo(t.prezzo_stop)}</b>
                  </div>
                  <div>
                    <span className="tenue">Uscita</span>
                    <b>{prezzo(t.prezzo_uscita)}</b>
                  </div>
                  <div>
                    <span className="tenue">Come è uscita</span>
                    <b>{descriviUscita(t.uscite)}</b>
                  </div>
                  <div>
                    <span className="tenue">Rischio</span>
                    <b>{t.rischio_pct == null ? "—" : `${pct(t.rischio_pct)} del conto`}</b>
                  </div>
                  <div>
                    <span className="tenue">Risultato</span>
                    <b className={classeSegno(t.profitto)}>{dollari(t.profitto)}</b>
                  </div>
                  {t.prezzo_ingresso == null && <div className="in-arrivo" style={{ gridColumn: "1 / -1" }}>Ingresso, stop e uscita arrivano con la nuova fotografia del bot.</div>}
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </section>

      <section className="scheda s4">
        <h2>Per regola</h2>
        <div className="cifre">
          {NOMI_REGOLE.map((r) => {
            const sr = statistiche(perRegola(trade, r));
            return (
              <div className="cifra" key={r}>
                <span className="tenue">{r}</span>
                <span className={`medio ${classeSegno(sr.totale)}`}>{sr.trade ? segnoDollari(sr.totale) : "—"}</span>
                <span className="tenue">
                  {sr.trade} trade{sr.trade ? ` · vincenti ${pct(sr.vincenti_pct, 0)}` : ""}
                </span>
              </div>
            );
          })}
        </div>
        <h2 style={{ marginTop: 16 }}>Trade saltati</h2>
        <p className="nota" style={{ marginTop: 0 }}>
          La regola ha dato il segnale ma il bot non è entrato.
        </p>
        {saltati.length === 0 ? (
          <p className="tenue">Nessun trade saltato.</p>
        ) : (
          [...saltati].reverse().map((x) => (
            <div className="saltato" key={x.trade_id}>
              <b>
                {dataOra(x.ts)} · {nomeRegola(x.regola)}
              </b>
              <br />
              <span className="tenue">{x.motivo}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
