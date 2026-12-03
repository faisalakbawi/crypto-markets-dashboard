# Crypto Markets Dashboard (Arabic / English)

A bilingual markets dashboard built with Next.js, TypeScript and PostgreSQL. It shows the top 20 crypto assets, stores them in Postgres, and adds a Gulf/Iraq-focused view: prices in IQD, SAR, AED, KWD, QAR, EGP, EUR and a daily "market mood" gauge.

Built with AI assistance (an AI assistant wrote and tested the code while the repo owner directed the work).

## Screenshots
![English view](docs/dashboard-en.png)
![Arabic view (RTL)](docs/dashboard-ar.png)
![Mobile view](docs/dashboard-mobile.png)

## Features
- Arabic (RTL) and English, native. Other languages through the free Google Translate website widget (no API key; it translates the page in the browser).
- Top 20 assets by market cap with 24h change, volume and 7-day sparklines (SVG, no chart library).
- Currency switch (USD, IQD, SAR, AED, KWD, QAR, EGP, EUR), `?cur=` in the URL.
- Market mood gauge, 0 to 100, computed from our own stored data: `50 + 2.5 * median 24h change + 30 * (share of assets up - 0.5)`, clamped, stablecoins excluded. It is **not** the Crypto Fear & Greed Index.
- PostgreSQL schema with `assets`, `snapshots` (price history on each refresh) and `fx_rates`. Data refreshes on page view when older than 10 minutes. If the API fails, the last stored data is shown with a notice.
- JSON endpoints: `/api/markets`, `/api/refresh`.

## Data sources (free, no keys)
- Prices: CoinGecko public API.
- Currency rates: open.er-api.com. These are market reference rates, **not exchange-shop street rates** (for example the Iraqi street rate for USD/IQD can differ).

## Run locally
```bash
npm install
npm run db            # starts a throwaway local PostgreSQL on port 54329 (separate terminal)
export DATABASE_URL=postgres://postgres:postgres@localhost:54329/markets
npm run dev           # http://localhost:3000
npm test              # unit tests for the mood index
```
For hosting, set `DATABASE_URL` to any PostgreSQL (for example a free Neon or Supabase database) and deploy on Vercel.

## Limits
- Not financial advice. CoinGecko's free tier is rate limited, so the app caches in Postgres.
- The Google Translate widget is third-party and its output is machine translation.
- Tests cover the mood index only; the pages were checked by hand in English, Arabic and a mobile viewport.

## License
MIT, see LICENSE.
