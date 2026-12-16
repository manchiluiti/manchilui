import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://manchilui.com"),
  title: { default: "Manchilui Training Institute", template: "%s · Manchilui Training Institute" },
  description: "Diploma in Clearing and Forwarding in Eastrise, Chipata, Zambia. One year of practical training in customs procedure, shipping documents and cargo handling. Apply online.",
  keywords: ["clearing and forwarding course", "clearing and forwarding diploma Zambia", "Chipata college", "customs training Zambia", "freight forwarding course", "Eastern Province college", "Manchilui"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://manchilui.com",
    siteName: "Manchilui Training Institute",
    title: "Manchilui Training Institute · Clearing & Forwarding, Chipata",
    description: "One-year Diploma in Clearing and Forwarding in Eastrise, Chipata. Practical training in customs, shipping and cargo handling.",
    locale: "en_ZM",
  },
  twitter: { card: "summary_large_image" },
  applicationName: "Manchilui",
  appleWebApp: { capable: true, title: "Manchilui", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0B1F4D", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
