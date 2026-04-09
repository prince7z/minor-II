"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { WalletSync } from "@/components/wallet/wallet-sync";
import Lenis from "lenis";
import { ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.1,
      wheelMultiplier: 1,
    });

    let frameId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    };

    frameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen text-[var(--text)]">
      <WalletSync />

      {isLanding ? (
        <main className="relative z-10 min-h-screen bg-[var(--bg)]">{children}</main>
      ) : (
        <div className="relative z-10 flex">
          <Sidebar />
          <main className="min-h-screen flex-1 pb-12 pr-3 lg:pr-6">
            <Topbar />
            <section className="px-4 lg:px-8">{children}</section>
          </main>
        </div>
      )}

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(255,255,255,0.92)",
            color: "#261f3a",
            border: "1px solid rgba(118,99,184,0.18)",
            backdropFilter: "blur(14px)",
          },
        }}
      />
    </div>
  );
}
