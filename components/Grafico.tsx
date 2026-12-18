"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PuntoEquity } from "@/lib/dati";
import { classeSegno, dataOra, dollari, pct, segnoDollari } from "@/lib/formato";
import { caloDalMassimo } from "@/lib/statistiche";

const PERIODI = { settimana: ["Settimana", 7], mese: ["Mese", 30], anno: ["Anno", 365], tutto: ["Tutto", Infinity] } as const;
type Periodo = keyof typeof PERIODI;

const ALTEZZA = 220;
const ALTEZZA_CALO = 72;
const MARGINE = 6;

type Props = { serie: PuntoEquity[]; conCalo?: boolean; iniziale?: Periodo; etichetta: string };

export default function Grafico({ serie, conCalo = false, iniziale = "tutto", etichetta }: Props) {
  const [periodo, setPeriodo] = useState<Periodo>(iniziale);
  const [larghezza, setLarghezza] = useState(640);
  const [indice, setIndice] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const osservatore = new ResizeObserver(([voce]) => setLarghezza(Math.max(200, voce.contentRect.width)));
    osservatore.observe(svg);
    return () => osservatore.disconnect();
  }, []);

  const visibili = useMemo(() => {
    if (serie.length === 0) return serie;
    const giorni = PERIODI[periodo][1];
    const da = serie[serie.length - 1].t - giorni * 86_400_000;
    const primo = serie.findIndex((p) => p.t >= da);
    // Il punto appena prima della finestra da' il valore di partenza del periodo
    const dentro = primo < 0 ? [] : serie.slice(Math.max(0, primo - 1));
    return dentro.length >= 2 ? dentro : serie.slice(-2);
  }, [serie, periodo]);

  const calo = useMemo(() => caloDalMassimo(visibili), [visibili]);
  const altezzaTotale = ALTEZZA + (conCalo ? ALTEZZA_CALO : 0);

  if (serie.length < 2) {
    return <div className="vuoto">La curva compare dopo i primi dati del bot.</div>;
  }

  const valori = visibili.map((p) => p.v);
  const minimo = Math.min(...valori);
  const massimo = Math.max(...valori);
  const ampiezza = massimo - minimo || 1;
  const t0 = visibili[0].t;
  const durata = visibili[visibili.length - 1].t - t0 || 1;
  const x = (t: number) => MARGINE + ((t - t0) / durata) * (larghezza - 2 * MARGINE);
  const y = (v: number) => MARGINE + 14 + (1 - (v - minimo) / ampiezza) * (ALTEZZA - 44);
  const linea = visibili.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const fondo = ALTEZZA - 24;
  const caloMax = Math.max(...calo, 0.5);
  const yCalo = (c: number) => ALTEZZA + 16 + (c / caloMax) * (ALTEZZA_CALO - 22);
  const areaCalo = `M${x(t0)},${ALTEZZA + 16}` + visibili.map((p, i) => `L${x(p.t).toFixed(1)},${yCalo(calo[i]).toFixed(1)}`).join("") + `L${x(visibili[visibili.length - 1].t)},${ALTEZZA + 16}Z`;

  function muovi(clientX: number) {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const t = t0 + ((clientX - box.left - MARGINE) / (larghezza - 2 * MARGINE)) * durata;
    let migliore = 0;
    for (let i = 1; i < visibili.length; i++) if (Math.abs(visibili[i].t - t) < Math.abs(visibili[migliore].t - t)) migliore = i;
    setIndice(migliore);
  }

  const scelto = indice != null && indice < visibili.length ? visibili[indice] : null;
  const partenza = visibili[0]?.v ?? 0;
  const variazione = (visibili[visibili.length - 1]?.v ?? 0) - partenza;

  return (
    <div className="grafico">
      <div className="periodi" role="group" aria-label="Periodo del grafico">
        {(Object.keys(PERIODI) as Periodo[]).map((p) => (
          <button key={p} type="button" aria-pressed={p === periodo} onClick={() => { setPeriodo(p); setIndice(null); }}>
            {PERIODI[p][0]}
          </button>
        ))}
      </div>
      {visibili.length >= 2 && (
        <p className="nel-periodo">
          {periodo === "tutto" ? "Dall'inizio" : `Nell'ultim${periodo === "settimana" ? "a settimana" : periodo === "mese" ? "o mese" : "o anno"}`}:{" "}
          <b className={classeSegno(variazione)}>
            {segnoDollari(variazione)} ({pct(partenza ? (variazione / partenza) * 100 : 0)})
          </b>
        </p>
      )}
      <div className="tela">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${larghezza} ${altezzaTotale}`}
          height={altezzaTotale}
          role="img"
          aria-label={etichetta}
          onPointerMove={(e) => muovi(e.clientX)}
          onPointerDown={(e) => muovi(e.clientX)}
          onPointerLeave={() => setIndice(null)}
        >
          <defs>
            <linearGradient id="riempimento" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--acc)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--acc)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((f) => {
            const v = massimo - f * ampiezza;
            return (
              <g key={f}>
                <line x1={0} x2={larghezza} y1={y(v)} y2={y(v)} stroke="var(--linea)" />
                <text x={larghezza - 4} y={y(v) - 5} textAnchor="end" className="asse">
                  {Math.round(v).toLocaleString("it-IT", { useGrouping: "always" } as Intl.NumberFormatOptions)} $
                </text>
              </g>
            );
          })}
          <path d={`${linea}L${x(visibili[visibili.length - 1].t)},${fondo}L${x(t0)},${fondo}Z`} fill="url(#riempimento)" />
          <path d={linea} fill="none" stroke="var(--acc)" strokeWidth={2} />
          {conCalo && (
            <>
              <text x={4} y={ALTEZZA + 10} className="asse">
                Calo dal massimo · al peggio {pct(Math.max(...calo))}
              </text>
              <path d={areaCalo} fill="var(--neg-fondo)" stroke="var(--neg)" strokeWidth={1} />
            </>
          )}
          {scelto && (
            <>
              <line x1={x(scelto.t)} x2={x(scelto.t)} y1={0} y2={altezzaTotale} stroke="var(--tenue)" strokeDasharray="3 3" />
              <circle cx={x(scelto.t)} cy={y(scelto.v)} r={4} fill="var(--acc)" />
            </>
          )}
        </svg>
        {scelto && indice != null && (
          <div className="suggerimento" style={{ left: Math.min(Math.max(0, x(scelto.t) - 70), larghezza - 150) }}>
            <b>{dollari(scelto.v)}</b>
            <span>
              {dataOra(scelto.t)} · calo {pct(calo[indice])}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
