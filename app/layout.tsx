import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"], // Enable soft and wonky axes for character
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Namma City | BBMP Work Tracker",
  description: "Track BBMP work orders and municipal spending across all 243 wards in Bangalore. Verified data from OpenCity and Google Street View.",
  keywords: "BBMP, Bangalore, municipal spending, work orders, transparency, civic tech, ward spending",
  authors: [{ name: "BBMP Work Tracker Team" }],
  openGraph: {
    title: "Namma City - Your Money, Your Voice",
    description: "Track BBMP work orders and municipal spending across all 243 wards in Bangalore.",
    type: "website",
    locale: "en_IN",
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
        className={`${fraunces.variable} ${hankenGrotesk.variable} ${jetbrainsMono.variable} antialiased font-sans bg-canvas text-ink selection:bg-accent selection:text-white`}
      >
        {children}
      </body>
    </html>
  );
}
