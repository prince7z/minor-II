"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { ComponentPropsWithoutRef, MouseEvent, ReactNode, useState } from "react";

type Ripple = {
  id: number;
  x: number;
  y: number;
  size: number;
};

type ActionButtonProps = Omit<ComponentPropsWithoutRef<typeof motion.button>, "onClick"> & {
  glow?: "primary" | "success" | "danger";
  isLoading?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  children?: ReactNode;
};

const glowMap = {
  primary: "bg-[#6f56d9] shadow-[0_0_18px_rgba(127,97,244,0.26)]",
  success: "bg-[#4c9d7d] shadow-[0_0_18px_rgba(45,158,117,0.22)]",
  danger: "bg-[#cf6182] shadow-[0_0_18px_rgba(211,84,117,0.24)]",
};

export function ActionButton({
  className,
  children,
  onClick,
  glow = "primary",
  isLoading,
  disabled,
  ...props
}: ActionButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.1;
    const ripple = {
      id: Date.now(),
      size,
      x: event.clientX - rect.left - size / 2,
      y: event.clientY - rect.top - size / 2,
    };

    setRipples((current) => [...current, ripple]);
    window.setTimeout(() => {
      setRipples((current) => current.filter((item) => item.id !== ripple.id));
    }, 550);

    onClick?.(event);
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -1.5 }}
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={cn(
        "relative overflow-hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all",
        glowMap[glow],
        "border border-white/30 disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
      {...props}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="pointer-events-none absolute rounded-full bg-white/40 animate-[ripple_0.55s_ease-out_forwards]"
          style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
        />
      ))}
      {isLoading ? (
        <span className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute inset-y-0 -left-1/2 w-1/2 bg-white/25 animate-[shimmer_1.2s_linear_infinite]" />
        </span>
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-2">
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {children as ReactNode}
      </span>
    </motion.button>
  );
}
