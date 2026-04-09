"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";
import { ArrowRightLeft, HandCoins, LayoutDashboard, Repeat, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/lend", label: "Lend", icon: HandCoins },
  { href: "/borrow", label: "Borrow", icon: ArrowRightLeft },
  { href: "/repay", label: "Repay", icon: Repeat },
];

export function Sidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={cn(
        "group relative z-20 m-4 h-[calc(100vh-2rem)] overflow-hidden rounded-2xl border border-[rgba(118,99,184,0.2)] bg-white/80 backdrop-blur-xl transition-all duration-300",
        expanded ? "w-56" : "w-20",
      )}
    >
      <div className="flex h-full flex-col px-3 py-4">
        <div className="mb-6 flex h-11 items-center gap-3 rounded-xl border border-[rgba(118,99,184,0.2)] bg-white/70 px-3">
          <div className="grid h-6 w-6 place-content-center rounded-md bg-[#7b62ea] text-[10px] font-black text-white">
            D
          </div>
          <div className={cn("overflow-hidden whitespace-nowrap transition-all", expanded ? "max-w-[140px] opacity-100" : "max-w-0 opacity-0")}>
            <p className="text-sm font-semibold text-[#261f3a]">DeFi Terminal</p>
          </div>
        </div>

        <Tooltip.Provider delayDuration={120}>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Tooltip.Root key={item.href}>
                  <Tooltip.Trigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition",
                        active
                          ? "bg-[#eee8ff] text-[#221c34]"
                          : "text-[#6f6789] hover:bg-white/65 hover:text-[#221c34]",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className={cn("overflow-hidden whitespace-nowrap transition-all", expanded ? "max-w-[120px] opacity-100" : "max-w-0 opacity-0")}>{item.label}</span>
                    </Link>
                  </Tooltip.Trigger>
                  {!expanded ? (
                    <Tooltip.Portal>
                      <Tooltip.Content
                        side="right"
                        sideOffset={10}
                        className="rounded-md border border-[rgba(118,99,184,0.2)] bg-white/95 px-2.5 py-1.5 text-xs text-[#2c2542] shadow-[0_10px_30px_rgba(37,20,76,0.16)] backdrop-blur-lg"
                      >
                        {item.label}
                        <Tooltip.Arrow className="fill-white" />
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  ) : null}
                </Tooltip.Root>
              );
            })}
          </nav>
        </Tooltip.Provider>

        <div className="mt-auto rounded-xl border border-[rgba(118,99,184,0.2)] bg-white/65 p-3">
          <div className="flex items-center gap-3 text-[#6f6789]">
            <Search className="h-4 w-4 shrink-0" />
            <p className={cn("overflow-hidden text-xs transition-all", expanded ? "max-w-[110px] opacity-100" : "max-w-0 opacity-0")}>Press / to search</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
