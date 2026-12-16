"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRINCIPALI, SECONDARIE, type Sezione } from "@/lib/sezioni";
import Icona from "./Icona";

const attiva = (percorso: string, href: string) => (href === "/" ? percorso === "/" : percorso.startsWith(href));

export default function Menu() {
  const percorso = usePathname();
  const inAltro = percorso === "/altro" || SECONDARIE.some((s) => attiva(percorso, s.href));
  const link = (s: Sezione, accesa = attiva(percorso, s.href)) => (
    <Link key={s.href} href={s.href} aria-current={accesa ? "page" : undefined}>
      <Icona nome={s.icona} />
      <span>{s.nome}</span>
    </Link>
  );

  return (
    <>
      <aside className="lato" aria-label="Sezioni">
        <Link href="/" className="marchio">
          <span className="logo" />
          Bot oro
        </Link>
        {PRINCIPALI.map((s) => link(s))}
        <span className="separatore" />
        {SECONDARIE.map((s) => link(s))}
      </aside>
      <nav className="basso" aria-label="Sezioni">
        {PRINCIPALI.map((s) => link(s))}
        {link({ href: "/altro", nome: "Altro", icona: "altro" }, inAltro)}
      </nav>
    </>
  );
}
