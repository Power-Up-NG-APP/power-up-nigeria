export type Band = "A" | "B" | "C" | "D" | "E";

export interface Disco {
  code: string;
  name: string;
  short: string;
  coverage: string;
  meterDigits: number[];
  hue: string;
}

export const DISCOS: Disco[] = [
  { code: "IKEDC", name: "Ikeja Electric", short: "IE", coverage: "Lagos Mainland", meterDigits: [11, 13], hue: "#F59E0B" },
  { code: "EKEDC", name: "Eko Electricity", short: "EK", coverage: "Lagos Island, Lekki, Epe", meterDigits: [11, 13], hue: "#38BDF8" },
  { code: "AEDC", name: "Abuja Electricity", short: "AB", coverage: "FCT, Niger, Kogi, Nasarawa", meterDigits: [11, 13], hue: "#A3E635" },
  { code: "IBEDC", name: "Ibadan Electricity", short: "IB", coverage: "Oyo, Ogun, Osun, Kwara", meterDigits: [11, 13], hue: "#FB7185" },
  { code: "EEDC", name: "Enugu Electricity", short: "EN", coverage: "Enugu, Imo, Ebonyi, Anambra", meterDigits: [11, 13], hue: "#34D399" },
  { code: "PHED", name: "Port Harcourt Electricity", short: "PH", coverage: "Rivers, Bayelsa, Cross River, Akwa Ibom", meterDigits: [11, 13], hue: "#C084FC" },
  { code: "KEDCO", name: "Kano Electricity", short: "KN", coverage: "Kano, Katsina, Jigawa", meterDigits: [11, 13], hue: "#FBBF24" },
  { code: "KAEDCO", name: "Kaduna Electricity", short: "KD", coverage: "Kaduna, Kebbi, Sokoto, Zamfara", meterDigits: [11, 13], hue: "#60A5FA" },
  { code: "JEDC", name: "Jos Electricity", short: "JS", coverage: "Plateau, Bauchi, Benue, Gombe", meterDigits: [11, 13], hue: "#F472B6" },
  { code: "BEDC", name: "Benin Electricity", short: "BN", coverage: "Edo, Delta, Ondo, Ekiti", meterDigits: [11, 13], hue: "#2DD4BF" },
  { code: "YEDC", name: "Yola Electricity", short: "YL", coverage: "Adamawa, Borno, Taraba, Yobe", meterDigits: [11, 13], hue: "#FCD34D" },
  { code: "ABAPOWER", name: "Aba Power (Geometric)", short: "AP", coverage: "Abia — Aba ring-fenced 9 LGAs", meterDigits: [11, 13], hue: "#F87171" },
];

export const BAND_TARIFFS: Record<Band, { rate: number; supply: string; label: string }> = {
  A: { rate: 209.5, supply: "20+ hrs daily", label: "Band A" },
  B: { rate: 63.0, supply: "16-20 hrs daily", label: "Band B" },
  C: { rate: 50.0, supply: "12-16 hrs daily", label: "Band C" },
  D: { rate: 43.0, supply: "8-12 hrs daily", label: "Band D" },
  E: { rate: 40.0, supply: "4-8 hrs daily", label: "Band E" },
};

export const VAT_RATE = 0.075;
export const SERVICE_FEE = 100;

export function getDisco(code: string) {
  return DISCOS.find((d) => d.code === code);
}

export function naira(value: number) {
  return "₦" + value.toLocaleString("en-NG", { maximumFractionDigits: 2 });
}

export interface Breakdown {
  gross: number;
  vat: number;
  serviceFee: number;
  net: number;
  units: number;
  rate: number;
}

export function computeBreakdown(gross: number, band: Band): Breakdown {
  const vat = +(gross * VAT_RATE).toFixed(2);
  const net = Math.max(gross - vat - SERVICE_FEE, 0);
  const rate = BAND_TARIFFS[band].rate;
  return { gross, vat, serviceFee: SERVICE_FEE, net: +net.toFixed(2), units: +(net / rate).toFixed(2), rate };
}
