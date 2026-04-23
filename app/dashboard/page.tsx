"use client";

import { MiniAnalytics } from "@/components/charts/mini-analytics";
import { PageTransition } from "@/components/motion/page-transition";
import { WalletRequired } from "@/components/wallet/wallet-required";
import { ActionButton } from "@/components/ui/action-button";
import { GlassCard } from "@/components/ui/glass-card";
import { RiskMeter } from "@/components/ui/risk-meter";
import { SliderInput } from "@/components/ui/slider-input";
import { StatStrip } from "@/components/ui/stat-strip";
import { TransactionItem } from "@/components/ui/transaction-item";
import {
  ACCEPTED_COLLATERAL_TOKENS,
  ACCEPTED_LENDING_TOKENS,
  CollateralToken,
  healthLabel,
  TokenSymbol,
  TOKEN_META,
  toUsd,
} from "@/lib/defi";
import { useAppStore } from "@/store/useAppStore";
import { useWallet } from "@solana/wallet-adapter-react";
import { AlertTriangle, BarChart3, Flame, ShieldAlert, Sparkles, Target } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const { connected } = useWallet();
  const {
    walletBalances,
    supplied,
    collateralLocked,
    borrowed,
    borrowInterest,
    totalInterestEarned,
    transactions,
    lend,
    borrow,
    repay,
    withdraw,
    addTimelineError,
  } = useAppStore();

  const [lendToken, setLendToken] = useState<TokenSymbol>("USDC");
  const [collateralToken, setCollateralToken] = useState<CollateralToken>("USDC");
  const [terminalTab, setTerminalTab] = useState<"lend" | "borrow">("lend");
  const [amount, setAmount] = useState(120);

  const walletUsd =
    toUsd("SOL", walletBalances.SOL) + toUsd("USDC", walletBalances.USDC) + toUsd("USDT", walletBalances.USDT);

  const suppliedUsd =
    toUsd("SOL", supplied.SOL) + toUsd("USDC", supplied.USDC) + toUsd("USDT", supplied.USDT);

  const lockedUsd = toUsd("SOL", collateralLocked.SOL) + toUsd("USDC", collateralLocked.USDC);
  const liabilities = borrowed + borrowInterest;
  const portfolioValue = walletUsd + suppliedUsd + lockedUsd - liabilities;

  const weightedApy =
    suppliedUsd > 0
      ? ACCEPTED_LENDING_TOKENS.reduce((acc, token) => {
          const tokenUsd = toUsd(token, supplied[token]);
          return acc + (tokenUsd * TOKEN_META[token].lendApy) / suppliedUsd;
        }, 0)
      : 0;

  const healthFactor = useMemo(() => (borrowed > 0 ? lockedUsd / borrowed : 9.99), [borrowed, lockedUsd]);
  const riskRatio = useMemo(() => (borrowed > 0 && lockedUsd > 0 ? borrowed / lockedUsd : 0), [borrowed, lockedUsd]);
  const status = healthLabel(healthFactor);

  const stats = [
    { label: "Portfolio Value", value: portfolioValue, prefix: "$", change: `${weightedApy.toFixed(2)}%` },
    { label: "Collateral Locked", value: lockedUsd, prefix: "$", hint: "Borrow Shield" },
    { label: "Borrowed Amount", value: liabilities, prefix: "$", hint: "Debt + Interest" },
    { label: "Net APY", value: weightedApy, suffix: "%", decimals: 2 },
  ];

  const lendMax = Math.max(10, Math.floor(walletBalances[lendToken]));
  const borrowMax = Math.max(
    10,
    Math.floor((supplied[collateralToken] * TOKEN_META[collateralToken].price) / TOKEN_META[collateralToken].collateralRatio),
  );

  if (!connected) {
    return <WalletRequired />;
  }

  const onQuickAction = (action: "lend" | "borrow" | "repay" | "withdraw") => {
    const baseAmount = action === "repay" ? Math.min(80, liabilities) : 80;

    const result =
      action === "lend"
        ? lend("USDC", baseAmount)
        : action === "borrow"
          ? borrow(baseAmount, "USDC")
          : action === "repay"
            ? repay(baseAmount)
            : withdraw("USDC", baseAmount);

    if (!result.ok) {
      addTimelineError(result.message);
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
  };

  const submitTerminal = () => {
    const result = terminalTab === "lend" ? lend(lendToken, amount) : borrow(amount, collateralToken);

    if (!result.ok) {
      addTimelineError(result.message);
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
  };

  return (
    <PageTransition className="space-y-5 pb-10">
      <StatStrip stats={stats} />

      <GlassCard className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2">
          {["lend", "borrow", "repay", "withdraw"].map((action) => (
            <ActionButton
              key={action}
              onClick={() => onQuickAction(action as "lend" | "borrow" | "repay" | "withdraw")}
              className="rounded-full px-5"
              glow={action === "borrow" ? "danger" : "primary"}
            >
              {action[0]?.toUpperCase()}
              {action.slice(1)}
            </ActionButton>
          ))}
          <p className="ml-auto text-xs text-[#7f749f]">Quick Actions</p>
        </div>
      </GlassCard>

      <div className="grid gap-5 xl:grid-cols-12">
        <GlassCard className="xl:col-span-8">
          <div className="mb-4 flex items-center gap-2">
            <button
              onClick={() => setTerminalTab("lend")}
              className={`rounded-lg px-3 py-1.5 text-sm ${
                terminalTab === "lend" ? "bg-[#7158dd]/20 text-[#221c34]" : "text-[#7f749f]"
              }`}
            >
              Lend
            </button>
            <button
              onClick={() => setTerminalTab("borrow")}
              className={`rounded-lg px-3 py-1.5 text-sm ${
                terminalTab === "borrow" ? "bg-[#cf6383]/18 text-[#221c34]" : "text-[#7f749f]"
              }`}
            >
              Borrow
            </button>
            <div className="ml-auto inline-flex items-center gap-2 text-xs text-[#7f749f]">
              <Sparkles className="h-3.5 w-3.5 text-[#7a5fe8]" />
              Action Terminal
            </div>
          </div>

          <div className="space-y-4">
            {terminalTab === "lend" ? (
              <div>
                <label className="mb-2 block text-sm text-[#6f6789]">Lending Token</label>
                <select
                  value={lendToken}
                  onChange={(event) => setLendToken(event.target.value as TokenSymbol)}
                  className="h-11 w-full rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 text-sm text-[#221c34] outline-none"
                >
                  {ACCEPTED_LENDING_TOKENS.map((token) => (
                    <option key={token} value={token}>
                      {token}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="mb-2 block text-sm text-[#6f6789]">Collateral Token</label>
                <select
                  value={collateralToken}
                  onChange={(event) => setCollateralToken(event.target.value as CollateralToken)}
                  className="h-11 w-full rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 text-sm text-[#221c34] outline-none"
                >
                  {ACCEPTED_COLLATERAL_TOKENS.map((token) => (
                    <option key={token} value={token}>
                      {token} ({TOKEN_META[token].stable ? "Stable" : "Volatile"} - {TOKEN_META[token].collateralRatio * 100}%)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <SliderInput
              label={terminalTab === "lend" ? "Supply Amount" : "Borrow Amount"}
              value={amount}
              min={1}
              max={terminalTab === "lend" ? lendMax : borrowMax}
              onChange={(next) => setAmount(Math.max(1, next))}
              suffix={terminalTab === "lend" ? lendToken : "USDC"}
            />

            <div className="flex flex-wrap gap-2">
              {[25, 50, 75, 100].map((quick) => (
                <button
                  key={quick}
                  onClick={() => {
                    if (terminalTab === "lend") {
                      setAmount(Math.max(1, Math.round((walletBalances[lendToken] * quick) / 100)));
                    } else {
                      setAmount(Math.max(1, Math.round((borrowMax * quick) / 100)));
                    }
                  }}
                  className="rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/72 px-3 py-1 text-xs text-[#6f6789] hover:text-[#221c34]"
                >
                  {quick}%
                </button>
              ))}
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Projected APY</p>
                <p className="mt-1 text-lg font-semibold text-[#6d53d6]">
                  {terminalTab === "lend" ? TOKEN_META[lendToken].lendApy.toFixed(2) : "Borrow APR 6.5"}%
                </p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Instant Validation</p>
                <p className="mt-1 text-lg font-semibold text-[#2f8d63]">{amount > 0 ? "Ready" : "Invalid"}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Daily Interest</p>
                <p className="mt-1 text-lg font-semibold text-[#221c34]">${totalInterestEarned.toFixed(2)}</p>
              </div>
            </div>

            <ActionButton onClick={submitTerminal} glow={terminalTab === "borrow" ? "danger" : "success"}>
              {terminalTab === "lend" ? "Supply Liquidity" : "Execute Borrow"}
            </ActionButton>
          </div>
        </GlassCard>

        <GlassCard className="xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-[#221c34]">Risk Engine</p>
            <ShieldAlert className="h-4 w-4 text-[#b07c30]" />
          </div>

          <RiskMeter ratio={riskRatio} />

          <div className="mt-4 rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
            <div className="mb-2 flex justify-between text-xs text-[#7f749f]">
              <span>Health Factor</span>
              <span className={status === "safe" ? "text-[#2f8d63]" : status === "warning" ? "text-[#b77b2e]" : "text-[#bf4968]"}>
                {healthFactor.toFixed(2)}
              </span>
            </div>
            <div className="relative h-2 rounded-full bg-[#e9e3fb]">
              <div className="absolute left-[76%] top-1/2 h-4 w-px -translate-y-1/2 bg-[#bf4968]/70" />
              <div
                className={`h-full rounded-full transition-all ${
                  status === "safe" ? "bg-[#65b18b]" : status === "warning" ? "bg-[#e5b766]" : "bg-[#cf5f7c]"
                }`}
                style={{ width: `${Math.min(100, Math.max(6, riskRatio * 100))}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#7f749f]">Liquidation threshold marker is highlighted in red.</p>
          </div>

          <div className="mt-4 grid gap-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 py-2 text-[#6f6789]">
              <span className="inline-flex items-center gap-2"><Flame className="h-3.5 w-3.5 text-[#c06b50]" /> Liquidation Price</span>
              <span className="text-[#221c34]">HF &lt; 1.2</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 py-2 text-[#6f6789]">
              <span className="inline-flex items-center gap-2"><Target className="h-3.5 w-3.5 text-[#7a5fe8]" /> Safety Zone</span>
              <span className="text-[#221c34]">{Math.max(0, 100 - riskRatio * 100).toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 py-2 text-[#6f6789]">
              <span className="inline-flex items-center gap-2"><BarChart3 className="h-3.5 w-3.5 text-[#2f8d63]" /> Volatility</span>
              <span className="text-[#221c34]">{status === "danger" ? "High" : status === "warning" ? "Moderate" : "Low"}</span>
            </div>
          </div>

          {status === "danger" ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#d56e89]/40 bg-[#fdebf1] p-3 text-xs text-[#ba4d6a]">
              <AlertTriangle className="mt-0.5 h-4 w-4" />
              At risk: collateral buffer is below safety threshold.
            </div>
          ) : null}
        </GlassCard>
      </div>

      <GlassCard>
        <p className="text-sm font-semibold text-[#221c34]">Accepted Token Rules</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {ACCEPTED_LENDING_TOKENS.map((token) => (
            <div key={token} className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3 text-sm">
              <p className="font-medium text-[#221c34]">{token}</p>
              <p className="mt-1 text-xs text-[#7f749f]">Lend APY {TOKEN_META[token].lendApy.toFixed(2)}%</p>
              <p className="mt-1 text-xs text-[#7f749f]">{TOKEN_META[token].stable ? "Stablecoin: lower risk" : "Volatile: higher risk"}</p>
              <p className="mt-1 text-xs text-[#7f749f]">
                {TOKEN_META[token].acceptedAsCollateral
                  ? `Collateral ratio ${TOKEN_META[token].collateralRatio * 100}%`
                  : "Not accepted as collateral"}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="grid gap-5 xl:grid-cols-12">
        <GlassCard className="xl:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-[#221c34]">Activity Timeline</p>
            <p className="text-xs text-[#7f749f]">Hover each item for details</p>
          </div>
          <div className="space-y-3">
            {transactions.slice(0, 6).map((tx, index) => (
              <TransactionItem key={tx.id} tx={tx} index={index} />
            ))}
          </div>
        </GlassCard>

        <div className="xl:col-span-4">
          <MiniAnalytics collateral={lockedUsd} borrowed={borrowed} />
        </div>
      </div>
    </PageTransition>
  );
}
