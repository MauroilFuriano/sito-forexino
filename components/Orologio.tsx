"use client";

import { useEffect, useState } from "react";
import { FASCE } from "@/lib/regole";
import { oraRoma, orarioRoma, scartoServerRoma } from "@/lib/tempo";

const dueCifre = (h: number) => String(((h % 24) + 24) % 24).padStart(2, "0");

export default function Orologio() {
  const [adesso, setAdesso] = useState<number | null>(null);

  useEffect(() => {
    setAdesso(Date.now());
    const timer = setInterval(() => setAdesso(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const scarto = adesso == null ? -1 : scartoServerRoma(adesso);
  const fasce = FASCE.map((f) => ({ ...f, dalle: f.dalle + scarto, alle: f.alle + scarto }));
  const oraAttuale = adesso == null ? null : oraRoma(adesso);
  const aperte = oraAttuale == null ? [] : fasce.filter((f) => oraAttuale >= f.dalle && oraAttuale < f.alle);
  const prossima =
    oraAttuale == null
      ? null
      : fasce
          .filter((f) => !aperte.some((a) => a.nome === f.nome))
          .map((f) => ({ ...f, tra: (f.dalle - oraAttuale + 24) % 24 }))
          .sort((a, b) => a.tra - b.tra)[0];

  return (
    <div className="orologio">
      {fasce.map((f) => (
        <div className="riga-fascia" key={f.nome}>
          <span>
            <b>{f.nome}</b>
            <span className="tenue">
              {" "}
              {dueCifre(f.dalle)}-{dueCifre(f.alle)}
            </span>
          </span>
          <div className="pista">
            <i style={{ left: `${(Math.max(0, f.dalle) / 24) * 100}%`, width: `${((Math.min(24, f.alle) - Math.max(0, f.dalle)) / 24) * 100}%` }} />
            {oraAttuale != null && <span className="adesso" style={{ left: `${(oraAttuale / 24) * 100}%` }} />}
          </div>
        </div>
      ))}
      <div className="asse-ore">
        <span>0</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
      {adesso != null && (
        <div className="pillole">
          <span className="pillola">
            Adesso {orarioRoma(adesso)}: {aperte.length ? `${aperte.map((f) => f.nome).join(" e ")} in finestra` : "nessuna regola in finestra"}
          </span>
          {prossima && (
            <span className="pillola">
              Prossima: {prossima.nome} alle {dueCifre(prossima.dalle)}:00
            </span>
          )}
        </div>
      )}
      <p className="nota">In finestra vuol dire che la regola può entrare: spesso il bot aspetta e non apre niente.</p>
    </div>
  );
}
