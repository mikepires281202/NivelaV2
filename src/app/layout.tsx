import type { Metadata } from "next";
import {
  Instrument_Sans,
  Inter,
  Red_Hat_Mono,
  Wix_Madefor_Display,
} from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

const wixMadefor = Wix_Madefor_Display({
  variable: "--font-wix-madefor",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "NIVELA — Gestão de Estoque e Operações",
  description:
    "Plataforma SaaS de controle de estoque, mercadorias, movimentações auditáveis e fornecedores.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${wixMadefor.variable} ${instrumentSans.variable} ${redHatMono.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background text-on-background font-body antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
