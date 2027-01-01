import { createFileRoute, Link } from "@tanstack/react-router";
import { MeterBoxIcon, TrashIcon } from "@/components/icons";
import { getDisco, naira } from "@/lib/discos";
import { useSavedMeters } from "@/lib/store";

export const Route = createFileRoute("/meters")({
  head: () => ({ meta: [{ title: "Saved meters — Voltify" }, { name: "description", content: "Manage saved Nigerian electricity meters and quick recharge profiles." }, { property: "og:title", content: "Saved meters — Voltify" }, { property: "og:description", content: "Manage your home, shop and family meters in one place." }] }),
  component: Meters,
});

function Meters() {
  const { meters, remove, update } = useSavedMeters();

  return (
    <div className="space-y-5 pb-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">On this device</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight">Saved meters</h1>
          <p className="mt-1 text-xs text-muted-foreground">Demo recharges only; spend totals are simulated.</p>
        </div>
        <MeterBoxIcon className="shrink-0 text-primary" />
      </div>

      {meters.length === 0 ? (
        <div className="glass-card p-6 text-center">
          <MeterBoxIcon width={32} height={32} className="mx-auto text-muted-foreground" />
          <p className="mt-3 text-sm font-bold">No meters saved yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Save a meter nickname during a demo recharge.</p>
          <Link to="/recharge" className="btn-primary mt-4">Open demo recharge</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {meters.map((m) => (
            <article key={m.id} className="glass-card p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0">
                  <span className="rounded-lg px-2 py-1 text-[0.65rem] font-black" style={{ color: getDisco(m.disco)?.hue, background: `${getDisco(m.disco)?.hue ?? "#F59E0B"}22` }}>{m.disco}</span>
                  <h2 className="mt-2 truncate text-base font-extrabold">{m.nickname}</h2>
                  <p className="token-type mt-1 break-all text-xs text-muted-foreground">{m.meterNumber} · Band {m.band}</p>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm(`Remove “${m.nickname}” from this device?`)) remove(m.id);
                  }}
                  aria-label={`Delete ${m.nickname}`}
                  className="rounded-lg p-2 text-destructive"
                >
                  <TrashIcon width={18} height={18} />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-secondary p-3">
                  <p className="text-muted-foreground">Demo spend</p>
                  <p className="mt-1 font-black">{naira(m.totalSpend)}</p>
                </div>
                <label className="rounded-xl bg-secondary p-3">
                  <span className="text-muted-foreground">Alert threshold (kWh)</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={m.lowUnitThreshold}
                    onChange={(e) => update(m.id, { lowUnitThreshold: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                    className="mt-1 w-full bg-transparent font-black outline-hidden"
                  />
                </label>
              </div>
              <Link to="/recharge" search={{ meter: m.id }} className="btn-primary mt-3 w-full !min-h-11">
                Try demo for {m.nickname}
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}