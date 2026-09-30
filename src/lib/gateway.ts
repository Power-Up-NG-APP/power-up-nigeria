import { BAND_TARIFFS, type Band, getDisco } from "./discos";

/**
 * Mock aggregator gateway. Swap the body of these two functions for live
 * BuyPower / VTpass / Baxi endpoints — nothing else in the app changes.
 */

const FIRST = ["Adebayo", "Chinedu", "Ngozi", "Musa", "Tunde", "Amaka", "Ibrahim", "Folake", "Emeka", "Halima"];
const LAST = ["Okonkwo", "Adeyemi", "Balogun", "Eze", "Yusuf", "Obi", "Lawal", "Nwachukwu", "Ojo", "Bello"];
const STREET = ["Allen Avenue", "Awolowo Road", "Aba Road", "Ring Road", "Gwarinpa Estate", "Ogui Road", "Bodija", "Sabon Gari"];

function hash(seed: string) {
  let h = 7;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 100000;
  return h;
}

const wait = (ms = 1500) => new Promise((r) => setTimeout(r, ms));

export interface VerifyResult {
  customerName: string;
  address: string;
  band: Band;
  rate: number;
  meterNumber: string;
  disco: string;
  accountType: "prepaid" | "postpaid";
  outstanding?: number;
  arrears?: number;
  minimumPayment?: number;
  debtRecovery?: number;
}

export async function verifyMeter(
  disco: string,
  meterNumber: string,
  accountType: "prepaid" | "postpaid",
): Promise<VerifyResult> {
  await wait();
  const digits = meterNumber.replace(/\D/g, "");
  if (digits.length !== 11 && digits.length !== 13) {
    throw new Error("Meter number must be 11 or 13 digits.");
  }
  if (!getDisco(disco)) throw new Error("Select a distribution company.");
  const h = hash(disco + digits);
  const bands: Band[] = ["A", "A", "B", "C", "D", "E"];
  const band = bands[h % bands.length] ?? "C";
  const result: VerifyResult = {
    customerName: `${FIRST[h % FIRST.length]} ${LAST[(h >> 3) % LAST.length]}`.toUpperCase(),
    address: `${(h % 240) + 1} ${STREET[(h >> 5) % STREET.length]}`,
    band,
    rate: BAND_TARIFFS[band].rate,
    meterNumber: digits,
    disco,
    accountType,
  };
  if (accountType === "postpaid") {
    result.outstanding = ((h % 45) + 5) * 1000;
    result.arrears = (h % 12) * 1500;
    result.minimumPayment = Math.round((result.outstanding * 0.3) / 100) * 100;
  } else {
    result.debtRecovery = h % 4 === 0 ? ((h % 8) + 2) * 250 : 0;
  }
  return result;
}

/** Generates a 20-digit STS token with a Luhn-valid final digit. */
export function generateToken(): string {
  const digits: number[] = [];
  for (let i = 0; i < 19; i++) digits.push(Math.floor(Math.random() * 10));
  let sum = 0;
  [...digits].reverse().forEach((d, i) => {
    if (i % 2 === 0) {
      const x = d * 2;
      sum += x > 9 ? x - 9 : x;
    } else sum += d;
  });
  digits.push((10 - (sum % 10)) % 10);
  return digits.join("");
}

export function formatToken(token: string) {
  return (token.match(/\d{4}/g) ?? []).join(" - ");
}

export function formatMeter(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 13);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export async function processPayment(): Promise<{ reference: string }> {
  await wait(1500);
  return { reference: "VLT" + Date.now().toString(36).toUpperCase() };
}
