import { usePrefs } from "@/lib/store";

export function SponsorCard({ variant = "card" }: { variant?: "card" | "banner" }) {
  const { prefs } = usePrefs();
  if (!prefs.showSponsors) return null;

  if (variant === "banner") {
    return (
      <div className="glass-card flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground">
            Sponsored slot
          </p>
          <p className="text-sm font-semibold">Ad banner placeholder — 320x100</p>
        </div>
        <span className="rounded-lg bg-secondary px-2 py-1 text-[0.65rem] font-bold text-muted-foreground">
          AD
        </span>
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3">
        <p className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground">
          Sponsored
        </p>
        <span className="rounded-lg bg-secondary px-2 py-0.5 text-[0.6rem] font-bold text-muted-foreground">
          AD
        </span>
      </div>
      <div className="flex items-center gap-3 p-4">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent to-primary text-lg font-black text-primary-foreground">
          PT
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">Your brand here</p>
          <p className="text-xs text-muted-foreground">
            Native sponsor placement reserved for Pope Technologies partners.
          </p>
        </div>
      </div>
    </div>
  );
}
