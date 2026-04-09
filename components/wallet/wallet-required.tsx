"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Lock } from "lucide-react";
import Link from "next/link";

export function WalletRequired() {
  return (
    <div className="mx-auto max-w-2xl pt-12">
      <GlassCard>
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/75 p-2">
            <Lock className="h-4 w-4 text-[#7b60e9]" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#221c34]">Connect Phantom On Devnet</h2>
            <p className="mt-1 text-sm text-[#6f6789]">
              Start from the landing page, connect wallet, then return to continue lend / borrow / repay flows with real balances.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/80 px-3 py-1.5 text-sm text-[#2b2441] hover:bg-white"
            >
              Go To Landing
            </Link>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
