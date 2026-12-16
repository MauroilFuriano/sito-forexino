import { leggiFotografia } from "@/lib/dati";
import { eta } from "@/lib/formato";

const MAX_ETA_S = 300;

export default async function Testata({ titolo, sotto }: { titolo: string; sotto?: string }) {
  const conto = (await leggiFotografia())?.conto;
  const ultimo = conto?.ts != null ? conto.ts * 1000 : null;
  const adesso = Date.now();
  const vivo = ultimo != null && adesso - ultimo < MAX_ETA_S * 1000;
  const stato = !conto ? "In attesa" : !vivo ? "Nessun segnale" : conto.stato === "ATTIVO" ? "Attivo" : conto.stato === "PAUSA" ? "In pausa" : "Fermo";
  const classe = vivo && conto?.stato === "ATTIVO" ? "" : conto?.stato === "HALT" ? "fermo" : "spento";

  return (
    <div className="testata">
      <div>
        <p className="sotto">{sotto ?? "Oro (XAUUSD) · conto demo da 2.000 $"}</p>
        <h1>{titolo}</h1>
      </div>
      <div className="stato">
        <span className={`punto ${classe}`} />
        <b>{stato}</b>
        <span className="tenue">{eta(ultimo, adesso)}</span>
      </div>
    </div>
  );
}
