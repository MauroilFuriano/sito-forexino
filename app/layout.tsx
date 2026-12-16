import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Menu from "@/components/Menu";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Bot oro", template: "%s · Bot oro" },
  description: "Il bot di trading sull'oro dal vivo su conto demo: andamento, operazioni, calendario economico e rischi.",
  appleWebApp: { capable: true, title: "Bot oro", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#080d10", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={sans.variable}>
      <body>
        <div className="app">
          <Menu />
          <div className="colonna">
            <main>{children}</main>
            <footer>
              Conto demo, soldi virtuali. I trade compaiono 24 ore dopo la chiusura. I CFD sono strumenti complessi e
              comportano un alto rischio di perdere denaro rapidamente a causa della leva: la maggior parte dei piccoli
              investitori perde denaro. Niente su questo sito è un consiglio di investimento.
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
