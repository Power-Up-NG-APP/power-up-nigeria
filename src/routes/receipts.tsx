import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CopyIcon, ReceiptShieldIcon } from "@/components/icons";
import { getDisco, naira } from "@/lib/discos";
import { formatToken } from "@/lib/gateway";
import { useTransactions } from "@/lib/store";

export const Route = createFileRoute("/receipts")({
  head: () => ({
    meta: [
      { title: "Receipts & tokens — Voltify" },
      { name: "description", content: "View and copy your offline Voltify electricity tokens and settlement receipts." },
      { property: "og:title", content: "Receipts & tokens — Voltify" },
      { property: "og:description", content: "Your token ledger stays accessible offline." },
    ],
  }),
  component: Receipts,
});

function Receipts() {
  const { txns, clear } = useTransactions();
  const [filter, setFilter] = useState("all");
  const [copied, setCopied] = useState("");
  const shown = useMemo(() => txns.filter((t) => filter === "all" || t.disco === filter), [txns, filter]);
  const copy = async (token: string) => { await navigator.clipboard.writeText(token); setCopied(token); setTimeout(() => setCopied(""), 1500); };
  const share = (token?: string, reference?: string) => { const text = `Voltify receipt ${reference ?? ""}${token ? ` — STS token ${formatToken(token)}` : ""}`; if (navigator.share) void navigator.share({ title: "Voltify receipt", text }); else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer"); };

  return <div className="space-y-5 pb-6"><div className="flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Offline vault</p><h1 className="mt-1 text-2xl font-black tracking-tight">Receipts & tokens</h1></div><span className="grid size-11 place-items-center rounded-xl bg-success/15 text-success"><ReceiptShieldIcon width={22} height={22} /></span></div><div className="flex gap-2 overflow-x-auto pb-1"><button onClick={() => setFilter("all")} className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold ${filter === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>All receipts</button>{[...new Set(txns.map((t) => t.disco))].map((d) => <button key={d} onClick={() => setFilter(d)} className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold ${filter === d ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{d}</button>)}</div>{shown.length === 0 ? <div className="glass-card p-6 text-center"><ReceiptShieldIcon width={30} height={30} className="mx-auto text-muted-foreground" /><p className="mt-3 text-sm font-bold">No receipts yet</p><p className="mt-1 text-xs text-muted-foreground">Complete a simulated recharge and your receipt will remain here offline.</p></div> : <div className="space-y-3">{shown.map((t) => <article key={t.id} className="glass-card p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-extrabold">{getDisco(t.disco)?.name ?? t.disco}</p><p className="mt-1 text-xs text-muted-foreground">{t.customerName} · {t.meterNumber}</p></div><span className={`rounded-lg px-2 py-1 text-[0.65rem] font-black ${t.status === "successful" ? "bg-success/15 text-success" : t.status === "pending" ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}`}>{t.status}</span></div><div className="mt-4 flex items-end justify-between"><div><p className="text-xl font-black">{naira(t.amount)}</p><p className="text-xs text-muted-foreground">{t.units} kWh · {t.method} · {new Date(t.createdAt).toLocaleDateString("en-NG")}</p></div><p className="token-type text-[0.65rem] text-muted-foreground">{t.reference}</p></div>{t.token ? <div className="mt-4 rounded-xl bg-success/10 p-3"><p className="text-[0.65rem] font-bold uppercase tracking-widest text-success">20-digit STS token</p><p className="token-type mt-2 break-words text-sm font-bold leading-7 text-success">{formatToken(t.token)}</p><div className="mt-3 flex gap-2"><button onClick={() => copy(t.token ?? "")} className="btn-ghost !min-h-10 flex-1 !px-3 !text-xs"><CopyIcon width={16} height={16} />{copied === t.token ? "Copied" : "Copy token"}</button><button onClick={() => share(t.token, t.reference)} className="btn-ghost !min-h-10 flex-1 !px-3 !text-xs">Share</button></div></div> : null}</article>)}</div>}{txns.length > 0 && <button onClick={() => { if (window.confirm("Clear all local Voltify receipts?")) clear(); }} className="w-full py-3 text-xs font-bold text-destructive">Clear offline receipts</button>}<p className="text-center text-[0.65rem] text-muted-foreground">Receipts are stored on this device. No account or cloud sync required.</p></div>;
}