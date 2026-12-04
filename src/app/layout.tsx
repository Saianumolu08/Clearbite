import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { UserProvider } from "@/components/UserProvider";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "ClearBite - Food & Drink Safety Scanner",
  description:
    "Scan food and drink products to get ingredient safety ratings, additive insights, and nutrition highlights. Track your scan history across visits.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "ClearBite",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-emerald-50/40 text-slate-900 antialiased">
        <UserProvider>
          <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col pb-20 sm:pb-0 sm:pt-16">
            <Nav />
            <main className="flex-1 px-4 py-4 sm:px-6 sm:py-6">{children}</main>
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
