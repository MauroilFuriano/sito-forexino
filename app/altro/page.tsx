import type { Metadata } from "next";
import Link from "next/link";
import Icona from "@/components/Icona";
import Testata from "@/components/Testata";
import { SECONDARIE } from "@/lib/sezioni";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Altro" };

export default function Altro() {
  return (
    <>
      <Testata titolo="Altro" />
      <nav className="altro" aria-label="Altre sezioni">
        {SECONDARIE.map((s) => (
          <Link key={s.href} href={s.href}>
            <Icona nome={s.icona} />
            {s.nome}
          </Link>
        ))}
      </nav>
    </>
  );
}
