import type { Metadata } from "next";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradeID Arena — Верифицированный рейтинг трейдеров",
  description:
    "Первый в России рейтинг трейдеров с верифицированными результатами. Аналог FaceIT для трейдинга. Прозрачные метрики, сезонные соревнования, честная конкуренция.",
  keywords: [
    "трейдинг",
    "рейтинг трейдеров",
    "MOEX",
    "проп-трейдинг",
    "верификация",
    "TradeID",
  ],
  openGraph: {
    title: "TradeID Arena — Верифицированный рейтинг трейдеров",
    description: "Аналог FaceIT для трейдинга. Докажи, что ты лучший.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
