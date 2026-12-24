/** Círculo dorado con las iniciales del autor. */
export function AuthorAvatar({ initials, size = "md" }: { initials: string; size?: "sm" | "md" | "lg" }) {
  const dims = {
    sm: "size-7 text-[11px]",
    md: "size-9 text-sm",
    lg: "size-11 text-base",
  }[size];
  return (
    <div
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--color-gold)_0%,#a08552_100%)] font-display font-medium text-coal ${dims}`}
    >
      {initials}
    </div>
  );
}
