import { getFreshAssets, getSummary } from "@/lib/markets";
import { T, type Lang } from "@/lib/i18n";
import { Spark } from "./spark";
import { Translate } from "./translate";
import { CURRENCIES, getRates, type Cur } from "@/lib/fx";
import { computeMood } from "@/lib/mood";

export const dynamic = "force-dynamic";

const money = (n: number, lang: Lang, cur: Cur, rate: number) => {
  const v = n * rate;
  return new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    style: "currency", currency: cur, currencyDisplay: "code", maximumFractionDigits: v < 1 ? 4 : cur === "IQD" ? 0 : 2,
  }).format(v);
};
const compactMoney = (n: number, lang: Lang, cur: Cur, rate: number) =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    notation: "compact", maximumFractionDigits: 2, style: "currency", currency: cur, currencyDisplay: "code",
  }).format(n * rate);

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string; cur?: string }> }) {
  const { lang: q, cur: c } = await searchParams;
  const cur: Cur = (CURRENCIES as readonly string[]).includes(c ?? "") ? (c as Cur) : "USD";
  const lang: Lang = q === "ar" ? "ar" : "en";
  const t = T[lang];
  const { assets, stale } = await getFreshAssets();
  const summary = await getSummary();
  const fx = await getRates();
  const rate = fx.rates[cur] ?? 1;
  const mood = computeMood(assets);
  const usd = (n: number, l: Lang) => money(n, l, cur, rate);
  const compact = (n: number, l: Lang) => compactMoney(n, l, cur, rate);
  const qs = (o: { lang?: string; cur?: string }) => `/?lang=${o.lang ?? lang}&cur=${o.cur ?? cur}`;
  const sorted = [...assets].sort((a, b) => b.change_24h - a.change_24h);
  const gainer = sorted[0];
  const loser = sorted[sorted.length - 1];
  const total = assets.reduce((s, a) => s + a.market_cap, 0);
  const updated = assets[0]?.updated_at ? new Date(assets[0].updated_at).toUTCString() : "-";
  const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
  const color = (n: number) => (n >= 0 ? "text-green-600" : "text-red-600");

  return (
    <main dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className="mx-auto w-full max-w-6xl p-4 sm:p-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{t.title}</h1>
          <p className="text-sm opacity-70">{t.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
        <Translate label={t.otherLang} />
        <a href={qs({ lang: lang === "ar" ? "en" : "ar" })} className="rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10">
          {t.switchTo}
        </a>
        </div>
      </header>

      {stale && <p className="mb-4 rounded-md bg-yellow-100 p-3 text-sm text-yellow-900">{t.stale}</p>}

      <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm" aria-label={t.currency}>
        <span className="opacity-70">{t.currency}:</span>
        {CURRENCIES.map((k) => (
          <a key={k} href={qs({ cur: k })} className={`rounded-md border px-2.5 py-1 ${k === cur ? "bg-foreground text-background" : "hover:bg-black/5 dark:hover:bg-white/10"}`}>{k}</a>
        ))}
      </nav>

      <section className="mb-6 rounded-lg border p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">{t.moodTitle}</h2>
          <span className="text-lg font-bold" dir="ltr">{mood.score}/100 · {t.mood[mood.key]}</span>
        </div>
        <div className="relative mt-3 h-3 rounded-full" dir="ltr" style={{ background: "linear-gradient(90deg,#dc2626,#f59e0b,#16a34a)" }}>
          <div className="absolute top-1/2 h-5 w-1.5 -translate-y-1/2 rounded bg-foreground ring-2 ring-background" style={{ left: `${mood.score}%` }} />
        </div>
        <p className="mt-2 text-xs opacity-70">
          {Math.round(mood.breadth * 100)}% {t.up} · {t.moodNote}
        </p>
      </section>

      {gainer && loser && (
        <section className="mb-6 grid gap-3 sm:grid-cols-3">
          <Card label={t.totalCap} value={compact(total, lang)} />
          <Card label={t.gainer} value={`${gainer.name} ${pct(gainer.change_24h)}`} cls="text-green-600" />
          <Card label={t.loser} value={`${loser.name} ${pct(loser.change_24h)}`} cls="text-red-600" />
        </section>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-black/5 text-start dark:bg-white/10">
            <tr>
              {[t.rank, t.asset, `${t.price} (${cur})`, t.change, t.cap, t.volume, t.week].map((h) => (
                <th key={h} className="px-3 py-2 text-start font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id} className="border-t">
                <td className="px-3 py-2">{a.rank}</td>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {a.image && <img src={a.image} alt="" width={20} height={20} />}
                    <span className="font-medium">{a.name}</span>
                    <span className="uppercase opacity-60">{a.symbol}</span>
                  </span>
                </td>
                <td className="px-3 py-2 tabular-nums" dir="ltr">{usd(a.price, lang)}</td>
                <td className={`px-3 py-2 tabular-nums ${color(a.change_24h)}`} dir="ltr">{pct(a.change_24h)}</td>
                <td className="px-3 py-2 tabular-nums" dir="ltr">{compact(a.market_cap, lang)}</td>
                <td className="px-3 py-2 tabular-nums" dir="ltr">{compact(a.volume_24h, lang)}</td>
                <td className="px-3 py-2" dir="ltr"><Spark data={a.sparkline} up={a.change_24h >= 0} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="mt-4 space-y-1 text-xs opacity-70">
        <p>{t.updated}: {updated} · {summary.snapshots} {t.snapshots}</p>
        <p>{t.fxNote} {fx.updated ? new Date(fx.updated).toUTCString() : "-"}.</p>
        <p>{t.source}</p>
      </footer>
    </main>
  );
}

function Card({ label, value, cls = "" }: { label: string; value: string; cls?: string }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-xs opacity-70">{label}</div>
      <div className={`mt-1 text-lg font-semibold ${cls}`}>{value}</div>
    </div>
  );
}
