"use client";

import * as Slider from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

type SliderInputProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
  className?: string;
};

export function SliderInput({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  suffix = "",
  className,
}: SliderInputProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between text-sm">
        <label className="text-[#5f5679]">{label}</label>
        <div className="inline-flex items-center gap-2 rounded-lg border border-[rgba(118,99,184,0.2)] bg-white/70 px-2 py-1">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(event) => onChange(Number(event.target.value || 0))}
            className="w-24 bg-transparent text-right text-sm text-[#1f1932] outline-none"
          />
          <span className="text-xs text-[#7f749f]">{suffix}</span>
        </div>
      </div>

      <Slider.Root
        className="relative flex h-5 w-full touch-none select-none items-center"
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(nextValue) => onChange(nextValue[0] ?? value)}
      >
        <Slider.Track className="relative h-2 grow overflow-hidden rounded-full border border-[rgba(118,99,184,0.2)] bg-[#ede9fb]">
          <Slider.Range className="absolute h-full bg-[#7f61f4]" />
        </Slider.Track>
        <Slider.Thumb
          className="block h-5 w-5 rounded-full border border-[#7f61f4]/55 bg-white shadow-[0_0_20px_rgba(127,97,244,0.35)] transition hover:scale-110 focus:outline-none"
          aria-label={label}
        />
      </Slider.Root>

      <div className="flex items-center justify-between text-[11px] text-[#8d82aa]">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
