import type { Metadata } from "next";
import { Cormorant_Garamond, Instrument_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  title: 'Counting Descent | "a lineage" and "Passed Down"',
  description:
    'Interactive 3D comparative literary showcase examining Clint Smith\'s "a lineage" (p. 24) and "Passed Down" (p. 36) from Counting Descent.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${instrumentSans.variable}`}>
      <body className="bg-[#050505] text-[#F4EFE6] antialiased selection:bg-[#E86A17]/35 selection:text-[#FFFFFF]">
        {children}
      </body>
    </html>
  );
}
