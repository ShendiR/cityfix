import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CityFix",
  description: "Platformë për raportimin dhe menaxhimin e problemeve urbane",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
