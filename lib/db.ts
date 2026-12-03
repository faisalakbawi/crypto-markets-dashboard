import { Pool } from "pg";

const globalForPg = globalThis as unknown as { pool?: Pool; ready?: Promise<void> };

export function pool(): Pool {
  if (!globalForPg.pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    globalForPg.pool = new Pool({
      connectionString: url,
      ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false },
      max: 3,
    });
  }
  return globalForPg.pool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS assets (
  id text PRIMARY KEY,
  symbol text NOT NULL,
  name text NOT NULL,
  image text,
  rank int,
  price double precision,
  market_cap double precision,
  volume_24h double precision,
  change_24h double precision,
  sparkline jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS snapshots (
  id bigserial PRIMARY KEY,
  asset_id text NOT NULL REFERENCES assets(id),
  price double precision NOT NULL,
  taken_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS snapshots_asset_time ON snapshots (asset_id, taken_at DESC);
`;

export function ensureSchema(): Promise<void> {
  if (!globalForPg.ready) globalForPg.ready = pool().query(SCHEMA).then(() => undefined);
  return globalForPg.ready;
}
