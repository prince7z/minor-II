"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

type RiskMeterProps = {
  ratio: number;
  className?: string;
};

export function RiskMeter({ ratio, className }: RiskMeterProps) {
  const normalized = Math.max(0, Math.min(ratio, 1));

  const level = normalized < 0.45 ? "Low" : normalized < 0.75 ? "Medium" : "High";
  const barColor =
    normalized < 0.45
      ? "bg-[#65b18b]"
      : normalized < 0.75
        ? "bg-[#e5b766]"
        : "bg-[#de7f94]";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#756d92]">Risk Exposure</span>
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-[11px]",
            normalized < 0.45
              ? "border-[#65b18b]/45 text-[#2f8d63]"
              : normalized < 0.75
                ? "border-[#d59a44]/45 text-[#b77b2e]"
                : "border-[#cf5f7c]/45 text-[#bf4968]",
          )}
        >
          {level}
        </span>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full border border-[rgba(118,99,184,0.2)] bg-[#ebe6fb]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${normalized * 100}%` }}
          transition={{ duration: 0.55, ease: [0.2, 0.9, 0.2, 1] }}
          className={cn("h-full rounded-full", barColor)}
        />
      </div>
    </div>
  );
}
