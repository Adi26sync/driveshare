import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Self-hosted (next/font downloads + hosts locally) Inter as the cross-platform
// fallback so non-Apple devices still look right. §3.2.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DriveShare — peer-to-peer self-drive car sharing",
    template: "%s · DriveShare",
  },
  description:
    "A production-style peer-to-peer self-drive car marketplace. Portfolio demonstration with clearly simulated integrations.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-canvas text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
