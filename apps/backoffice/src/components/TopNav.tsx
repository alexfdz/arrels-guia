"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardEdit,
  LayoutDashboard,
  Printer,
  ShieldCheck,
} from "lucide-react";

export function TopNav() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Panel y Filtros", icon: LayoutDashboard },
    { href: "/partner", label: "Añadir / Actualizar", icon: ClipboardEdit },
    { href: "/print", label: "Guía PDF", icon: Printer },
    { href: "/admin", label: "Panel Arrels", icon: ShieldCheck },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-stone-200/90 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-arrels.png"
            alt="Arrels Fundació"
            className="h-9 w-auto object-contain"
          />
          <div className="border-l border-stone-300 pl-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-stone-900">
                Guía de Calle · Centro de Datos
              </span>
              <span className="hidden rounded-full bg-[#8A2003]/10 px-2 py-0.5 text-[11px] font-bold text-[#8A2003] sm:inline-block">
                #nadiedurmiendoenlacalle
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Fuente única conectada · Mapa, WhatsApp, PDF y Entidades
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-[#8A2003] text-white shadow-xs"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
