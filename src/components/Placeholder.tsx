/** Neutral photo placeholder. Fixed aspect ratio, caption describes the photo to be taken. */
export function Placeholder({
  caption,
  ratio = "4 / 3",
  children,
  className = "",
}: {
  caption: string;
  ratio?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div className="relative w-full bg-paper" style={{ aspectRatio: ratio }} role="img" aria-label={caption}>
        {children}
      </div>
      <figcaption className="mt-2 text-sm text-ink-2">{caption}</figcaption>
    </figure>
  );
}
