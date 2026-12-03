import type { Asset } from "./markets";

export type Mood = { score: number; key: "xfear" | "fear" | "neutral" | "greed" | "xgreed"; breadth: number; median: number };

/**
 * Our own simple index (0-100), computed only from the stored top-20 data.
 * score = 50 + 2.5 * median 24h change (%) + 30 * (share of assets up - 0.5), clamped.
 * Stablecoins (|24h| < 0.5%) are excluded so they do not dilute the signal.
 * It is NOT the Crypto Fear & Greed Index.
 */
export function computeMood(assets: Asset[]): Mood {
  const moving = assets.filter((a) => Math.abs(a.change_24h) >= 0.5);
  const base = moving.length ? moving : assets;
  const ch = base.map((a) => a.change_24h).sort((x, y) => x - y);
  const median = ch.length ? (ch[Math.floor((ch.length - 1) / 2)] + ch[Math.ceil((ch.length - 1) / 2)]) / 2 : 0;
  const breadth = base.length ? base.filter((a) => a.change_24h > 0).length / base.length : 0.5;
  const score = Math.round(Math.min(100, Math.max(0, 50 + 2.5 * median + 30 * (breadth - 0.5))));
  const key = score < 20 ? "xfear" : score < 40 ? "fear" : score < 60 ? "neutral" : score < 80 ? "greed" : "xgreed";
  return { score, key, breadth, median };
}
