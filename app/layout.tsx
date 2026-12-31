import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "./studio.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const image = `${protocol}://${host}/og.png`;
  const title = "積算ノート | 見積・請求デモ";
  const description = "場所ごとの材料・工事をまとめ、見積から請求書まで作成できるデモシステム";
  return {
    title, description,
    openGraph: { title, description, images: [{ url: image, width: 1536, height: 1024, alt: "積算ノート" }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
