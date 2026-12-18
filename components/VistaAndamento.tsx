"use client";

import { useMemo, useState } from "react";
import type { PuntoEquity, Trade } from "@/lib/dati";
import { classeSegno, segnoDollari } from "@/lib/formato";
import { INIZIO_DEMO, NOMI_REGOLE, nomeRegola } from "@/lib/regole";
import { curvaSaldo, risultatiPer, storiaConto } from "@/lib/statistiche";
import Grafico from "./Grafico";

const MESI = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];
const giornoBreve = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export default function VistaAndamento({ trade, equity }: { trade: Trade[]; equity: PuntoEquity[] }) {
  const [regola, setRegola] = useState("tutte");
  const [curva, setCurva] = useState<"saldo" | "equity">(equity.length >= 2 ? "equity" : "saldo");

  const scelti = useMemo(() => (regola === "tutte" ? trade : trade.filter((t) => nomeRegola(t.regola) === regola)), [trade, regola]);
  const saldo = useMemo(() => curvaSaldo(scelti), [scelti]);
  const giorni = useMemo(() => new Map(risultatiPer(scelti, "giorno")), [scelti]);
  const settimane = useMemo(() => risultatiPer(scelti, "settimana").slice(-10), [scelti]);
  const mesi = useMemo(() => risultatiPer(scelti, "mese"), [scelti]);
  const maxSettimana = Math.max(1, ...settimane.map(([, v]) => Math.abs(v)));

  const ultimoMese = mesi.length ? mesi[mesi.length - 1][0] : INIZIO_DEMO.slice(0, 7);
  const elencoMesi = useMemo(() => {
    const elenco: string[] = [];
    const [annoInizio, meseInizio] = INIZIO_DEMO.slice(0, 7).split("-").map(Number);
    for (
      const giorno = new Date(Date.UTC(annoInizio, meseInizio - 1, 1));
      giorno.toISOString().slice(0, 7) <= ultimoMese;
      giorno.setUTCMonth(giorno.getUTCMonth() + 1)
    ) {
      elenco.push(giorno.toISOString().slice(0, 7));
    }
    return elenco;
  }, [ultimoMese]);
  const [indiceMese, setIndiceMese] = useState<number | null>(null);
  const posizioneMese = Math.min(indiceMese ?? elencoMesi.length - 1, elencoMesi.length - 1);
  const meseCorrente = elencoMesi[posizioneMese] ?? ultimoMese;
  const totaleMese = mesi.find(([m]) => m === meseCorrente)?.[1];
  const [anno, mese] = meseCorrente.split("-").map(Number);
  const vuoti = (new Date(Date.UTC(anno, mese - 1, 1)).getUTCDay() + 6) % 7;
  const giorniMese = new Date(Date.UTC(anno, mese, 0)).getUTCDate();
  const serie = curva === "equity" && regola === "tutte" ? storiaConto(saldo, equity) : saldo;

  return (
    <div className="griglia">
      <section className="scheda s12">
        <div className="saldo">
          <h2>{curva === "equity" && regola === "tutte" ? "Equity e calo dal massimo" : "Saldo dai trade chiusi e calo dal massimo"}</h2>
          <div className="filtri">
            <select aria-label="Regola" value={regola} onChange={(e) => setRegola(e.target.value)}>
              <option value="tutte">Tutte le regole</option>
              {NOMI_REGOLE.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              aria-label="Curva"
              value={curva}
              onChange={(e) => setCurva(e.target.value as "saldo" | "equity")}
              disabled={regola !== "tutte"}
            >
              <option value="saldo">Saldo dai trade</option>
              <option value="equity">Equity del conto</option>
            </select>
          </div>
        </div>
        <Grafico serie={serie} conCalo etichetta="Andamento del conto e calo dal massimo" />
        <p className="nota">
          Il saldo parte da 2.000 $ all&apos;inizio della demo e somma i trade chiusi. L&apos;equity del conto usa il saldo dei trade fino a
          quando il sito ha iniziato a registrarla, poi l&apos;equity vera ogni 15 minuti, con le posizioni aperte. Con una regola scelta si
          vede solo il saldo dei suoi trade.
        </p>
      </section>

      <section className="scheda s6">
        <div className="mese-testa">
          <button type="button" aria-label="Mese precedente" disabled={posizioneMese <= 0} onClick={() => setIndiceMese(posizioneMese - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <div className="mese-titolo">
            <h2>
              {MESI[mese - 1]} {anno}
            </h2>
            <span className="tenue">
              in dollari
              {totaleMese != null && (
                <>
                  {" · "}
                  <b className={classeSegno(totaleMese)}>{segnoDollari(totaleMese)}</b>
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            aria-label="Mese successivo"
            disabled={posizioneMese >= elencoMesi.length - 1}
            onClick={() => setIndiceMese(posizioneMese + 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="mese">
          {["L", "M", "M", "G", "V", "S", "D"].map((g, i) => (
            <span className="intestazione" key={i}>
              {g}
            </span>
          ))}
          {Array.from({ length: vuoti }, (_, i) => (
            <span key={`v${i}`} />
          ))}
          {Array.from({ length: giorniMese }, (_, i) => {
            const chiave = `${meseCorrente}-${String(i + 1).padStart(2, "0")}`;
            const risultato = giorni.get(chiave);
            return (
              <div key={chiave} className={`giorno ${risultato == null ? "" : risultato >= 0 ? "su" : "giu"}`}>
                <b>{i + 1}</b>
                {risultato != null && <span className={classeSegno(risultato)}>{Math.round(risultato)}</span>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="scheda s6">
        <h2>Settimana per settimana</h2>
        {settimane.length === 0 ? (
          <p className="tenue">Nessun trade con questi filtri.</p>
        ) : (
          <div className="barre">
            {settimane.map(([lunedi, v]) => (
              <div className="barra-doppia" key={lunedi}>
                <span className="tenue">dal {giornoBreve(lunedi)}</span>
                <div className="binario">
                  <i
                    style={{
                      left: `${v >= 0 ? 50 : 50 - (Math.abs(v) / maxSettimana) * 50}%`,
                      width: `${(Math.abs(v) / maxSettimana) * 50}%`,
                      background: v >= 0 ? "var(--acc)" : "var(--neg)",
                    }}
                  />
                </div>
                <b className={classeSegno(v)}>{Math.round(v)} $</b>
              </div>
            ))}
          </div>
        )}
        <h2 style={{ marginTop: 14 }}>Mese per mese</h2>
        <div className="cifre">
          {mesi.map(([m, v]) => (
            <div className="cifra" key={m}>
              <span className="tenue">
                {MESI[Number(m.slice(5)) - 1]} {m.slice(0, 4)}
              </span>
              <span className={`medio ${classeSegno(v)}`}>{segnoDollari(v)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
