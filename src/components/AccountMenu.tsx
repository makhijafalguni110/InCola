"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getCurrentUser, signOut } from "@/lib/auth";
import { isAdmin } from "@/lib/data";
import type { AppUser } from "@/lib/types";

/** Signed in: avatar menu (Profile, Sign out). Signed out: Sign in link. */
export function AccountMenu() {
  const [user, setUser] = useState<AppUser | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  useEffect(() => { getCurrentUser().then(async (u) => { setUser(u); if (u) setAdmin(await isAdmin().catch(() => false)); }).catch(() => setUser(null)); }, []);
  if (user === undefined) return <span className="h-12 w-12" aria-hidden="true" />;
  if (!user) return <Link href="/signin" className="flex min-h-12 items-center px-2 font-semibold underline underline-offset-4">Sign in</Link>;
  const initial = (user.name ?? user.email ?? "U").trim().charAt(0).toUpperCase();
  return (
    <div className="relative" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label="Account menu" className="grid h-12 w-12 place-items-center">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-semibold text-white">{initial}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-20 mt-1 w-44 rounded-md border border-line bg-white py-1 shadow-sheet">
          <Link role="menuitem" href="/profile" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 hover:bg-paper">Profile</Link>
          {admin && <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className="flex min-h-12 items-center px-4 hover:bg-paper">Admin</Link>}
          <button role="menuitem" type="button" className="flex min-h-12 w-full items-center px-4 text-left hover:bg-paper"
            onClick={async () => { await signOut(); window.location.assign("/"); }}>Sign out</button>
        </div>
      )}
    </div>
  );
}
