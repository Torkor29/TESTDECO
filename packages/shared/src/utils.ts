import crypto from "node:crypto";

export const normalizeDomain = (input: string) => {
  try {
    const url = new URL(input.startsWith("http") ? input : `https://${input}`);
    return url.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return input.replace(/^www\./, "").toLowerCase();
  }
};

export const safeUrl = (value: string) => {
  try {
    return new URL(value).toString();
  } catch {
    return undefined;
  }
};

export const computeUniqueKey = (domain: string, title: string, firstImage?: string) =>
  crypto.createHash("sha256").update(`${normalizeDomain(domain)}|${title.trim().toLowerCase()}|${firstImage ?? ""}`).digest("hex");

export const parsePrice = (raw?: string | null): { price?: number; currency?: string } => {
  if (!raw) return {};
  const currency = raw.includes("€") ? "EUR" : raw.includes("$") ? "USD" : raw.includes("£") ? "GBP" : undefined;
  const cleaned = raw.replace(/[^\d.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const price = Number.parseFloat(cleaned);
  return Number.isFinite(price) ? { price, currency } : { currency };
};

export const parseDimensions = (raw?: string | null) => {
  if (!raw) return undefined;
  const unit = /mm|cm|m/i.exec(raw)?.[0]?.toLowerCase() ?? "cm";
  const nums = raw.match(/\d+(?:[.,]\d+)?/g)?.map((n) => Number.parseFloat(n.replace(",", "."))) ?? [];
  return { w: nums[0], h: nums[1], d: nums[2], unit, raw };
};
