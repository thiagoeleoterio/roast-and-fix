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
  title: "Roast & Fix — A IA Destroa Suas Fotos",
  description:
    "Envie sua foto e a IA faz um roast ácido de graça. Depois, descubra como melhorar. Humor garantido.",
  openGraph: {
    title: "Roast & Fix — A IA Destroa Suas Fotos",
    description:
      "Envie sua foto e a IA faz um roast ácido de graça. Depois, descubra como melhorar.",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Roast & Fix — A IA Destroa Suas Fotos",
    description:
      "Envie sua foto e a IA faz um roast ácido de graça. Depois, descubra como melhorar.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a]">{children}</body>
    </html>
  );
}
