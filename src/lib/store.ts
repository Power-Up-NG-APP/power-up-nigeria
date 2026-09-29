import { useCallback, useEffect, useState } from "react";
import type { Band } from "./discos";

export interface SavedMeter {
  id: string;
  nickname: string;
  disco: string;
  meterNumber: string;
  accountType: "prepaid" | "postpaid";
  customerName: string;
  band: Band;
  lastRecharged?: string;
  totalSpend: number;
  lowUnitThreshold: number;
}

export interface Txn {
  id: string;
  reference: string;
  disco: string;
  meterNumber: string;
  customerName: string;
  accountType: "prepaid" | "postpaid";
  amount: number;
  vat: number;
  serviceFee: number;
  units: number;
  band: Band;
  token?: string;
  status: "successful" | "pending" | "failed";
  method: string;
  createdAt: string;
}

export interface Prefs {
  showSponsors: boolean;
  analytics: boolean;
  lowUnitAlerts: boolean;
}

const KEYS = { meters: "voltify.meters", txns: "voltify.txns", prefs: "voltify.prefs" } as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("voltify:store"));
  } catch {
    /* storage full or blocked */
  }
}

function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    const sync = () => setValue(read(key, fallback));
    sync();
    window.addEventListener("voltify:store", sync);
    return () => window.removeEventListener("voltify:store", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const save = useCallback(
    (next: T) => {
      write(key, next);
      setValue(next);
    },
    [key],
  );

  return [value, save] as const;
}

export function useSavedMeters() {
  const [meters, save] = usePersisted<SavedMeter[]>(KEYS.meters, []);

  const upsert = (meter: Omit<SavedMeter, "id" | "totalSpend" | "lowUnitThreshold"> & Partial<SavedMeter>) => {
    const current = read<SavedMeter[]>(KEYS.meters, []);
    const existing = current.find((m) => m.meterNumber === meter.meterNumber && m.disco === meter.disco);
    if (existing) {
      save(current.map((m) => (m.id === existing.id ? { ...existing, ...meter, id: existing.id } : m)));
      return existing.id;
    }
    const id = crypto.randomUUID();
    save([
      ...current,
      { totalSpend: 0, lowUnitThreshold: 20, ...meter, id } as SavedMeter,
    ]);
    return id;
  };

  const remove = (id: string) => save(read<SavedMeter[]>(KEYS.meters, []).filter((m) => m.id !== id));

  const update = (id: string, patch: Partial<SavedMeter>) =>
    save(read<SavedMeter[]>(KEYS.meters, []).map((m) => (m.id === id ? { ...m, ...patch } : m)));

  return { meters, upsert, remove, update };
}

export function useTransactions() {
  const [txns, save] = usePersisted<Txn[]>(KEYS.txns, []);
  const add = (txn: Txn) => save([txn, ...read<Txn[]>(KEYS.txns, [])]);
  const clear = () => save([]);
  return { txns, add, clear };
}

export function usePrefs() {
  const [prefs, save] = usePersisted<Prefs>(KEYS.prefs, {
    showSponsors: true,
    analytics: false,
    lowUnitAlerts: true,
  });
  return { prefs, setPrefs: (patch: Partial<Prefs>) => save({ ...prefs, ...patch }) };
}

export function recordSpend(meterNumber: string, disco: string, amount: number) {
  const current = read<SavedMeter[]>(KEYS.meters, []);
  write(
    KEYS.meters,
    current.map((m) =>
      m.meterNumber === meterNumber && m.disco === disco
        ? { ...m, totalSpend: m.totalSpend + amount, lastRecharged: new Date().toISOString() }
        : m,
    ),
  );
}

export function clearAllData() {
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  window.dispatchEvent(new Event("voltify:store"));
}
