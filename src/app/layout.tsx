import type { Metadata } from "next";
import { Figtree, Newsreader } from "next/font/google";
import ChatWidget from "@/components/ChatWidget";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { siteUrl } from "@/lib/api-url";
import { getShell } from "@/lib/shell";
import { Providers } from "@/store/Providers";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-newsreader" });

export async function generateMetadata(): Promise<Metadata> {
  const { shopName } = (await getShell()).shop;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${shopName} | Islamic Books & Essentials`, template: `%s | ${shopName}` },
    description: "Islamic books, prayer caps, miswak, attar and more for everyday use.",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { shop, categories, pages } = await getShell();
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${figtree.variable} ${newsreader.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-white">
          Skip to content
        </a>
        <Providers shop={shop} siteUrl={siteUrl()}>
          <Navbar shop={shop} categories={categories} />
          <main id="main" className="flex-1">{children}</main>
          <Footer shop={shop} categories={categories} pages={pages} />
          <ChatWidget shop={shop} />
        </Providers>
      </body>
    </html>
  );
}
