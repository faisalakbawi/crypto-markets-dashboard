"use client";
import { useEffect } from "react";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: { translate: { TranslateElement: new (o: object, id: string) => unknown } };
  }
}

// Free Google Translate website widget (no API key). Arabic and English stay native
// via ?lang=; this adds every other language the widget supports.
const LANGS = "fr,es,de,it,pt,ru,tr,fa,ur,hi,id,zh-CN,ja,ko,nl,pl,sv";

export function Translate({ label }: { label: string }) {
  useEffect(() => {
    window.googleTranslateElementInit = () => {
      new window.google!.translate.TranslateElement(
        { pageLanguage: "en", includedLanguages: LANGS, layout: 0 },
        "google_translate_element",
      );
    };
    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
    return () => { s.remove(); };
  }, []);

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="opacity-70">{label}</span>
      <div id="google_translate_element" />
    </div>
  );
}
