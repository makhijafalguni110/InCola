"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/data";
import { Icon, type IconName } from "./Icon";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/flats", label: "Flats", icon: "shield" },
  { href: "/people", label: "People", icon: "user" },
  { href: "/shortlist", label: "Shortlist", icon: "heart" },
  { href: "/messages", label: "Messages", icon: "chat" },
  { href: "/profile", label: "Profile", icon: "user" },
];

function useAdmin() {
  const [admin, setAdmin] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    getCurrentUser().then((u) => { setSignedIn(!!u); return u ? isAdmin() : false; }).then(setAdmin).catch(() => setAdmin(false));
  }, []);
  return { admin, signedIn };
}

/** Desktop links (hidden on mobile; mobile uses BottomTabs). */
export function AppNav() {
  const path = usePathname();
  const { admin, signedIn } = useAdmin();
  if (!signedIn) return null;
  const links = admin ? [...TABS, { href: "/admin", label: "Admin", icon: "shield" as IconName }] : TABS;
  return (
    <nav aria-label="App" className="hidden items-center gap-1 lg:flex">
      {links.map((t) => {
        const on = path === t.href || path.startsWith(t.href + "/");
        return <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}
          className={`flex min-h-12 items-center border-b-2 px-3 text-sm font-medium ${on ? "border-ink" : "border-transparent hover:border-line"}`}>{t.label}</Link>;
      })}
    </nav>
  );
}

/** Mobile bottom tab bar, 56px. Admin lives in the account menu on mobile. */
export function BottomTabs() {
  const path = usePathname();
  const { signedIn } = useAdmin();
  if (!signedIn || path.startsWith("/messages/")) return null;
  return (
    <nav aria-label="Main tabs" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map((t) => {
          const on = path === t.href || path.startsWith(t.href + "/");
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={on ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 border-t-2 text-xs font-medium ${on ? "border-ink text-ink" : "border-transparent text-ink-2"}`}>
                <Icon name={t.icon} size={20} />{t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
