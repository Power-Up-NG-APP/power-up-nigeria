import { PopeCrestIcon } from "./icons";

export function PopeBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "inline-flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-widest text-muted-foreground"
          : "flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
      }
    >
      <PopeCrestIcon width={compact ? 14 : 16} height={compact ? 14 : 16} className="text-primary" />
      Engineered by Pope Technologies
    </div>
  );
}
