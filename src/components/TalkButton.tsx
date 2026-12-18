"use client";
import { Button } from "./Button";
import { useSupport } from "./SupportProvider";

export function TalkButton({ children, size = "md", variant = "primary" }: { children: React.ReactNode; size?: "md" | "lg"; variant?: "primary" | "secondary" }) {
  const { open } = useSupport();
  return (
    <Button onClick={open} size={size} variant={variant}>
      {children}
    </Button>
  );
}
