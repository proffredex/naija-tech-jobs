import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", weight: ["500", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Naija Tech Jobs — vetted local & remote roles for Nigerian tech talent",
    template: "%s · Naija Tech Jobs",
  },
  description:
    "A vetted job board for Nigerian tech talent. Nigeria-based roles and remote jobs at international companies — every listing checked by hand, no scams.",
  openGraph: {
    title: "Naija Tech Jobs",
    description: "Vetted local & remote tech jobs for Nigerian talent.",
    url: SITE,
    siteName: "Naija Tech Jobs",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-sand-50 font-sans text-ink-900 antialiased">
        <Nav />
        <main>{children}</main>
        <footer className="mt-24 border-t border-sand-200 py-10">
          <div className="mx-auto max-w-5xl px-5 text-sm text-ink-700/70">
            <p className="font-display font-bold text-pine-700">Naija Tech Jobs</p>
            <p className="mt-1">Vetted local &amp; remote roles for Nigerian tech talent. Every listing checked by hand.</p>
            <div className="mt-3 flex gap-4">
              <a href="/how-we-vet" className="text-pine-700 hover:underline">How we vet</a>
              <a href="/post" className="text-pine-700 hover:underline">Post a job</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
