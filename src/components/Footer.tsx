import Link from "next/link";
import { SUPPORT } from "@/content/site";

export function Footer() {
  return (
    <footer className="on-dark bg-ink text-white">
      <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6">
        <p className="font-display text-2xl font-bold">Incola</p>
        <p className="mt-1 text-white/80">Gurugram only, for now.</p>
        <ul className="mt-6 flex flex-wrap gap-x-6 text-sm">
          {/* Privacy and Terms pages need real legal text before launch: shown as not-yet-available, not as dead links. */}
          <li className="flex min-h-12 items-center text-white/60">Privacy (coming soon)</li>
          <li className="flex min-h-12 items-center text-white/60">Terms (coming soon)</li>
          <li><Link href="/#support" className="flex min-h-12 items-center underline underline-offset-4">Report a listing</Link></li>
          <li><Link href="/#support" className="flex min-h-12 items-center underline underline-offset-4">Contact</Link></li>
        </ul>
        <p className="text-sm text-white/80">Support: {SUPPORT.hours}</p>
        <p className="mt-6 border-t border-white/20 pt-4 text-sm text-white/80">
          Incola is in early testing. Listings are added by our founders after a visit.
        </p>
      </div>
    </footer>
  );
}
