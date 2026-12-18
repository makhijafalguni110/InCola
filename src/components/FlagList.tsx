import type { Flag } from "@/lib/ai/listing-rules";
import { Icon } from "./Icon";

const SEV = { high: { icon: "octagon", label: "High" }, warn: { icon: "triangle", label: "Medium" }, info: { icon: "info", label: "Low" } } as const;

export function FlagList({ flags, aiUsed }: { flags: Flag[]; aiUsed?: boolean }) {
  return (
    <div role="status" className="rounded-md border border-line p-3">
      {flags.length === 0 ? <p className="font-medium">No flags found.</p> : (
        <ul className="space-y-2">
          {flags.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Icon name={SEV[f.severity].icon} size={18} className="mt-0.5 shrink-0" />
              <span><strong>{SEV[f.severity].label}:</strong> {f.message}</span>
            </li>
          ))}
        </ul>
      )}
      {aiUsed && <p className="mt-2 text-xs text-ink-2">Wording checks by NestIt AI</p>}
    </div>
  );
}
