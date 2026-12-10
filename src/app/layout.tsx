import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { TabBar } from "@/components/shell/TabBar";
import { InstallBanner } from "@/components/shell/InstallBanner";
import { SWRegister } from "@/components/shell/SWRegister";
import { CartSheet } from "@/components/cart/CartSheet";
import { ThemeBoot } from "@/components/shell/ThemeBoot";
import { SplashVeil } from "@/components/shell/SplashVeil";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vhiksluxe.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vhiks Luxe — Leave a lasting impression.",
    template: "%s · Vhiks Luxe",
  },
  description:
    "Leave a lasting impression. Luxury perfumes, discovery sets and gift sets from Vhiks Luxe — original, sealed and delivered across Nigeria.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Vhiks Luxe",
  },
  openGraph: {
    type: "website",
    siteName: "Vhiks Luxe",
    title: "Vhiks Luxe — Leave a lasting impression.",
    description:
      "Leave a lasting impression. Explore signature scents, oud, florals and discovery sets — delivered across Nigeria.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Vhiks Luxe — Leave a lasting impression.",
    description: "Luxury fragrance, delivered across Nigeria.",
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0F0D0C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Vhiks Luxe",
  description: "Leave a lasting impression. Luxury perfumes and discovery sets.",
  url: siteUrl,
  telephone: "+2348012345678",
  priceRange: "₦₦",
  address: {
    "@type": "PostalAddress",
    streetAddress: "14 Admiralty Way, Lekki Phase 1",
    addressLocality: "Lagos",
    addressCountry: "NG",
  },
  openingHours: "Mo-Sa 10:00-19:00",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: ThemeBootScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a
          href="#app"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-noir focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ivory dark:focus:bg-gold dark:focus:text-noir"
        >
          Skip to content
        </a>
        <ThemeBoot />
        <main id="app" className="relative pb-24">
          {children}
        </main>
        <TabBar />
        <CartSheet />
        <InstallBanner />
        <SWRegister />
        <SplashVeil />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </body>
    </html>
  );
}

const ThemeBootScript = `
try {
  var t = localStorage.getItem("vhiks-theme");
  if (t && JSON.parse(t).state.theme === "night") document.documentElement.classList.add("dark");
} catch (e) {}
`;
