"use client";

import { type ReactNode, useState } from "react";

export default function SchedeCalendario({ calendario, notizie }: { calendario: ReactNode; notizie: ReactNode }) {
  const [scheda, setScheda] = useState<"calendario" | "notizie">("calendario");

  return (
    <>
      <div className="periodi schede-telefono" role="tablist" aria-label="Sezione">
        <button
          type="button"
          role="tab"
          aria-selected={scheda === "calendario"}
          aria-pressed={scheda === "calendario"}
          onClick={() => setScheda("calendario")}
        >
          Calendario
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scheda === "notizie"}
          aria-pressed={scheda === "notizie"}
          onClick={() => setScheda("notizie")}
        >
          Notizie e sentiment
        </button>
      </div>
      <div className="griglia" data-scheda={scheda}>
        {calendario}
        {notizie}
      </div>
    </>
  );
}
