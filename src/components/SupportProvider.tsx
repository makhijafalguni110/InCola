"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { SupportSheet } from "./SupportSheet";
import { Icon } from "./Icon";

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const useSupport = () => useContext(Ctx);

export function SupportProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);
  const pathname = usePathname();
  const openSheet = useCallback(() => setOpen(true), []);
  const value = useMemo(() => ({ open: openSheet }), [openSheet]);

  // Hide the floating button while the on-screen keyboard is open.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const check = () => setKbOpen(vv.height < window.innerHeight * 0.75);
    vv.addEventListener("resize", check);
    return () => vv.removeEventListener("resize", check);
  }, []);

  // On onboarding, "Help" lives in the header instead (never overlaps sticky Continue).
  const showFab = !pathname.startsWith("/onboarding") && !pathname.startsWith("/messages/") && !pathname.startsWith("/flats/") && !kbOpen;
  const inApp = ["/flats", "/people", "/shortlist", "/messages", "/profile", "/admin"].some((p) => pathname.startsWith(p));

  return (
    <Ctx.Provider value={value}>
      {children}
      {showFab && (
        <button
          type="button"
          onClick={openSheet}
          className={`fixed right-4 ${inApp ? "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-4" : "bottom-[max(1rem,env(safe-area-inset-bottom))]"} z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-5 text-base font-semibold text-white`}
        >
          <Icon name="phone" size={18} />
          Talk to us
        </button>
      )}
      <SupportSheet open={open} onClose={() => setOpen(false)} />
    </Ctx.Provider>
  );
}
