import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Award Miles Finder",
  description:
    "Compare frequent-flyer mile prices across major US airlines and partner programs for any route.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
