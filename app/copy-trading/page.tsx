import type { Metadata } from "next";
import Icona from "@/components/Icona";
import Testata from "@/components/Testata";

export const dynamic = "force-static";
export const revalidate = 60;
export const metadata: Metadata = { title: "Copy trading" };

export default function CopyTrading() {
  return (
    <>
      <Testata titolo="Copy trading" />
      <section className="scheda" style={{ alignItems: "center", textAlign: "center", padding: "48px 18px" }}>
        <Icona nome="copy" />
        <h2>In arrivo</h2>
        <p className="tenue" style={{ margin: 0 }}>
          Dopo la demo e il passaggio al conto reale.
        </p>
      </section>
    </>
  );
}
