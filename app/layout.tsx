import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "RITMO", description: "Comece pelo próximo passo." };
export const viewport: Viewport = { themeColor: "#19324A" };

/** Documento raiz: centraliza a experiência mobile em telas grandes. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body><div className="phone">{children}</div></body>
    </html>
  );
}
