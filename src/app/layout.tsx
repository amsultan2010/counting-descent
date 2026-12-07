import type { Metadata } from "next";
import localFont from "next/font/local";
import "glisse/styles.css";
import "./globals.css";

const playfair = localFont({
  src: [
    {
      path: "./fonts/PlayfairDisplay-VariableFont_wght.ttf",
      weight: "400 900",
      style: "normal",
    },
    {
      path: "./fonts/PlayfairDisplay-Italic-VariableFont_wght.ttf",
      weight: "400 900",
      style: "italic",
    },
  ],
  variable: "--font-playfair",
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
    <html lang="en" data-theme="dark" className={playfair.variable}>
      <body className="bg-[#050505] font-serif text-[#FAF6EE] antialiased selection:bg-[#E86A17]/40 selection:text-[#FFFFFF]">
        {children}
      </body>
    </html>
  );
}
