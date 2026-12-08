import type { Metadata, Viewport } from "next";
import { Public_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const publicSans = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"], weight: ["400", "600", "700"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source-serif", subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: { default: "FairChance: Employment rights information for New Yorkers with criminal records", template: "%s | FairChance" },
  description:
    "Plain-language information about employment rights for people with criminal records in New York, with links to the official law. Not legal advice. Not a government website.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#162e51",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${publicSans.variable} ${sourceSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:text-primary focus:underline">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
