import type { Metadata } from "next";
import { Manrope, DM_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "ALLCHOVINE | Industry Talent Networks — India's Alcobev Ecosystem",
    template: "%s | ALLCHOVINE",
  },
  description:
    "An exclusive professional talent network bringing together Alcoholic Beverages professionals, employers, and recruitment partners across India.",
  keywords: [
    "Alcobev recruitment India",
    "Alcoholic beverages talent network",
    "Spirits and wine careers India",
    "Craft beer hiring India",
    "ALLCHOVINE",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${dmSans.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-white text-[#222B2D] antialiased selection:bg-[#245B66]/15 selection:text-[#245B66]">
        {children}
      </body>
    </html>
  );
}
