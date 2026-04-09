"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { motion } from "framer-motion";
import { MouseEvent, useMemo, useState } from "react";

const growthData = [8, 11, 9, 15, 17, 22, 25, 31, 34, 38, 42, 49];
const growthLabels = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
const ratioData = [42, 48, 55, 59, 63, 68, 71, 65, 61, 58, 55, 52];

const chartWidth = 320;
const chartHeight = 150;
const chartPaddingX = 16;
const chartPaddingY = 14;

type ChartPoint = {
  x: number;
  y: number;
  value: number;
  label: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildPoints(values: number[], labels: string[]): ChartPoint[] {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const usableWidth = chartWidth - chartPaddingX * 2;
  const usableHeight = chartHeight - chartPaddingY * 2;

  return values.map((value, index) => {
    const x = chartPaddingX + (index / (values.length - 1)) * usableWidth;
    const y = chartPaddingY + (1 - (value - min) / (max - min || 1)) * usableHeight;
    return {
      x,
      y,
      value,
      label: labels[index] ?? `${index + 1}`,
    };
  });
}

function linePath(points: ChartPoint[]) {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" ");
}

function areaPath(points: ChartPoint[]) {
  if (!points.length) return "";
  const start = points[0];
  const end = points[points.length - 1];
  const line = linePath(points);
  return `${line} L${end.x.toFixed(2)},${(chartHeight - chartPaddingY).toFixed(2)} L${start.x.toFixed(2)},${(chartHeight - chartPaddingY).toFixed(2)} Z`;
}

export function MiniAnalytics({ collateral, borrowed }: { collateral: number; borrowed: number }) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const points = useMemo(() => buildPoints(growthData, growthLabels), []);
  const activeIndex = hoverIndex ?? points.length - 1;
  const activePoint = points[activeIndex];

  const ratio = borrowed > 0 ? collateral / borrowed : collateral;
  const ratioSignal = ratioData.map((value, index) => {
    const drift = Math.round(Math.sin(index * 0.7) * 4);
    return clamp(value + Math.round(ratio * 3) + drift, 18, 96);
  });

  const onMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const normalizedX = ((event.clientX - rect.left) / rect.width) * chartWidth;
    const usableWidth = chartWidth - chartPaddingX * 2;
    const estimated = Math.round(((normalizedX - chartPaddingX) / usableWidth) * (points.length - 1));
    setHoverIndex(clamp(estimated, 0, points.length - 1));
  };

  return (
    <div className="space-y-4">
      <GlassCard className="relative overflow-hidden">
        <p className="text-xs uppercase tracking-[0.12em] text-[#7d739a]">Interest Growth</p>

        <div className="relative mt-4">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-36 w-full cursor-crosshair"
            onMouseMove={onMove}
            onMouseLeave={() => setHoverIndex(null)}
          >
            {Array.from({ length: 5 }).map((_, index) => {
              const y = chartPaddingY + (index / 4) * (chartHeight - chartPaddingY * 2);
              return (
                <line
                  key={`grid-${index}`}
                  x1={chartPaddingX}
                  x2={chartWidth - chartPaddingX}
                  y1={y}
                  y2={y}
                  stroke="rgba(112,95,170,0.18)"
                  strokeDasharray="4 6"
                />
              );
            })}

            <motion.path
              d={areaPath(points)}
              fill="rgba(127,97,244,0.14)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            />

            <motion.path
              d={linePath(points)}
              fill="none"
              stroke="#7f61f4"
              strokeWidth="2.8"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.6 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.25, ease: [0.2, 0.9, 0.2, 1] }}
            />

            {points.map((point, index) => (
              <motion.circle
                key={`point-${index}`}
                cx={point.x}
                cy={point.y}
                r={index === activeIndex ? 4.2 : 2.1}
                fill={index === activeIndex ? "#c8b7ff" : "#7f61f4"}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: index === activeIndex ? 1 : 0.65, scale: 1 }}
                transition={{ delay: index * 0.03, duration: 0.25 }}
              />
            ))}

            {activePoint ? (
              <>
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={chartPaddingY}
                  y2={chartHeight - chartPaddingY}
                  stroke="rgba(127,97,244,0.45)"
                  strokeDasharray="3 5"
                />
                <line
                  x1={chartPaddingX}
                  x2={chartWidth - chartPaddingX}
                  y1={activePoint.y}
                  y2={activePoint.y}
                  stroke="rgba(127,97,244,0.22)"
                  strokeDasharray="2 6"
                />
              </>
            ) : null}
          </svg>

          {activePoint ? (
            <motion.div
              key={activePoint.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute top-1 rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/95 px-2 py-1 text-[11px] text-[#3a3057] shadow-[0_10px_30px_rgba(54,34,101,0.16)]"
              style={{ left: `${(activePoint.x / chartWidth) * 100}%`, transform: "translateX(-50%)" }}
            >
              <p className="font-medium text-[#6f56d9]">M{activePoint.label}</p>
              <p className="text-[#6f6789]">Yield index: {activePoint.value}</p>
            </motion.div>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-[#9086ad]">
          <span>Jan</span>
          <span>Jun</span>
          <span>Dec</span>
        </div>
      </GlassCard>

      <GlassCard className="relative overflow-hidden">
        <p className="text-xs uppercase tracking-[0.12em] text-[#7d739a]">Borrow vs Collateral Ratio</p>

        <div className="mt-4 grid grid-cols-12 gap-1.5">
          {ratioSignal.map((bar, index) => {
            const isHot = bar > 75;
            return (
              <div key={index} className="group relative flex h-28 items-end justify-center">
                <motion.div
                  initial={{ height: 8 }}
                  animate={{ height: `${bar}%` }}
                  transition={{ delay: index * 0.04, duration: 0.45 }}
                  className={`relative w-full rounded-t-[5px] border border-[rgba(118,99,184,0.2)] ${
                    isHot
                      ? "bg-[#cf6383]/70"
                      : "bg-[#7f61f4]/70"
                  }`}
                >
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-2 rounded-t-[5px] bg-white/25" />
                  <span className="pointer-events-none absolute -right-[5px] top-[4px] h-[calc(100%-4px)] w-[5px] skew-y-[25deg] rounded-r-[3px] bg-[#634ab8]/22" />
                </motion.div>
                <div className="pointer-events-none absolute -top-5 hidden rounded bg-[#2a2240]/85 px-1.5 py-0.5 text-[10px] text-[#eee9ff] group-hover:block">
                  {bar}%
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-[#9086ad]">
          <span>Risk trend</span>
          <span className="text-[#6f6789]">
            Avg {Math.round(ratioSignal.reduce((sum, point) => sum + point, 0) / ratioSignal.length)}%
          </span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#ece7fb]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${clamp((ratio * 100) / 2.3, 6, 100)}%` }}
            transition={{ duration: 0.6 }}
            className="h-full rounded-full bg-[#7f61f4]"
          />
        </div>
      </GlassCard>
    </div>
  );
}
