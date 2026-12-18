import { SUPPORT } from "@/content/site";
import { Icon, type IconName } from "./Icon";

function Row({ label, icon, href, height }: { label: string; icon: IconName; href: string | null; height: string }) {
  const cls = `flex w-full items-center gap-3 border-b border-line px-1 ${height}`;
  if (!href) {
    return (
      <div className={`${cls} text-ink-2`} aria-disabled="true">
        <Icon name={icon} />
        <span className="flex-1">{label}</span>
        <span className="text-sm">Coming soon</span>
      </div>
    );
  }
  return (
    <a href={href} className={`${cls} font-medium hover:text-accent`}>
      <Icon name={icon} />
      <span className="flex-1">{label}</span>
    </a>
  );
}

/** Call / WhatsApp / Email rows. Empty SUPPORT values render a disabled "Coming soon" row. */
export function ContactRows({ rowHeight = "min-h-12" }: { rowHeight?: string }) {
  const wa = SUPPORT.whatsapp.replace(/\D/g, "");
  return (
    <div className="border-t border-line">
      <Row label="Call us" icon="phone" href={SUPPORT.phone ? `tel:${SUPPORT.phone}` : null} height={rowHeight} />
      <Row label="WhatsApp us" icon="chat" href={wa ? `https://wa.me/${wa}` : null} height={rowHeight} />
      <Row label="Email us" icon="mail" href={SUPPORT.email ? `mailto:${SUPPORT.email}` : null} height={rowHeight} />
    </div>
  );
}
