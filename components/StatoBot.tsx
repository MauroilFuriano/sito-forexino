"use client";

import { eta } from "@/lib/formato";
import { useAdesso } from "./Adesso";

const MAX_ETA_S = 300;

export default function StatoBot({ ultimo, statoConto }: { ultimo: number | null; statoConto: string | null }) {
  const adesso = useAdesso(5_000);
  // Prima del montaggio l'ora del browser non c'e': si mostra lo stato senza l'eta', come se il segnale fosse vivo
  const vivo = ultimo != null && (adesso == null || adesso - ultimo < MAX_ETA_S * 1000);
  const stato = statoConto == null ? "In attesa" : !vivo ? "Nessun segnale" : statoConto === "ATTIVO" ? "Attivo" : statoConto === "PAUSA" ? "In pausa" : "Fermo";
  const classe = vivo && statoConto === "ATTIVO" ? "" : statoConto === "HALT" ? "fermo" : "spento";

  return (
    <div className="stato">
      <span className={`punto ${classe}`} />
      <b>{stato}</b>
      {adesso != null && <span className="tenue">{eta(ultimo, adesso)}</span>}
    </div>
  );
}
