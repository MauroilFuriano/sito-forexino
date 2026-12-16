"use client";

import { useEffect, useState } from "react";
import { orarioRoma, prossimoCambioGiornoServer } from "@/lib/tempo";

export default function ContoAllaRovescia() {
  const [adesso, setAdesso] = useState<number | null>(null);

  useEffect(() => {
    setAdesso(Date.now());
    const timer = setInterval(() => setAdesso(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (adesso == null) return <div className="reset">Il limite di oggi riparte a fine giornata del broker</div>;
  const reset = prossimoCambioGiornoServer(adesso);
  const minuti = Math.round((reset - adesso) / 60_000);
  return (
    <div className="reset">
      <span>Il limite di oggi riparte alle {orarioRoma(reset)}</span>
      <b>
        tra {Math.floor(minuti / 60)} h {minuti % 60} min
      </b>
    </div>
  );
}
