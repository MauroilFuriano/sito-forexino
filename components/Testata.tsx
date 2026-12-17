import { leggiFotografia } from "@/lib/dati";
import StatoBot from "./StatoBot";

export default async function Testata({ titolo, sotto }: { titolo: string; sotto?: string }) {
  const conto = (await leggiFotografia())?.conto;

  return (
    <div className="testata">
      <div>
        <p className="sotto">{sotto ?? "Oro (XAUUSD) · conto demo da 2.000 $"}</p>
        <h1>{titolo}</h1>
      </div>
      <StatoBot ultimo={conto?.ts != null ? conto.ts * 1000 : null} statoConto={conto ? (conto.stato ?? "") : null} />
    </div>
  );
}
