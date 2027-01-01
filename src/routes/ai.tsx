import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BandBadgeIcon, KeypadIcon, SparkIcon } from "@/components/icons";
import { BAND_TARIFFS, type Band, naira } from "@/lib/discos";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "Voltify Tools — Meter help & burn-rate estimates" },
      { name: "description", content: "Offline meter troubleshooting guides and illustrative household power estimates; not live AI or utility data." },
      { property: "og:title", content: "Voltify AI — Meter help & burn-rate tools" },
      { property: "og:description", content: "Practical troubleshooting and household power estimates for Nigerian homes." },
    ],
  }),
  component: AiHub,
});

const ISSUES: Record<string, { title: string; intro: string; steps: string[] }> = {
  Reject: { title: "Token rejected", intro: "Most Reject messages mean the token was already used, entered incorrectly, or belongs to another meter.", steps: ["Check every 4-digit group against your receipt.", "Confirm the meter number on the token matches this CIU.", "Wait 30 seconds, then enter the token again without spaces.", "If it still rejects, contact your DisCo with the reference number."] },
  "Error 02": { title: "Error 02", intro: "This usually indicates a meter communication or CIU pairing issue.", steps: ["Unplug the CIU for 60 seconds and reconnect it.", "Use the original CIU cable and a direct wall socket.", "Enter the token after the meter display shows a stable connection.", "Do not repeatedly enter the code — protect the attempt counter."] },
  "Tamper Lock": { title: "Tamper lock", intro: "The meter detected a tamper event and needs a DisCo reset before recharge.", steps: ["Switch off heavy appliances and photograph the meter display.", "Do not open the meter or break the seal.", "Call your DisCo tamper desk and quote the meter number.", "Only retry the token after the reset confirmation."] },
  "Low Battery": { title: "Low CIU battery", intro: "Your customer interface unit may not have enough power to complete token entry.", steps: ["Replace batteries or use the CIU power adapter.", "Keep the CIU close to the meter during entry.", "Enter the token once the display is bright and stable.", "If the meter itself is dark, report a supply or meter fault."] },
  KCT: { title: "Key Change Token", intro: "A tariff revision or meter migration can require a KCT before the electricity token.", steps: ["Enter the KCT first — never combine it with the energy token.", "Wait for the display to show Accepted or Success.", "Enter the energy token immediately after the KCT.", "Keep both receipts in Voltify for future reference."] },
};

function AiHub() {
  const [issue, setIssue] = useState("Reject");
  const [brand, setBrand] = useState("Conlog");
  const [band, setBand] = useState<Band>("C");
  const [ac, setAc] = useState(4);
  const [freezer, setFreezer] = useState(8);
  const [pump, setPump] = useState(2);
  const [lighting, setLighting] = useState(6);
  const [tv, setTv] = useState(5);
  const selected = ISSUES[issue] ?? ISSUES["Reject"] ?? { title: "Token rejected", intro: "Check your receipt and meter number.", steps: [] };
  const dailyKwh = useMemo(() => +(ac * 1.1 + freezer * 0.12 + pump * 0.75 + lighting * 0.08 + tv * 0.1).toFixed(1), [ac, freezer, pump, lighting, tv]);
  const monthlyKwh = +(dailyKwh * 30).toFixed(0);
  const monthlyCost = +(monthlyKwh * BAND_TARIFFS[band].rate).toFixed(0);
  const topUpDays = +(5000 / BAND_TARIFFS[band].rate / dailyKwh).toFixed(1);

  return (
    <div className="space-y-5 pb-6">
      <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Voltify tools · Offline demo</p><h1 className="mt-1 text-2xl font-black tracking-tight">Power, made practical.</h1><p className="mt-2 text-sm text-muted-foreground">Rule-based troubleshooting guides and illustrative estimates; this is not live AI or utility data.</p></div>
      <section className="space-y-3"><div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary"><KeypadIcon width={19} height={19} /></span><h2 className="text-sm font-extrabold">CIU error guides</h2></div><div className="flex gap-2 overflow-x-auto pb-1">{Object.keys(ISSUES).map((name) => <button key={name} onClick={() => setIssue(name)} className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-bold ${issue === name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-muted-foreground"}`}>{name}</button>)}</div><div className="glass-card p-4"><div className="flex gap-2"><select value={brand} onChange={(e) => setBrand(e.target.value)} className="field flex-1"><option>Conlog</option><option>Hexing</option><option>MOJEC</option><option>Chint</option><option>Landis+Gyr</option></select><span className="grid size-12 place-items-center rounded-xl bg-success/15 text-success"><BandBadgeIcon width={21} height={21} /></span></div><p className="mt-2 text-[0.7rem] text-muted-foreground">The guidance below is generic and does not change by meter brand.</p><p className="mt-4 text-base font-black">{selected.title} · {brand}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{selected.intro}</p><ol className="mt-4 space-y-3">{selected.steps.map((step, index) => <li key={step} className="flex gap-3 text-xs leading-5"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary/15 font-bold text-primary">{index + 1}</span><span>{step}</span></li>)}</ol></div></section>
      <section className="space-y-3"><div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary"><SparkIcon width={19} height={19} /></span><h2 className="text-sm font-extrabold">Burn-rate estimator</h2></div><div className="glass-card p-4"><label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">Your feeder band</label><div className="grid grid-cols-5 gap-1">{(Object.keys(BAND_TARIFFS) as Band[]).map((b) => <button key={b} onClick={() => setBand(b)} className={`rounded-lg py-2 text-xs font-black ${band === b ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{b}</button>)}</div><p className="mt-2 text-xs text-muted-foreground">{BAND_TARIFFS[band].supply} · {naira(BAND_TARIFFS[band].rate)}/kWh reference tariff</p>{[["Inverter AC", ac, setAc, 12], ["Deep freezer", freezer, setFreezer, 24], ["Pumping machine", pump, setPump, 8], ["LED lighting", lighting, setLighting, 12], ["TV / decoder", tv, setTv, 12]].map(([name, value, setter, max]) => <label key={name as string} className="mt-4 block text-xs"><span className="mb-1 flex justify-between font-bold"><span>{name as string}</span><span className="text-primary">{value as number} hrs/day</span></span><input type="range" min="0" max={max as number} value={value as number} onChange={(e) => (setter as (v: number) => void)(Number(e.target.value))} className="w-full accent-primary" /></label>)}<div className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center"><div><p className="token-type text-lg font-black text-success">{dailyKwh}</p><p className="text-[0.6rem] text-muted-foreground">kWh / day</p></div><div><p className="token-type text-lg font-black text-primary">{monthlyKwh}</p><p className="text-[0.6rem] text-muted-foreground">kWh / month</p></div><div><p className="token-type text-lg font-black">{topUpDays}</p><p className="text-[0.6rem] text-muted-foreground">days / ₦5k</p></div></div><p className="mt-3 rounded-lg bg-primary/10 p-3 text-xs text-primary">Estimated monthly energy cost: <strong>{naira(monthlyCost)}</strong>. Actual usage varies by appliance efficiency.</p></div></section>
      <section className="glass-card p-4"><p className="text-sm font-extrabold">Demo top-up estimate</p><p className="mt-2 text-xs leading-5 text-muted-foreground">Keep one planned recharge ahead of your average burn rate. Band {band} reference supply is {BAND_TARIFFS[band].supply.toLowerCase()}, so ₦5,000 lasts roughly {topUpDays === null ? "— (set appliance hours above)" : `${topUpDays} days`} at this sample profile.</p></section>
    </div>
  );
}