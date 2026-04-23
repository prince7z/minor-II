"use client";

import { WalletConnectButton } from "@/components/wallet/wallet-connect-button";
import { ActionButton } from "@/components/ui/action-button";
import { useIsClient } from "@/lib/use-is-client";
import { useWallet } from "@solana/wallet-adapter-react";
import { ArrowRight, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { connected } = useWallet();
  const router = useRouter();
  const isClient = useIsClient();
  const walletConnected = isClient && connected;

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-6xl px-6 pb-16 pt-20 lg:px-10 lg:pt-24">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <div>
          <p className="inline-flex rounded-full border border-[rgba(118,99,184,0.28)] bg-[rgba(127,97,244,0.12)] px-3 py-1 text-xs uppercase tracking-[0.14em] text-[#6b50d5]">
            Solana Devnet Lending Protocol
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight text-[#1f1932] sm:text-5xl">
            Lend, Borrow, And Manage Risk In A Real Wallet-Connected DeFi Flow
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#6f6789] sm:text-base">
            Over-collateralized lending with live wallet balances from Phantom on devnet. Earn APY as a lender, borrow
            against locked collateral, and monitor health factor in real time. Capital is at market risk in volatile
            conditions.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <WalletConnectButton
              className="!h-11 !rounded-xl !border !border-white/10 !bg-[#161226] !px-4 !text-sm !font-semibold !text-white !shadow-none"
              fallbackLabel="Connect Phantom"
            />
            <ActionButton onClick={() => router.push("/dashboard")} glow="primary" className="h-11">
              Enter Dashboard
              <ArrowRight className="h-4 w-4" />
            </ActionButton>
          </div>

          <p className="mt-3 text-xs text-[#7f749f]">
            {walletConnected
              ? "Wallet connected. Continue to dashboard to start lending or borrowing."
              : "Connect Phantom first to fetch your SOL / USDC / USDT balances."}
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-[rgba(118,99,184,0.2)] bg-white/82 p-5 lg:mt-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#6f6789]">Entry Flow</h2>
          <div className="space-y-2 text-sm text-[#41365f]">
            <p className="inline-flex items-center gap-2"><Wallet className="h-4 w-4 text-[#7a5fe8]" /> 1. Connect Phantom</p>
            <p className="inline-flex items-center gap-2"><TrendingUp className="h-4 w-4 text-[#429b79]" /> 2. Supply liquidity (SOL/USDC/USDT)</p>
            <p className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#b07c30]" /> 3. Borrow with 150%-180% collateral ratio</p>
          </div>

          <div className="mt-4 rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
            <p className="text-xs text-[#7f749f]">APY Highlights</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/80 py-2 text-[#6e54d7]">SOL 8.4%</div>
              <div className="rounded-lg border border-[rgba(73,155,118,0.3)] bg-white/80 py-2 text-[#2d8f64]">USDC 12%</div>
              <div className="rounded-lg border border-[rgba(181,130,31,0.3)] bg-white/80 py-2 text-[#a46c18]">USDT 10.2%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
