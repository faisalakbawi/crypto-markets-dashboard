import { ensureSchema, pool } from "./db";

export type Asset = {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  rank: number;
  price: number;
  market_cap: number;
  volume_24h: number;
  change_24h: number;
  sparkline: number[] | null;
  updated_at: string;
};

const SOURCE =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=24h";

type CgCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  market_cap_rank: number;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null;
  sparkline_in_7d?: { price: number[] };
};

/** Pull the top 20 coins from CoinGecko's free public API and store them. */
export async function refreshFromSource(): Promise<number> {
  const res = await fetch(SOURCE, { cache: "no-store" });
  if (!res.ok) throw new Error(`CoinGecko responded ${res.status}`);
  const coins = (await res.json()) as CgCoin[];
  await ensureSchema();
  const db = pool();
  for (const c of coins) {
    // Thin the 168 hourly points to 42 to keep rows small.
    const spark = (c.sparkline_in_7d?.price ?? []).filter((_, i) => i % 4 === 0);
    await db.query(
      `INSERT INTO assets (id, symbol, name, image, rank, price, market_cap, volume_24h, change_24h, sparkline, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, now())
       ON CONFLICT (id) DO UPDATE SET symbol=EXCLUDED.symbol, name=EXCLUDED.name, image=EXCLUDED.image,
         rank=EXCLUDED.rank, price=EXCLUDED.price, market_cap=EXCLUDED.market_cap,
         volume_24h=EXCLUDED.volume_24h, change_24h=EXCLUDED.change_24h,
         sparkline=EXCLUDED.sparkline, updated_at=now()`,
      [c.id, c.symbol, c.name, c.image, c.market_cap_rank, c.current_price, c.market_cap,
       c.total_volume, c.price_change_percentage_24h ?? 0, JSON.stringify(spark)],
    );
    await db.query("INSERT INTO snapshots (asset_id, price) VALUES ($1,$2)", [c.id, c.current_price]);
  }
  return coins.length;
}

export async function getAssets(): Promise<Asset[]> {
  await ensureSchema();
  const { rows } = await pool().query(
    `SELECT id, symbol, name, image, rank, price, market_cap, volume_24h, change_24h, sparkline,
            updated_at::text AS updated_at FROM assets ORDER BY rank ASC`,
  );
  return rows as Asset[];
}

/** Refresh when data is older than maxAgeMinutes. Falls back to stored data if the API fails. */
export async function getFreshAssets(maxAgeMinutes = 10): Promise<{ assets: Asset[]; stale: boolean }> {
  let assets = await getAssets();
  const newest = assets.reduce((m, a) => Math.max(m, new Date(a.updated_at).getTime()), 0);
  if (assets.length === 0 || Date.now() - newest > maxAgeMinutes * 60_000) {
    try {
      await refreshFromSource();
      assets = await getAssets();
      return { assets, stale: false };
    } catch {
      return { assets, stale: true };
    }
  }
  return { assets, stale: false };
}

export async function getSummary() {
  await ensureSchema();
  const { rows } = await pool().query(
    `SELECT (SELECT count(*) FROM snapshots)::int AS snapshots, (SELECT count(*) FROM assets)::int AS assets`,
  );
  return rows[0] as { snapshots: number; assets: number };
}
