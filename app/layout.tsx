import type { Metadata } from "next";
import { Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

const font = Noto_Sans_Arabic({
  variable: "--font-sans-app",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "Crypto Markets Dashboard | لوحة الأسواق",
  description: "Bilingual (Arabic/English) crypto markets dashboard built with Next.js and PostgreSQL.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${font.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
