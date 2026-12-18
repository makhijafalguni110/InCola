"use client";
import { Icon } from "./Icon";
import { useSupport } from "./SupportProvider";

export function HelpButton() {
  const { open } = useSupport();
  return (
    <button type="button" onClick={open} aria-label="Help: talk to us" className="grid h-12 w-12 place-items-center">
      <Icon name="help" size={24} />
    </button>
  );
}
