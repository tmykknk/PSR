import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Spotify Ranking",
  description: "A client-only Last.fm music ranking dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
