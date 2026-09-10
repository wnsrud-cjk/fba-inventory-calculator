import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    "https://fba-inventory-calculator.vercel.app"
  ),

  title: {
    default: "FBA 재고 계산기",
    template: "%s | FBA 재고 계산기",
  },

  description:
    "현재 재고, 판매량, FBA 입고기간과 MOQ를 입력하면 발주 시작 시점과 적정 발주량을 계산하는 무료 FBA 재고 계산기입니다.",

  applicationName: "FBA Inventory Calculation",

  keywords: [
    "FBA 재고 계산기",
    "아마존 재고 관리",
    "Amazon FBA 재고",
    "재주문점 계산기",
    "안전재고 계산기",
    "적정 재고 계산",
    "발주량 계산기",
    "FBA 발주량 계산",
    "Amazon FBA inventory calculator",
  ],

  authors: [
    {
      name: "FBA Inventory Calculation",
    },
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "FBA 재고 계산기",
    description:
      "현재 재고, 판매량, FBA 입고기간과 MOQ를 입력해 발주 시작 시점과 적정 발주량을 계산하세요.",
    url: "/",
    siteName: "FBA Inventory Calculation",
    locale: "ko_KR",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "FBA 재고 계산기",
    description:
      "판매량과 공급 조건을 기반으로 적정 FBA 발주 시점과 발주량을 계산합니다.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "FBA Inventory Calculation",
  alternateName: "FBA 재고 계산기",
  url: "https://fba-inventory-calculator.vercel.app/",
  description:
    "현재 재고, 판매량, FBA 입고기간과 MOQ를 기반으로 발주 시점과 적정 발주량을 계산하는 FBA 재고 계산기",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteStructuredData),
          }}
        />

        {children}
      </body>
    </html>
  );
}