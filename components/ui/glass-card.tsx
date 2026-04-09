import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

type GlassCardProps = HTMLAttributes<HTMLDivElement>;

export function GlassCard({ className, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[rgba(118,99,184,0.2)] bg-white/82 p-5 shadow-[0_10px_24px_rgba(66,45,122,0.08)] backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  );
}
