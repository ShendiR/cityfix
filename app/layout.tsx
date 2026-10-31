import type { Metadata } from "next";
import "./globals.css";
import Nav from "./Nav";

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
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
