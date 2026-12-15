import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "ManonShop", template: "%s | ManonShop" },
  description: "ManonShop, gadgets et électronique au Mali. Paiement à la livraison.",
  openGraph: { siteName: "ManonShop", locale: "fr_ML", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body className="font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  );
}