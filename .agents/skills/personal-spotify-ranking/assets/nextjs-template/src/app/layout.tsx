import "./globals.css";

export const metadata = {
  title: "Music Stats Tracker",
  description: "Your personal music stats powered by Last.fm API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
