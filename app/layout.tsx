import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FBA 재고 보충 계산기",
    template: "%s | FBA 재고 보충 계산기",
  },
  description:
    "현재 재고, 판매량, FBA 입고기간과 MOQ를 입력하면 발주 시작 시점과 적정 발주량을 계산하는 무료 재고관리 계산기입니다.",
  keywords: [
    "FBA 재고 계산기",
    "아마존 재고 관리",
    "재주문점 계산기",
    "안전재고 계산기",
    "적정 재고 계산",
    "발주량 계산기",
    "Amazon FBA inventory calculator",
  ],
  authors: [
    {
      name: "FBA Inventory Calculator",
    },
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
