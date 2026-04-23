"use client";

import { PageTransition } from "@/components/motion/page-transition";
import { ActionButton } from "@/components/ui/action-button";
import { GlassCard } from "@/components/ui/glass-card";
import { RiskMeter } from "@/components/ui/risk-meter";
import { SliderInput } from "@/components/ui/slider-input";
import { WalletRequired } from "@/components/wallet/wallet-required";
import { ACCEPTED_COLLATERAL_TOKENS, CollateralToken, healthLabel, TOKEN_META, toUsd } from "@/lib/defi";
import { useAppStore } from "@/store/useAppStore";
import { useWallet } from "@solana/wallet-adapter-react";
import { AlertTriangle, Shield } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

type TenureUnit = "days" | "months";

const BORROW_APR = 6.5;

export default function BorrowPage() {
  const { connected } = useWallet();
  const { supplied, collateralLocked, borrowed, borrowInterest, borrow, addTimelineError } = useAppStore();

  const [amount, setAmount] = useState(120);
  const [collateralToken, setCollateralToken] = useState<CollateralToken>("USDC");
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>("days");
  const [tenureValue, setTenureValue] = useState(30);

  const requiredRatio = TOKEN_META[collateralToken].collateralRatio;
  const requiredCollateralUsd = useMemo(() => amount * requiredRatio, [amount, requiredRatio]);
  const requiredCollateralUnits = useMemo(
    () => requiredCollateralUsd / TOKEN_META[collateralToken].price,
    [requiredCollateralUsd, collateralToken],
  );

  const availableCollateralUnits = supplied[collateralToken];
  const projectedBorrowed = borrowed + amount;
  const tenureMax = tenureUnit === "days" ? 365 : 24;
  const tenureInDays = tenureUnit === "days" ? tenureValue : tenureValue * 30;
  const projectedInterest = useMemo(() => amount * (BORROW_APR / 100) * (tenureInDays / 365), [amount, tenureInDays]);
  const projectedRepayment = useMemo(() => amount + projectedInterest, [amount, projectedInterest]);
  const projectedOutstandingAfterTerm = projectedBorrowed + borrowInterest + projectedInterest;

  const projectedLockedUsd =
    toUsd("SOL", collateralLocked.SOL) +
    toUsd("USDC", collateralLocked.USDC) +
    toUsd(collateralToken, requiredCollateralUnits);

  const healthFactor = projectedBorrowed > 0 ? projectedLockedUsd / projectedBorrowed : 99;
  const riskLabel = healthLabel(healthFactor);
  const projectedRiskRatio = projectedLockedUsd > 0 ? projectedBorrowed / projectedLockedUsd : 1;

  const borrowMax = Math.max(
    1,
    Math.floor((availableCollateralUnits * TOKEN_META[collateralToken].price) / TOKEN_META[collateralToken].collateralRatio),
  );
  const borrowSliderMax = Math.max(100, Math.ceil(Math.max(borrowMax, amount, 1)));

  if (!connected) {
    return <WalletRequired />;
  }

  const executeBorrow = () => {
    const result = borrow(amount, collateralToken);

    if (!result.ok) {
      addTimelineError(result.message);
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
  };

  return (
    <PageTransition>
      <div className="grid gap-5 xl:grid-cols-12">
        <GlassCard className="xl:col-span-8">
          <h1 className="text-2xl font-semibold text-[#221c34]">Borrow Calculator</h1>
          <p className="mt-2 text-sm text-[#7f749f]">
            Borrow USDC by locking collateral. Stable collateral needs lower ratio, volatile collateral requires more.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm text-[#6f6789]">Collateral Token</label>
              <select
                value={collateralToken}
                onChange={(event) => setCollateralToken(event.target.value as CollateralToken)}
                className="h-11 w-full rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 text-sm text-[#221c34] outline-none"
              >
                {ACCEPTED_COLLATERAL_TOKENS.map((token) => (
                  <option key={token} value={token}>
                    {token} ({TOKEN_META[token].stable ? "Stable 150%" : "Volatile 180%"})
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-[#7f749f]">
                Available supplied collateral: {availableCollateralUnits.toFixed(4)} {collateralToken}
              </p>
            </div>

            <SliderInput
              label="Borrow Amount"
              value={amount}
              min={1}
              max={borrowSliderMax}
              onChange={(value) => setAmount(Math.max(1, value))}
              suffix="USDC"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-[#6f6789]">Interest Rate</label>
                <div className="h-11 rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 py-2 text-sm text-[#221c34]">
                  {BORROW_APR.toFixed(2)}% APR
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#6f6789]">Repayment Period</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={tenureMax}
                    step={1}
                    value={tenureValue}
                    onChange={(event) => {
                      const next = Number(event.target.value || 0);
                      const safe = Number.isFinite(next) ? next : 1;
                      setTenureValue(Math.min(tenureMax, Math.max(1, Math.floor(safe))));
                    }}
                    className="h-11 w-full rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 text-sm text-[#221c34] outline-none"
                  />

                  <select
                    value={tenureUnit}
                    onChange={(event) => {
                      const nextUnit = event.target.value as TenureUnit;
                      const nextMax = nextUnit === "days" ? 365 : 24;
                      setTenureUnit(nextUnit);
                      setTenureValue((current) => Math.min(current, nextMax));
                    }}
                    className="h-11 rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] px-3 text-sm text-[#221c34] outline-none"
                  >
                    <option value="days">Days</option>
                    <option value="months">Months</option>
                  </select>
                </div>
                <p className="mt-1 text-xs text-[#7f749f]">Equivalent tenor: {tenureInDays} days</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Required Collateral</p>
                <p className="mt-1 text-lg font-semibold text-[#221c34]">{requiredCollateralUnits.toFixed(4)} {collateralToken}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Interest ({tenureValue} {tenureUnit})</p>
                <p className="mt-1 text-lg font-semibold text-[#b77b2e]">${projectedInterest.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Repay After Period</p>
                <p className="mt-1 text-lg font-semibold text-[#6d53d6]">${projectedRepayment.toFixed(2)}</p>
              </div>
              <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3">
                <p className="text-xs text-[#7f749f]">Health Factor</p>
                <p className={`mt-1 text-lg font-semibold ${riskLabel === "safe" ? "text-[#2f8d63]" : riskLabel === "warning" ? "text-[#b77b2e]" : "text-[#bf4968]"}`}>
                  {healthFactor.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3 text-sm text-[#6f6789]">
              Estimated total outstanding after selected period: <span className="font-semibold text-[#221c34]">${projectedOutstandingAfterTerm.toFixed(2)}</span>
            </div>

            <ActionButton
              onClick={executeBorrow}
              glow={riskLabel === "danger" ? "danger" : "primary"}
              className="w-full justify-center"
            >
              Execute Borrow
            </ActionButton>
          </div>
        </GlassCard>

        <GlassCard className="xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-[#221c34]">Risk Meter</p>
            <Shield className="h-4 w-4 text-[#7a5fe8]" />
          </div>

          <RiskMeter ratio={projectedRiskRatio} />

          <div className="mt-4 rounded-xl border border-[rgba(118,99,184,0.2)] bg-[#f7f3ff] p-3 text-sm">
            <p className="text-[#6f6789]">Liquidation warning</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e9e3fb]">
              <div
                className={`h-full rounded-full transition-all ${
                  riskLabel === "danger"
                    ? "animate-pulse bg-[#cf5f7c]"
                    : riskLabel === "warning"
                      ? "bg-[#e5b766]"
                      : "bg-[#65b18b]"
                }`}
                style={{ width: `${Math.min(100, projectedRiskRatio * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#7f749f]">
              {riskLabel === "danger"
                ? "High risk zone: consider reducing borrow amount immediately."
                : riskLabel === "warning"
                  ? "Moderate risk: keep monitoring collateral health."
                  : "Safe zone: collateral coverage is currently healthy."}
            </p>
          </div>

          {riskLabel === "danger" ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#d56e89]/40 bg-[#fdebf1] p-3 text-xs text-[#ba4d6a]">
              <AlertTriangle className="mt-0.5 h-4 w-4" />
              At Risk: if collateral value drops further, liquidation may occur in a real protocol.
            </div>
          ) : null}
        </GlassCard>
      </div>
    </PageTransition>
  );
}
