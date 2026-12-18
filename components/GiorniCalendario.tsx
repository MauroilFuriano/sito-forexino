"use client";

import { useEffect, useState } from "react";
import type { Evento } from "@/lib/dati";
import { classeSegno, ora } from "@/lib/formato";
import { IMPATTO, sorpresa } from "@/lib/mercato";
import { giornoRoma } from "@/lib/tempo";

export type GiornoCalendario = { chiave: string; nome: string; breve: string; eventi: Evento[] };

const CHIAVE_FED = /fomc|federal funds|fed chair|powell/i;
const eventoChiave = (e: Evento) => (e.impatto === 3 && e.valuta === "USD") || CHIAVE_FED.test(e.titolo);

function giornoDiPartenza(giorni: GiornoCalendario[], oggi: string) {
  const passati = giorni.filter((g) => g.chiave <= oggi);
  return (passati.length ? passati[passati.length - 1] : giorni[0])?.chiave ?? oggi;
}

function RigaEvento({ e, adesso }: { e: Evento; adesso: number }) {
  const s = sorpresa(e);
  const passato = Date.parse(e.time) < adesso;
  return (
    <div className="evento">
      <span className="tenue">{ora(e.time)}</span>
      <span className={`impatto i${e.impatto}`} title={`Impatto ${IMPATTO[e.impatto] ?? e.impatto}`} />
      <span>
        {e.titolo} <span className="tenue">{e.valuta}</span>
      </span>
      <div className="numeri">
        <span>
          Previsto<b>{e.previsione || "—"}</b>
        </span>
        <span>
          Precedente<b>{e.precedente || "—"}</b>
        </span>
        <span>
          Uscito<b>{e.uscito ? e.uscito : passato && e.cercato ? <span className="in-arrivo">in attesa</span> : "—"}</b>
        </span>
        {s && (
          <span>
            Sorpresa<b className={classeSegno(s.valore)}>{s.testo}</b>
          </span>
        )}
      </div>
    </div>
  );
}

export default function GiorniCalendario({
  giorni,
  oggi,
  adessoServer,
}: {
  giorni: GiornoCalendario[];
  oggi: string;
  adessoServer: number;
}) {
  const [scelto, setScelto] = useState(() => giornoDiPartenza(giorni, oggi));
  const [adesso, setAdesso] = useState(adessoServer);
  const [oggiVero, setOggiVero] = useState(oggi);

  useEffect(() => {
    const istante = Date.now();
    setAdesso(istante);
    // La pagina puo' essere stata preparata ieri sera: il giorno giusto e' quello del browser
    const oggiBrowser = giornoRoma(istante);
    setOggiVero(oggiBrowser);
    if (oggiBrowser !== oggi) setScelto(giornoDiPartenza(giorni, oggiBrowser));
  }, [giorni, oggi]);

  const eventiChiave = giorni.flatMap((g) => g.eventi.filter(eventoChiave).map((e) => ({ e, giorno: g })));
  const giorno = giorni.find((g) => g.chiave === scelto) ?? giorni[0];

  return (
    <>
      {eventiChiave.length > 0 && (
        <div className="da-non-perdere">
          <h3>Da non perdere questa settimana</h3>
          {eventiChiave.map(({ e, giorno: g }) => (
            <button type="button" key={`${e.time}${e.titolo}`} onClick={() => setScelto(g.chiave)} aria-pressed={g.chiave === scelto}>
              <span className="tenue">
                {g.breve} {ora(e.time)}
              </span>
              <span>{e.titolo}</span>
              <b className={e.uscito ? "" : "tenue"}>{e.uscito ?? e.previsione ?? "—"}</b>
            </button>
          ))}
        </div>
      )}

      <div className="periodi giorni-scelta" role="group" aria-label="Giorno">
        {giorni.map((g) => (
          <button key={g.chiave} type="button" aria-pressed={g.chiave === scelto} onClick={() => setScelto(g.chiave)}>
            {g.breve}
            {g.chiave === oggiVero && <span className="punto-oggi" aria-label="oggi" />}
          </button>
        ))}
      </div>

      {giorno && (
        <div className="giorno-cal">
          <h3>{giorno.nome}</h3>
          {giorno.eventi.map((e) => (
            <RigaEvento key={`${e.time}${e.titolo}`} e={e} adesso={adesso} />
          ))}
        </div>
      )}
    </>
  );
}
