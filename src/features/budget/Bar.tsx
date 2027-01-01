/** The drawing of a share of the budget. Its colour says "used up" only beside the figure, which says it too. */
export function Bar({ share, className }: { share: number; className: string }) {
  return (
    <span aria-hidden="true" className={`block overflow-hidden rounded-full bg-line ${className}`}>
      <span className={`block h-full ${share < 1 ? "bg-good" : "bg-alert"}`} style={{ width: `${share * 100}%` }} />
    </span>
  );
}

export function Dot({ share }: { share: number }) {
  return <span aria-hidden="true" className={`size-2.5 rounded-full ${share < 1 ? "bg-good" : "bg-alert"}`} />;
}
