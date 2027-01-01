import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BAND_TARIFFS, DISCOS, getDisco, naira } from "@/lib/discos";
import { formatToken } from "@/lib/gateway";
import { useSavedMeters, useTransactions } from "@/lib/store";
import { SponsorCard } from "@/components/SponsorCard";
import { DiscoLogo } from "@/components/DiscoLogo";
import {
  BoltIcon,
  ChevronIcon,
  CopyIcon,
  MeterBoxIcon,
  ReceiptShieldIcon,
  TransformerIcon,
} from "@/components/icons";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Voltify Dashboard — Recharge any Nigerian meter" },
      {
        name: "description",
        content:
          "Quick-recharge saved meters, copy STS tokens and track DisCo feeder status across Nigeria's 12 distribution companies.",
      },
      { property: "og:title", content: "Voltify Dashboard — Recharge any Nigerian meter" },
      {
        property: "og:description",
        content: "One-tap meter recharge, instant STS tokens and offline receipts.",
      },
    ],
  }),
  component: Dashboard,
});

const FEEDER_NOTES = [
  { disco: "IKEDC", note: "Ikeja Band A feeders stable — 21 hrs average supply", ok: true },
  { disco: "EKEDC", note: "Lekki injection substation maintenance 10am–2pm", ok: false },
  { disco: "AEDC", note: "Gwarinpa feeder restored after grid dip", ok: true },
  { disco: "PHED", note: "Trans-Amadi line on rotational load shedding", ok: false },
];

function Dashboard() {
  const { meters } = useSavedMeters();
  const { txns } = useTransactions();
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);

  const copy = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(token);
      setCopyError(false);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
      setCopyError(true);
    }
  };

  const now = new Date();
  const monthSpend = txns
    .filter((t) => {
      const created = new Date(t.createdAt);
      return (
        t.status === "successful" &&
        created.getMonth() === now.getMonth() &&
        created.getFullYear() === now.getFullYear()
      );
    })
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-5 pb-6">
      <section className="glow-card p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">This month · Demo only</p>
        <p className="mt-1 text-3xl font-black tracking-tight">{naira(monthSpend)}</p>
        <p className="text-xs text-muted-foreground">
          {txns.filter((t) => t.status === "successful").length} simulated recharges ·{" "}
          {meters.length} saved meters
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Link to="/recharge" className="btn-primary !min-h-[3rem] !text-[0.8rem]">
            <BoltIcon width={18} height={18} /> Buy
          </Link>
          <Link to="/recharge" className="btn-ghost !text-[0.8rem]">
            <MeterBoxIcon width={18} height={18} /> Verify
          </Link>
          <Link to="/receipts" className="btn-ghost !text-[0.8rem]">
            <ReceiptShieldIcon width={18} height={18} /> Tokens
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
            Quick recharge
          </h2>
          <Link to="/meters" className="text-xs font-bold text-primary">
            Manage
          </Link>
        </div>
        {meters.length === 0 ? (
          <Link to="/recharge" className="glass-card flex items-center gap-3 p-4">
            <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
              <MeterBoxIcon width={22} height={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">No saved meters yet</p>
              <p className="text-xs text-muted-foreground">
                Recharge once and Voltify saves the meter for 1-tap reorder.
              </p>
            </div>
            <ChevronIcon width={18} height={18} className="text-muted-foreground" />
          </Link>
        ) : (
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {meters.map((m) => (
              <Link
                key={m.id}
                to="/recharge"
                search={{ meter: m.id }}
                className="glass-card tactile w-56 shrink-0 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <DiscoLogo code={m.disco} className="size-7" />
                    <span className="text-[0.65rem] font-black text-primary">{m.disco}</span>
                  </span>
                  <span className="text-[0.65rem] font-bold text-success">
                    {BAND_TARIFFS[m.band].label}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm font-extrabold">{m.nickname}</p>
                <p className="token-type text-xs text-muted-foreground">{m.meterNumber}</p>
                <p className="mt-2 text-[0.7rem] text-muted-foreground">
                  Spent {naira(m.totalSpend)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <SponsorCard />

      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
            Recent demo tokens
        </h2>
        {txns.filter((t) => t.token).length === 0 ? (
          <p className="glass-card p-4 text-xs text-muted-foreground">
            Simulated tokens appear here. They are not issued by a DisCo and will not vend electricity.
          </p>
        ) : (
          <ul className="space-y-2">
            {txns
              .filter((t) => t.token)
              .slice(0, 4)
              .map((t) => (
                <li key={t.id} className="glass-card flex items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.7rem] font-bold text-muted-foreground">
                      {t.disco} · {naira(t.amount)} · {t.units} kWh
                    </p>
                    <p className="token-type truncate text-sm font-bold text-success">
                      {formatToken(t.token ?? "")}
                    </p>
                  </div>
                  <button
                    onClick={() => copy(t.token ?? "")}
                    className="btn-ghost !min-h-10 !px-3 !text-[0.7rem]"
                  >
                    <CopyIcon width={16} height={16} />
                    {copied === t.token ? "Copied" : "Copy"}
                  </button>
                </li>
              ))}
          </ul>
        )}
        {copyError && <p role="status" className="text-xs text-destructive">Couldn’t copy. Try selecting the demo token instead.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
          DisCo status
        </h2>
        <ul className="glass-card divide-y divide-border">
          {FEEDER_NOTES.map((f) => (
            <li key={f.disco} className="flex items-start gap-3 p-4">
              <TransformerIcon
                width={20}
                height={20}
                className={f.ok ? "text-success" : "text-primary"}
              />
              <div>
                <p className="text-xs font-extrabold">{f.disco}</p>
                <p className="text-xs text-muted-foreground">{f.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-widest text-muted-foreground">
          All 12 DisCos covered
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {DISCOS.map((d) => (
            <Link
              key={d.code}
              to="/recharge"
              search={{ disco: d.code }}
              className="glass-card tactile flex items-center gap-2 p-3"
            >
              <DiscoLogo code={d.code} className="h-10 w-12" />
              <span className="min-w-0">
                <span className="block truncate text-[0.72rem] font-extrabold">{d.code}</span>
                <span className="block truncate text-[0.62rem] text-muted-foreground">
                  {d.coverage}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
