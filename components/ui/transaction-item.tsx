"use client";

import { Transaction } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock3, XCircle } from "lucide-react";

const typeIcon = {
  lend: ArrowUpRight,
  borrow: ArrowDownLeft,
  repay: ArrowUpRight,
  withdraw: ArrowDownLeft,
};

const statusIcon = {
  success: CheckCircle2,
  pending: Clock3,
  failed: XCircle,
};

export function TransactionItem({ tx, index }: { tx: Transaction; index: number }) {
  const Icon = typeIcon[tx.type];
  const StatusIcon = statusIcon[tx.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className="group relative overflow-hidden rounded-xl border border-[rgba(118,99,184,0.2)] bg-white/74 p-4 hover:bg-white/92"
    >
      <div className="pointer-events-none absolute left-4 top-0 h-full w-px bg-[#8d72f1]/25" />
      <div className="flex items-start gap-3">
        <div className="relative z-10 mt-0.5 rounded-full border border-[rgba(118,99,184,0.25)] bg-white/80 p-2">
          <Icon className="h-4 w-4 text-[#7a5fe8]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium capitalize text-[#261f3a]">
              {tx.type} <span className="text-[#8378a6]">${tx.amount.toFixed(2)}</span>
            </p>
            <p className="text-xs text-[#8378a6]">{tx.time}</p>
          </div>

          <div className="mt-2 flex items-center gap-2 text-xs">
            <StatusIcon
              className={cn(
                "h-3.5 w-3.5",
                tx.status === "success"
                  ? "text-[#2f8d63]"
                  : tx.status === "pending"
                    ? "text-[#b77b2e]"
                    : "text-[#c14f6e]",
              )}
            />
            <span className="capitalize text-[#6f6789]">{tx.status}</span>
          </div>

          <motion.p
            initial={{ opacity: 0.58, height: 18 }}
            whileHover={{ opacity: 1, height: "auto" }}
            className="mt-2 overflow-hidden text-xs leading-5 text-[#8378a6]"
          >
            {tx.details}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}
