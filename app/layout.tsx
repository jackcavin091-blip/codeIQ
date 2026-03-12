import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "CaseIQ — AI-Powered Legal Document Analysis",
  description:
    "Turn hundreds of pages into a clean visual case timeline in seconds. AI-powered document analysis for lawyers, investigators, and law firms.",
  keywords: "legal AI, document analysis, case timeline, law firm software",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-white`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
