"use client";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { GlassCard } from "@/components/ui/glass-card";
import { motion } from "framer-motion";

type Stat = {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
  change?: string;
  decimals?: number;
};

export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06, duration: 0.35 }}
          whileHover={{ rotateX: 4, rotateY: -4, y: -2 }}
          className="[transform-style:preserve-3d]"
        >
          <GlassCard className="h-full">
            <p className="text-xs uppercase tracking-[0.12em] text-[#7d739a]">{stat.label}</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <AnimatedNumber
                value={stat.value}
                prefix={stat.prefix}
                suffix={stat.suffix}
                decimals={stat.decimals ?? 2}
                className="text-2xl font-semibold text-[#221c34]"
              />
              {stat.change ? (
                <span className="rounded-full border border-[#64b58f]/35 bg-[#64b58f]/10 px-2 py-1 text-xs text-[#2f8d63]">
                  {stat.change}
                </span>
              ) : null}
              {stat.hint ? <span className="text-xs text-[#7d739a]">{stat.hint}</span> : null}
            </div>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  );
}
