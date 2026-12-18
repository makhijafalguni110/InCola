import { Icon } from "./Icon";

type Props = {
  label: string;
  onRemove?: () => void;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
};

export function Chip({ label, onRemove, onClick, selected, disabled }: Props) {
  const base =
    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium";
  const tone = selected ? "border-ink bg-ink text-white" : "border-ink bg-white text-ink";
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={!!selected}
        disabled={disabled}
        className={`${base} ${tone} min-h-12 disabled:border-line disabled:text-ink-2 sm:min-h-10`}
      >
        {selected && <Icon name="check" size={16} />}
        {label}
      </button>
    );
  }
  return (
    <span className={`${base} ${tone}`}>
      {label}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className="-mr-1.5 grid h-8 w-8 place-items-center">
          <Icon name="x" size={14} />
        </button>
      )}
    </span>
  );
}
