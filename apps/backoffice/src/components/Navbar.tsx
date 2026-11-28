"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, Map, Printer, Send, ShieldCheck } from "lucide-react";

interface NavbarProps {
  pendingCount?: number;
}

export default function Navbar({ pendingCount }: NavbarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/admin",
      label: "Equipo Interno (Back Office)",
      short: "Back Office",
      icon: ShieldCheck,
      badge: pendingCount,
    },
    {
      href: "/",
      label: "Guía Digital & Mapa",
      short: "Mapa Público",
      icon: Map,
    },
    {
      href: "/print",
      label: "Guía Imprimible (PDF)",
      short: "Imprimir PDF",
      icon: Printer,
    },
    {
      href: "/submit",
      label: "Formulario Entidades",
      short: "Entidades",
      icon: Send,
    },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#dfd3c3] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/admin" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-arrels.png"
            alt="Arrels Fundació"
            className="h-9 w-auto object-contain"
          />
          <div className="hidden sm:block leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-[#1c1917]">
                Guía de Calle · Barcelona
              </span>
              <span className="rounded bg-[#8a2003] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Hack the Map
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#8a2003]">
              #nadiedurmiendoenlacalle
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                  active
                    ? "bg-[#8a2003] text-white shadow-sm"
                    : "text-[#44403c] hover:bg-[#f5efe6] hover:text-[#1c1917]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">{item.label}</span>
                <span className="lg:hidden">{item.short}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={`ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      active
                        ? "bg-white text-[#8a2003]"
                        : "bg-[#8a2003] text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
          <ClipboardCheck className="h-3.5 w-3.5" />
          Fuente única sincronizada
        </div>
      </div>
    </header>
  );
}
