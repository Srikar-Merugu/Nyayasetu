import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NyayaSetu — Your Entire Law Degree. One Intelligent Learning Platform.",
  description:
    "India's AI-powered law education & student development platform. Master your LL.B. degree, prepare for university exams, research case laws, and practise moot courts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[#FAF9F6] text-[#111827] antialiased">
        {children}
      </body>
    </html>
  );
}
