import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    default: "Startklar – dein erstes Web-App-Projekt mit Claude",
    template: "%s · Startklar",
  },
  description:
    "Schritt für Schritt vom leeren Mac zur eigenen Web-App mit Claude Code, GitHub, Vercel und Supabase. Für Einsteiger ohne Vorkenntnisse.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={cn("h-full antialiased font-sans", geist.variable, geistMono.variable)}>
      <body className="flex min-h-full flex-col text-base leading-relaxed">
        <SiteHeader />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
