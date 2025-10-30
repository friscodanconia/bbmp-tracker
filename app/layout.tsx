import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BBMP Work Tracker - Bangalore Municipal Spending Transparency",
  description: "Track BBMP work orders and municipal spending across all 243 wards in Bangalore. See where your tax money goes with verified data from OpenCity, satellite imagery, and Google Street View.",
  keywords: "BBMP, Bangalore, municipal spending, work orders, transparency, civic tech, ward spending, tax money",
  authors: [{ name: "BBMP Work Tracker Team" }],
  openGraph: {
    title: "BBMP Work Tracker - Bangalore Municipal Spending Transparency",
    description: "Track BBMP work orders and municipal spending across all 243 wards in Bangalore.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "BBMP Work Tracker - Bangalore Municipal Spending Transparency",
    description: "Track BBMP work orders and municipal spending across all 243 wards in Bangalore.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
