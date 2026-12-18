"use client";
import { motion, useReducedMotion } from "motion/react";

export function ProgressRing({ value, max, size = 56, label }: { value: number; max: number; size?: number; label?: string }) {
  const reduce = useReducedMotion();
  const done = value >= max;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = size / 2;
  return (
    <motion.div
      role="progressbar"
      aria-label="Questions answered"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
      animate={done && !reduce ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--c-paper)" strokeWidth={stroke} />
        <motion.circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={done ? "var(--c-verified-ink)" : "var(--c-accent)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: Math.min(1, value / max) }}
          transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
        />
      </svg>
      <span className="absolute text-xs font-semibold leading-none">
        {done ? (
          <svg width={size * 0.45} height={size * 0.45} viewBox="0 0 24 24" fill="none" stroke="var(--c-verified-ink)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <motion.path d="m5 12 4.5 4.5L19 7" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.25, delay: 0.1 }} />
          </svg>
        ) : (
          label ?? `${value}/${max}`
        )}
      </span>
    </motion.div>
  );
}
