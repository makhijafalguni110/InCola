import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Props = {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "lg";
  loading?: boolean;
  href?: string;
  icon?: IconName;
  fullWidth?: boolean;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

const VARIANT = {
  primary: "bg-accent-btn text-white hover:bg-accent-btn-hover disabled:bg-paper disabled:text-ink-2",
  secondary: "border border-ink bg-white text-ink hover:bg-paper disabled:border-line disabled:text-ink-2",
  ghost: "text-ink underline underline-offset-4 hover:text-accent disabled:text-ink-2",
  danger: "bg-error text-white hover:opacity-90 disabled:bg-paper disabled:text-ink-2",
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  href,
  icon,
  fullWidth,
  children,
  className = "",
  disabled,
  type = "button",
  ...rest
}: Props) {
  const cls = [
    "inline-flex items-center justify-center gap-2 rounded-md px-5 font-semibold transition-[background-color,transform] duration-100 active:translate-y-px disabled:cursor-not-allowed",
    size === "lg" ? "min-h-14 text-lg" : "min-h-12 text-base",
    fullWidth ? "w-full" : "",
    VARIANT[variant],
    className,
  ].join(" ");
  const content = (
    <>
      {loading ? (
        <span className="spin inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : icon ? (
        <Icon name={icon} />
      ) : null}
      {children}
    </>
  );
  if (href && !disabled) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
}
