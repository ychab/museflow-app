type Props = {
  /** What the bar measures, for a screen reader. */
  label: string;
  /** How far it is, from 0 to 1, or null when nothing tells: a bar with no end. */
  share: number | null;
};

/** The bar of what is under way. */
export function ProgressBar({ label, share }: Props) {
  if (share === null) {
    return (
      // A `<progress>` without a value cannot be drawn the same in every browser once restyled.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- as above
      <div role="progressbar" aria-label={label} className="h-1.5 w-full overflow-hidden rounded-full bg-line">
        {/* Still, and in the middle under Reduce Motion: at the start, it would read as a share. */}
        <div className="mx-auto h-full w-2/5 rounded-full bg-ink motion-safe:mx-0 motion-safe:animate-slide" />
      </div>
    );
  }

  return (
    <progress
      aria-label={label}
      value={share}
      max={1}
      className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-ink [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-ink"
    />
  );
}
