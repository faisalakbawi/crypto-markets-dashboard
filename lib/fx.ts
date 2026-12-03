import { ensureSchema, pool } from "./db";

export const CURRENCIES = ["USD", "IQD", "SAR", "AED", "KWD", "QAR", "EGP", "EUR"] as const;
export type Cur = (typeof CURRENCIES)[number];

/** Free, keyless rates from open.er-api.com. Market reference rates, not exchange-shop street rates. */
export async function getRates(): Promise<{ rates: Record<string, number>; updated: string | null }> {
  await ensureSchema();
  const db = pool();
  await db.query(`CREATE TABLE IF NOT EXISTS fx_rates (code text PRIMARY KEY, per_usd double precision NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`);
  const { rows } = await db.query("SELECT code, per_usd, updated_at::text AS u FROM fx_rates");
  const age = rows.length ? Date.now() - Math.max(...rows.map((r) => new Date(r.u).getTime())) : Infinity;
  if (age > 6 * 3600_000) {
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
      const j = await res.json();
      if (j.result === "success") {
        for (const c of CURRENCIES) {
          if (j.rates[c]) {
            await db.query(
              `INSERT INTO fx_rates (code, per_usd, updated_at) VALUES ($1,$2,now())
               ON CONFLICT (code) DO UPDATE SET per_usd=EXCLUDED.per_usd, updated_at=now()`,
              [c, j.rates[c]],
            );
          }
        }
        return getRates();
      }
    } catch { /* fall through to stored rates */ }
  }
  const rates: Record<string, number> = { USD: 1 };
  for (const r of rows) rates[r.code] = r.per_usd;
  return { rates, updated: rows[0]?.u ?? null };
}
