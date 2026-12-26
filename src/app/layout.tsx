import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/layout/pwa-register";
import { I18nProvider } from "@/components/providers/i18n-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Doodhwala — Daily Milk & Udhaar Ledger",
  description:
    "Fast, offline-ready mobile ledger for Indian milkmen to track daily milk deliveries, customer balances, and WhatsApp bills.",
  applicationName: "Doodhwala",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Doodhwala",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#047857",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <I18nProvider>
          <PwaRegister />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
