"use client";

import { PageTransition } from "@/components/motion/page-transition";
import { ActionButton } from "@/components/ui/action-button";
import { GlassCard } from "@/components/ui/glass-card";
import { SliderInput } from "@/components/ui/slider-input";
import { WalletRequired } from "@/components/wallet/wallet-required";
import { toUsd } from "@/lib/defi";
import { useAppStore } from "@/store/useAppStore";
import { useWallet } from "@solana/wallet-adapter-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function RepayPage() {
  const { connected } = useWallet();
  const { borrowed, borrowInterest, collateralLocked, walletBalances, repay } = useAppStore();

  const totalDue = useMemo(() => borrowed + borrowInterest, [borrowed, borrowInterest]);
  const [amount, setAmount] = useState(0);
  const repayMaxNow = Math.max(0, Math.floor(Math.min(walletBalances.USDC, totalDue)));
  const repaySliderMax = repayMaxNow > 0 ? repayMaxNow : Math.max(100, Math.ceil(amount));

  if (!connected) {
    return <WalletRequired />;
  }

  const onRepay = () => {
    const result = repay(amount);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
  };

  const lockedUsd = toUsd("SOL", collateralLocked.SOL) + toUsd("USDC", collateralLocked.USDC);

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl">
        <GlassCard>
          <h1 className="text-2xl font-semibold text-[#221c34]">Repay Debt</h1>
          <p className="mt-2 text-sm text-[#7f749f]">Repay principal plus interest. Collateral unlocks automatically as debt is reduced.</p>

          <div className="mt-6 space-y-4">
            <SliderInput
              label="Repay Amount"
              value={amount}
              min={0}
              max={repaySliderMax}
              onChange={(value) => setAmount(Math.min(repaySliderMax, Math.max(0, value)))}
              suffix="USDC"
            />

            <p className="text-[11px] text-[#7f749f]">
              {repayMaxNow > 0
                ? `Repayable right now: ${repayMaxNow.toFixed(0)} USDC.`
                : "No active repayable amount yet. Connect wallet and open a borrow position to repay."}
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setAmount(+Math.min(walletBalances.USDC, totalDue).toFixed(2))}
                className="rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/72 px-3 py-1 text-xs text-[#4f456f] hover:bg-white"
              >
                Use Max
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Principal</p>
                <p className="mt-1 text-lg font-semibold text-[#221c34]">${borrowed.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Accrued Interest</p>
                <p className="mt-1 text-lg font-semibold text-[#b77b2e]">${borrowInterest.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Total Due</p>
                <p className="mt-1 text-lg font-semibold text-[#6d53d6]">${totalDue.toFixed(2)}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Wallet USDC</p>
                <p className="mt-1 text-lg font-semibold text-[#221c34]">${walletBalances.USDC.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Locked Collateral</p>
                <p className="mt-1 text-lg font-semibold text-[#221c34]">${lockedUsd.toFixed(2)}</p>
              </div>
            </div>

            <p className="text-xs text-[#7f749f]">
              Repayment formula: Total = Borrowed + Interest. Full repayment unlocks all collateral.
            </p>

            <ActionButton className="w-full justify-center" glow="success" onClick={onRepay}>
              Confirm Repayment
            </ActionButton>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
}
