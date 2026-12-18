"use client";
import { motion, useReducedMotion } from "motion/react";

export function ProgressBar({ value, max, label = "Progress" }: { value: number; max: number; label?: string }) {
  const reduce = useReducedMotion();
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`Step ${value} of ${max}`}
      className="h-1.5 w-full overflow-hidden rounded-full bg-paper"
    >
      <motion.div
        className="h-full origin-left bg-ink"
        initial={false}
        animate={{ scaleX: Math.min(1, Math.max(0, value / max)) }}
        transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
      />
    </div>
  );
}
