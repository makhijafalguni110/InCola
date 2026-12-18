import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { AccountMenu } from "./AccountMenu";
import { AppNav, BottomTabs } from "./AppNav";
import { Button } from "./Button";
import { HelpButton } from "./HelpButton";
import { Icon } from "./Icon";
import { ProgressBar } from "./ProgressBar";

export function DemoPill() {
  if (isSupabaseConfigured()) return null;
  return (
    <span className="rounded-full border border-ink px-2.5 py-0.5 text-xs font-semibold" title="No database connected: data stays in this browser only">
      Demo mode
    </span>
  );
}

type Props =
  | { variant: "marketing" | "app" }
  | { variant: "minimal"; onBack?: () => void; step: number; steps: number };

export function Header(props: Props) {
  if (props.variant === "minimal") {
    return (
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1120px] items-center gap-3 px-2 sm:px-6">
          <button type="button" onClick={props.onBack} aria-label="Back" className="grid h-12 w-12 place-items-center">
            <Icon name="back" size={24} />
          </button>
          <div className="flex-1">
            <ProgressBar value={props.step} max={props.steps} label="Onboarding steps" />
          </div>
          <DemoPill />
          <HelpButton />
        </div>
      </header>
    );
  }
  const marketing = props.variant === "marketing";
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="mx-auto flex min-h-14 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex min-h-12 items-center font-display text-xl font-bold">NestIt</Link>
          <DemoPill />
        </div>
        {!marketing && <AppNav />}
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-5">
          {marketing ? (
            <>
              <Link href="/#how" className="hidden min-h-12 items-center text-sm font-medium lg:flex">How it works</Link>
              <Link href="/#verification" className="hidden min-h-12 items-center text-sm font-medium lg:flex">Verification</Link>
              <Link href="/#owners" className="hidden min-h-12 items-center text-sm font-medium lg:flex">For owners</Link>
              <Link href="/signin" className="flex min-h-12 items-center px-2 text-sm font-semibold underline underline-offset-4 lg:no-underline">Sign in</Link>
              <span className="hidden lg:block"><Button href="/signin">Get started</Button></span>
            </>
          ) : (
            <AccountMenu />
          )}
        </nav>
      </div>
      {!marketing && <BottomTabs />}
    </header>
  );
}
