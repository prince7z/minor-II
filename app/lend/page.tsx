"use client";

import { PageTransition } from "@/components/motion/page-transition";
import { ActionButton } from "@/components/ui/action-button";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { GlassCard } from "@/components/ui/glass-card";
import { SliderInput } from "@/components/ui/slider-input";
import { WalletRequired } from "@/components/wallet/wallet-required";
import { ACCEPTED_LENDING_TOKENS, TokenSymbol, TOKEN_META } from "@/lib/defi";
import { useAppStore } from "@/store/useAppStore";
import { useWallet } from "@solana/wallet-adapter-react";
import { Coins, Sparkles, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function LendPage() {
  const { connected } = useWallet();
  const { walletBalances, supplied, lend, withdraw } = useAppStore();

  const [amount, setAmount] = useState(120);
  const [token, setToken] = useState<TokenSymbol>("USDC");
  const [isSupplying, setIsSupplying] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const apy = TOKEN_META[token].lendApy;
  const available = walletBalances[token];
  const suppliedAmount = supplied[token];
  const lendSliderMax = Math.max(100, Math.ceil(Math.max(available, suppliedAmount, amount, 1)));

  const estimatedDaily = useMemo(() => amount * (apy / 100 / 365), [amount, apy]);
  const estimatedMonthly = estimatedDaily * 30;

  if (!connected) {
    return <WalletRequired />;
  }

  const onSupply = async () => {
    setIsSupplying(true);
    await new Promise((resolve) => window.setTimeout(resolve, 900));

    const result = lend(token, amount);
    if (!result.ok) {
      toast.error(result.message);
      setIsSupplying(false);
      return;
    }

    toast.success(result.message);
    setIsSupplying(false);
  };

  const onWithdraw = async () => {
    setIsWithdrawing(true);
    await new Promise((resolve) => window.setTimeout(resolve, 700));

    const result = withdraw(token, amount);
    if (!result.ok) {
      toast.error(result.message);
      setIsWithdrawing(false);
      return;
    }

    toast.success(result.message);
    setIsWithdrawing(false);
  };

  return (
    <PageTransition>
      <div className="grid gap-5 xl:grid-cols-2">
        <GlassCard>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#7f749f]">Lend Panel</p>
              <h1 className="mt-1 text-2xl font-semibold text-[#221c34]">Supply Liquidity</h1>
            </div>
            <Sparkles className="h-5 w-5 text-[#7a5fe8]" />
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-[#6f6789]">Token</label>
              <select
                value={token}
                onChange={(event) => setToken(event.target.value as TokenSymbol)}
                className="h-11 w-full rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 text-sm text-[#221c34] outline-none"
              >
                {ACCEPTED_LENDING_TOKENS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <SliderInput
              label="Amount"
              value={amount}
              min={1}
              max={lendSliderMax}
              onChange={(value) => setAmount(Math.max(1, value))}
              suffix={token}
            />

            <div className="flex flex-wrap gap-2">
              {[25, 50, 100].map((quick) => (
                <button
                  key={quick}
                  onClick={() => {
                    const quickBase = available > 0 ? available : lendSliderMax;
                    setAmount(Math.max(1, Math.round((quickBase * quick) / 100)));
                  }}
                  className="rounded-full border border-[rgba(118,99,184,0.2)] bg-white/72 px-3 py-1 text-xs text-[#6f6789] hover:text-[#221c34]"
                >
                  {quick === 100 ? "MAX" : `${quick}%`}
                </button>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <ActionButton glow="success" onClick={onSupply} isLoading={isSupplying} className="w-full justify-center">
                Supply Liquidity
              </ActionButton>
              <ActionButton glow="primary" onClick={onWithdraw} isLoading={isWithdrawing} className="w-full justify-center">
                Withdraw Position
              </ActionButton>
            </div>

            <div className="grid gap-2 text-xs text-[#6f6789] sm:grid-cols-2">
              <div className="rounded-lg border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 py-2">Wallet: {available.toFixed(4)} {token}</div>
              <div className="rounded-lg border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 py-2">Supplied: {suppliedAmount.toFixed(4)} {token}</div>
            </div>
          </div>
        </GlassCard>

        <div className="space-y-5">
          <GlassCard>
            <div className="mb-4 flex items-center gap-2 text-[#6f6789]">
              <TrendingUp className="h-4 w-4 text-[#2f8d63]" />
              Interest Calculation Preview
            </div>

            <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3 text-xs text-[#7f749f]">
              Interest = (Amount × APY × Time) / 100
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-4">
                <p className="text-xs text-[#7f749f]">Daily</p>
                <AnimatedNumber value={estimatedDaily} prefix="$" className="mt-1 text-xl font-semibold text-[#2f8d63]" />
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-4">
                <p className="text-xs text-[#7f749f]">Monthly</p>
                <AnimatedNumber value={estimatedMonthly} prefix="$" className="mt-1 text-xl font-semibold text-[#6d53d6]" />
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="mb-3 flex items-center gap-2 text-[#6f6789]">
              <Coins className="h-4 w-4 text-[#6d53d6]" />
              APY + Pool Logic
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#7f749f]">
                <span>Current APY ({token})</span>
                <span className="text-[#221c34]">{apy.toFixed(2)}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full border border-[rgba(118,99,184,0.2)] bg-[#ebe6fb]">
                <div
                  className="h-full rounded-full bg-[#7f61f4] transition-all"
                  style={{ width: `${Math.min(100, apy * 5)}%` }}
                />
              </div>
              <p className="text-xs text-[#7f749f]">
                Supplied tokens enter liquidity pool. Borrowers pay interest, and lenders accrue yield.
              </p>
            </div>
          </GlassCard>

          <GlassCard>
            <p className="text-xs uppercase tracking-[0.12em] text-[#7f749f]">Flow Checks</p>
            <div className="mt-2 space-y-1 text-xs text-[#6f6789]">
              <p>1. Select token and amount</p>
              <p>2. Supply updates wallet and position</p>
              <p>3. Withdraw returns principal plus simulated yield</p>
            </div>
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
}
