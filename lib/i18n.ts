export type Lang = "en" | "ar";

export const T = {
  en: {
    title: "Crypto Markets Dashboard",
    subtitle: "Top 20 assets by market cap, stored in PostgreSQL",
    rank: "#", asset: "Asset", price: "Price", change: "24h", cap: "Market cap",
    volume: "Volume 24h", week: "7 days",
    gainer: "Top gainer", loser: "Top loser", totalCap: "Total market cap (top 20)",
    updated: "Last updated", stale: "Live source unreachable, showing the last stored data.",
    source: "Data: CoinGecko public API. Not financial advice.",
    moodTitle: "Market mood (our index)", moodNote: "Computed from the top-20 moves: median 24h change and share of assets up. Not the official Fear & Greed Index.",
    mood: { xfear: "Extreme fear", fear: "Fear", neutral: "Neutral", greed: "Greed", xgreed: "Extreme greed" },
    currency: "Currency", fxNote: "Rates: open.er-api.com market reference rates, not exchange-shop street rates. Updated",
    up: "assets up", switchTo: "العربية", otherLang: "Other languages (Google Translate):", snapshots: "price snapshots stored",
  },
  ar: {
    title: "لوحة أسواق العملات الرقمية",
    subtitle: "أعلى 20 أصلاً حسب القيمة السوقية، محفوظة في PostgreSQL",
    rank: "#", asset: "الأصل", price: "السعر", change: "24 ساعة", cap: "القيمة السوقية",
    volume: "حجم 24 ساعة", week: "7 أيام",
    gainer: "الأكثر ارتفاعاً", loser: "الأكثر انخفاضاً", totalCap: "إجمالي القيمة السوقية (أعلى 20)",
    updated: "آخر تحديث", stale: "تعذر الوصول إلى المصدر، يتم عرض آخر بيانات محفوظة.",
    source: "المصدر: واجهة CoinGecko العامة. ليست نصيحة مالية.",
    moodTitle: "مزاج السوق (مؤشرنا)", moodNote: "محسوب من حركة أعلى 20 أصلاً: وسيط التغير خلال 24 ساعة ونسبة الأصول الصاعدة. ليس مؤشر الخوف والطمع الرسمي.",
    mood: { xfear: "خوف شديد", fear: "خوف", neutral: "محايد", greed: "طمع", xgreed: "طمع شديد" },
    currency: "العملة", fxNote: "الأسعار: أسعار مرجعية من open.er-api.com وليست أسعار الصرافين في السوق. آخر تحديث",
    up: "أصول صاعدة", switchTo: "English", otherLang: "لغات أخرى (ترجمة Google):", snapshots: "لقطة سعرية محفوظة",
  },
} as const;
