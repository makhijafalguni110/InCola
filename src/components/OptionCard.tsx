"use client";
import type { KeyboardEvent } from "react";

type Props = {
  label: string;
  selected: boolean;
  onSelect: () => void;
  size?: "md" | "lg";
  multi?: boolean;
  /** Roving tabindex: only one radio in a group should be tabbable. */
  tabbable?: boolean;
  disabled?: boolean;
};

export function OptionCard({ label, selected, onSelect, size = "md", multi, tabbable = true, disabled }: Props) {
  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (multi) return;
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const group = e.currentTarget.closest('[role="radiogroup"]');
    if (!group) return;
    const items = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'));
    const i = items.indexOf(e.currentTarget);
    const next = items[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length];
    next.focus();
    next.click();
  }
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      tabIndex={tabbable ? 0 : -1}
      disabled={disabled}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`flex w-full items-center gap-4 rounded-md bg-white text-left transition-colors duration-100 active:translate-y-px ${
        size === "lg" ? "min-h-16 px-5 text-lg" : "min-h-14 px-4 text-base"
      } ${selected ? "border-2 border-ink" : "border border-line hover:border-ink-2"}`}
    >
      <span
        aria-hidden="true"
        className={`grid h-5 w-5 shrink-0 place-items-center border border-ink-2 ${multi ? "rounded-sm" : "rounded-full"} ${selected ? "border-ink" : ""}`}
      >
        {selected && <span className={`h-2.5 w-2.5 bg-accent ${multi ? "rounded-sm" : "rounded-full"}`} />}
      </span>
      <span className="flex-1">{label}</span>
      {selected && <span className="sr-only">(selected)</span>}
    </button>
  );
}
