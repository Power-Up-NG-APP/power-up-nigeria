import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { z } from "zod";
import { BandBadgeIcon, BoltIcon, ChevronIcon, KeypadIcon, MeterBoxIcon } from "@/components/icons";
import { SponsorCard } from "@/components/SponsorCard";
import { DiscoLogo } from "@/components/DiscoLogo";
import { BAND_TARIFFS, DISCOS, computeBreakdown, getDisco, naira, type Band } from "@/lib/discos";
import { formatMeter, formatToken, generateToken, processPayment, verifyMeter, type VerifyResult } from "@/lib/gateway";
import { recordSpend, useSavedMeters, useTransactions } from "@/lib/store";

const searchSchema = z.object({
  disco: z.string().optional(),
  meter: z.string().optional(),
});

export const Route = createFileRoute("/recharge")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Recharge — Voltify Demo" },
      { name: "description", content: "Run a simulated meter lookup and demo recharge. No money is collected and no real token is issued." },
      { property: "og:title", content: "Recharge — Voltify" },
      { property: "og:description", content: "Buy STS tokens and settle utility bills across all 12 Nigerian DisCos." },
    ],
  }),
  component: Recharge,
});

type Step = "details" | "amount" | "payment" | "receipt";

function Recharge() {
  const search = Route.useSearch();
  const { meters, upsert } = useSavedMeters();
  const { add } = useTransactions();
  const selectedSaved = meters.find((m) => m.id === search.meter);
  const [disco, setDisco] = useState(search.disco ?? selectedSaved?.disco ?? "IKEDC");
  const [accountType, setAccountType] = useState<"prepaid" | "postpaid">(
    selectedSaved?.accountType ?? "prepaid",
  );
  const [meterNumber, setMeterNumber] = useState(selectedSaved?.meterNumber ?? "");
  const [amount, setAmount] = useState(5000);
  const [customAmount, setCustomAmount] = useState("");
  const [method, setMethod] = useState("Debit card");
  const [step, setStep] = useState<Step>("details");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [nickname, setNickname] = useState(selectedSaved?.nickname ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);
  const meterInputRef = useRef<HTMLInputElement>(null);

  const total = accountType === "postpaid" && result?.minimumPayment ? Math.max(amount, result.minimumPayment) : amount;
  const breakdown = computeBreakdown(total, result?.band ?? "C");
  const currentDisco = getDisco(disco);

  const verify = async () => {
    setBusy(true);
    setError("");
    try {
      const enteredMeter = meterInputRef.current?.value ?? meterNumber;
      const verified = await verifyMeter(disco, enteredMeter.replace(/\D/g, ""), accountType);
      setResult(verified);
      setStep("amount");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not verify this meter.");
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    if (!result) return;
    setBusy(true);
    setError("");
    try {
      const paid = await processPayment();
      const nextToken = accountType === "prepaid" ? generateToken() : null;
      setReference(paid.reference);
      setToken(nextToken);
      add({
        id: crypto.randomUUID(),
        reference: paid.reference,
        disco,
        meterNumber: result.meterNumber,
        customerName: result.customerName,
        accountType,
        amount: total,
        vat: breakdown.vat,
        serviceFee: breakdown.serviceFee,
        units: breakdown.units,
        band: result.band,
        ...(nextToken ? { token: nextToken } : {}),
        status: "successful",
        method,
        createdAt: new Date().toISOString(),
      });
      recordSpend(result.meterNumber, disco, total);
      if (nickname.trim()) {
        upsert({
          nickname: nickname.trim(),
          disco,
          meterNumber: result.meterNumber,
          accountType,
          customerName: result.customerName,
          band: result.band,
        });
      }
      setStep("receipt");
    } catch {
      setError("Payment simulation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const copyToken = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      setTokenCopied(true);
      setError("");
      window.setTimeout(() => setTokenCopied(false), 1600);
    } catch {
      setError("Couldn’t copy the demo token. Try selecting it instead.");
    }
  };

  const shareReceipt = () => {
    const text = `VOLTIFY DEMO RECEIPT — SIMULATED ONLY\nNo payment was made and no real electricity token was issued.\n${currentDisco?.name}\n${result?.customerName}\n${naira(total)} · ${reference}${token ? `\nDemo token (not valid for vending): ${formatToken(token)}` : ""}\nEngineered by Pope Technologies`;
    if (navigator.share) void navigator.share({ title: "Voltify receipt", text });
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const reset = () => {
    setStep("details");
    setResult(null);
    setToken(null);
    setError("");
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-end justify-between">
        <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Recharge · DEMO</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight">
            {step === "receipt" ? "Demo complete" : "Try a demo recharge"}
          </h1>
        </div>
        <span className="text-xs font-bold text-muted-foreground">{step === "details" ? "1" : step === "amount" ? "2" : step === "payment" ? "3" : "4"}/4</span>
      </div>

      {step === "details" && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1">
            {(["prepaid", "postpaid"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setAccountType(mode)}
                className={`rounded-xl py-3 text-sm font-extrabold transition ${accountType === mode ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground"}`}
              >
                {mode === "prepaid" ? "Prepaid · STS" : "Postpaid · Bill"}
              </button>
            ))}
          </div>
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">Distribution company</label>
            <div className="flex items-center gap-3">
              <DiscoLogo code={disco} className="h-13 w-16" />
              <select value={disco} onChange={(e) => setDisco(e.target.value)} className="field appearance-none">
                {DISCOS.map((d) => <option key={d.code} value={d.code}>{d.code} — {d.name}</option>)}
              </select>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{currentDisco?.coverage}</p>
          </div>
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {accountType === "prepaid" ? "Meter number" : "Account number"}
            </label>
            <div className="relative">
              <input
                inputMode="numeric"
                ref={meterInputRef}
                value={formatMeter(meterNumber)}
                onChange={(e) => setMeterNumber(e.target.value.replace(/\D/g, ""))}
                placeholder="11 or 13 digits"
                className="field token-type pr-12"
                maxLength={16}
              />
              <MeterBoxIcon width={21} height={21} className="absolute right-4 top-3.5 text-muted-foreground" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Demo lookup only. Any 11- or 13-digit number gets sample details; no DisCo is contacted.</p>
          </div>
          <button type="button" onClick={() => void verify()} disabled={busy} className="btn-primary w-full">
            {busy ? "Verifying meter…" : "Verify customer"}
            {!busy && <ChevronIcon width={18} height={18} />}
          </button>
          {error && <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">{error}</p>}
        </section>
      )}

      {step === "amount" && result && (
        <section className="space-y-4">
          <button onClick={() => setFlipped((v) => !v)} className="w-full text-left [perspective:1000px]">
            <div className={`relative min-h-40 transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
              <div className="glow-card absolute inset-0 p-4 [backface-visibility:hidden]">
                <div className="flex items-start justify-between">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Sample demo lookup</p><p className="mt-2 text-lg font-black">{result.customerName}</p><p className="mt-1 text-xs text-muted-foreground">{result.address} · not verified with the DisCo</p></div>
                  <BandBadgeIcon className="text-success" />
                </div>
                <div className="mt-4 flex items-center justify-between text-xs"><span className="token-type text-muted-foreground">{result.meterNumber}</span><span className="font-black text-success">Band {result.band} · {naira(result.rate)}/kWh</span></div>
              </div>
              <div className="glow-card absolute inset-0 p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <p className="text-xs font-bold uppercase tracking-widest text-primary">Sample supply profile</p><p className="mt-3 text-2xl font-black">{BAND_TARIFFS[result.band].supply}</p><p className="mt-1 text-sm text-muted-foreground">Illustrative estimate only; not a live tariff lookup for {currentDisco?.name}.</p>
              </div>
            </div>
          </button>
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">{accountType === "postpaid" ? "Settlement amount" : "Top-up amount"}</label>
            <div className="grid grid-cols-4 gap-2">
              {[2000, 5000, 10000, 20000].map((value) => <button key={value} onClick={() => { setAmount(value); setCustomAmount(""); }} className={`rounded-xl border py-3 text-xs font-extrabold ${amount === value && !customAmount ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground"}`}>{naira(value)}</button>)}
            </div>
            <input value={customAmount} onChange={(e) => { const digits = e.target.value.replace(/\D/g, ""); setCustomAmount(digits); if (digits) setAmount(Number(digits)); }} placeholder="Custom amount" className="field mt-2" inputMode="numeric" />
          </div>
          <div className="glass-card space-y-2 p-4 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Gross amount</span><span className="font-bold">{naira(total)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">VAT · 7.5%</span><span>{naira(breakdown.vat)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Service charge</span><span>{naira(breakdown.serviceFee)}</span></div>
            <div className="flex justify-between border-t border-border pt-2"><span className="font-bold">Estimated units</span><span className="token-type font-bold text-success">{breakdown.units} kWh</span></div>
            {result.debtRecovery ? <p className="rounded-lg bg-primary/10 p-2 text-xs text-primary">{naira(result.debtRecovery)} estimated debt recovery deduction may apply.</p> : null}
            {result.outstanding ? <p className="rounded-lg bg-primary/10 p-2 text-xs text-primary">Outstanding bill: {naira(result.outstanding)} · minimum payment {naira(result.minimumPayment ?? 0)}.</p> : null}
          </div>
          <div className="flex gap-2"><button onClick={() => setStep("details")} className="btn-ghost flex-1">Back</button><button onClick={() => setStep("payment")} disabled={total < 500} className="btn-primary flex-1">Continue <ChevronIcon width={18} height={18} /></button></div>
        </section>
      )}

      {step === "payment" && result && (
        <section className="space-y-4">
          <div className="glass-card p-4"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Paying</p><div className="mt-2 flex justify-between"><span className="font-bold">{currentDisco?.code} · {result.customerName}</span><span className="font-black text-primary">{naira(total)}</span></div></div>
          <div className="space-y-2"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Payment method</p>{["Debit card", "USSD", "Bank transfer", "Voltify wallet"].map((option) => <button key={option} onClick={() => setMethod(option)} className={`flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm font-bold ${method === option ? "border-primary bg-primary/10" : "border-border bg-secondary"}`}><span>{option}</span><span className={`size-4 rounded-full border-2 ${method === option ? "border-primary bg-primary" : "border-muted-foreground"}`} /></button>)}</div>
          <div><label className="mb-2 block text-xs font-bold uppercase tracking-widest text-muted-foreground">Save this meter (optional)</label><input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="e.g. Home — IKEDC" className="field" /></div>
          <p className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-xs leading-5 text-primary"><strong>DEMO ONLY.</strong> No money is collected, no card or bank details are requested, and no real bill or token is processed.</p>
          <div className="flex gap-2"><button onClick={() => setStep("amount")} className="btn-ghost flex-1">Back</button><button onClick={pay} disabled={busy} className="btn-primary flex-1">{busy ? "Simulating…" : `Simulate ${naira(total)}`}</button></div>
          {error && <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">{error}</p>}
        </section>
      )}

      {step === "receipt" && result && (
        <section className="space-y-4">
          <div className="glow-card p-5 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-success/15 text-success"><BoltIcon width={28} height={28} /></div>
            <p className="mt-3 text-xs font-bold uppercase tracking-widest text-success">Demo transaction complete</p>
            <p className="mt-1 text-3xl font-black">{naira(total)}</p>
            <p className="mt-1 text-xs text-muted-foreground">SIMULATED · no payment made · {reference} · {new Date().toLocaleString("en-NG")}</p>
            {token ? <div className="mt-5 rounded-2xl bg-black/30 p-4"><p className="text-xs font-bold uppercase tracking-widest text-primary">Demo token · not valid for vending</p><p className="token-type mt-3 break-words text-lg font-bold leading-8 text-success">{formatToken(token)}</p><p className="mt-2 text-xs text-muted-foreground">This generated sample is not issued by a DisCo and will not work on a meter.</p><button onClick={copyToken} className="btn-primary mt-4 w-full"><KeypadIcon width={18} height={18} /> {tokenCopied ? "Copied demo token" : "Copy demo token"}</button></div> : <div className="mt-5 rounded-xl bg-success/10 p-3 text-left text-xs"><strong>Demo clearance receipt only.</strong> No postpaid bill payment was sent to the DisCo.</div>}
          </div>
          {token && <div className="glass-card p-4"><p className="text-sm font-extrabold">Punch into your CIU</p><ol className="mt-3 space-y-2 text-xs text-muted-foreground"><li><span className="mr-2 font-bold text-primary">01</span> Switch on the customer interface unit.</li><li><span className="mr-2 font-bold text-primary">02</span> Enter the 20 digits exactly as shown.</li><li><span className="mr-2 font-bold text-primary">03</span> Press the blue Enter / OK key and wait for Accepted.</li></ol></div>}
          <SponsorCard variant="banner" />
          <div className="flex gap-2"><button onClick={shareReceipt} className="btn-primary flex-1">Share receipt</button><button onClick={reset} className="btn-ghost flex-1">New recharge</button></div>
          <Link to="/receipts" className="block text-center text-xs font-bold text-primary">View all receipts</Link>
        </section>
      )}
    </div>
  );
}