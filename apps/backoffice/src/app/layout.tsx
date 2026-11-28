import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arrels Data Hub — Automated Street Guide Processing & Filtration",
  description:
    "Single source of truth, automated 5-gate triage, and policy-aware filtration API for Arrels Fundació's Barcelona Street Guide (#nadiedurmiendoenlacalle).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#FAF8F6] text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
