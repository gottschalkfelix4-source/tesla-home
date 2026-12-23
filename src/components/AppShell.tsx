"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, ChartNoAxesCombined, MapPinned, Route, Settings } from "lucide-react";

const NAV = [
  { href: "/", label: "Karte", icon: MapPinned },
  { href: "/trips", label: "Fahrten", icon: Route },
  { href: "/stats", label: "Werte", icon: ChartNoAxesCombined },
  { href: "/connect", label: "Tesla", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:flex lg:flex-col lg:gap-8 lg:bg-[var(--bg)] lg:px-6 lg:py-8">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--purple)] text-white shadow-lg">
            <Car size={22} />
          </div>
          <div>
            <p className="text-lg font-extrabold">Tesla Home</p>
            <p className="text-sm font-bold text-[var(--muted)]">Selbst gehostet</p>
          </div>
        </div>
        <nav className="flex flex-col gap-2">
          {NAV.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                  active ? "bg-white text-[var(--purple)] shadow-[var(--shadow)]" : "text-[var(--muted)] hover:bg-white/70"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="pb-24 lg:pb-0">{children}</div>
      <nav className="fixed inset-x-4 bottom-4 z-30 grid grid-cols-4 rounded-[28px] bg-white/95 p-2 shadow-[var(--shadow)] backdrop-blur lg:hidden">
        {NAV.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-extrabold ${
                active ? "bg-[var(--bg)] text-[var(--purple)]" : "text-[var(--muted)]"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
