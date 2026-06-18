import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZOOU - A IA que te Zoou",
  description:
    "Descubra o que a IA realmente pensa sobre você em 10 segundos. Zoação personalizada, humor impiedoso, compartilhável.",
  openGraph: {
    title: "ZOOU - A IA que te Zoou",
    description:
      "Gere uma zoação personalizada sobre você, seu perfil ou sua vida.",
    images: ["/og-image.png"],
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZOOU - A IA que te Zoou",
    description:
      "Descubra o que a IA realmente pensa sobre você",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a]">{children}</body>
    </html>
  );
}
