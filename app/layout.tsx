import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Geist,
  Geist_Mono,
  Great_Vibes,
} from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import MaintenanceMode from "./components/MaintenanceMode";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { fetchSiteSettings } from "./lib/site-settings";
import { SiteSettingsProvider } from "./lib/use-site-settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const script = Great_Vibes({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

// Title, description, keywords and share image come from the admin Site Editor
// (SEO tab), falling back to the built-in text when nothing is saved.
export async function generateMetadata(): Promise<Metadata> {
  const { siteContent } = await fetchSiteSettings();
  const title = siteContent.metaTitle;
  const description = siteContent.metaDescription;
  const image = siteContent.ogImage || "https://joantee.com/logo.png";
  const keywords = siteContent.keywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    title,
    description,
    keywords: keywords.length ? keywords : undefined,
    icons: {
      icon: "/favicon.ico",
      apple: "/favicon.ico",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://joantee.com",
      title,
      description,
      siteName: "Sashup with JoanTee",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "Sashup with JoanTee Logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    metadataBase: new URL("https://joantee.com"),
    alternates: {
      canonical: "/",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Custom pages' HTML stays on the server; client components get the rest.
  const { siteContent, footerContent, footerLinks, socialLinks } =
    await fetchSiteSettings();

  // Check if maintenance mode is enabled
  const isMaintenanceMode = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Sashup with JoanTee",
    description:
      "Premium custom sash with fast delivery. Design yours with Sashup with JoanTee.",
    url: "https://joantee.com",
    logo: "https://joantee.com/logo.png",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+233-XX-XXX-XXXX",
      contactType: "customer service",
      email: "joanteebusiness@gmail.com",
      availableLanguage: ["English"],
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "GH",
    },
    sameAs: [
      "https://www.instagram.com/sashup_with_joantee/",
      "https://vm.tiktok.com/ZMAhGntUb/0",
      "https://snapchat.com/t/B1sJXJdX",
    ],
  };

  return (
    <html lang="en">
      <head>
        <Script
          id="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${script.variable} antialiased bg-black text-white`}
      >
        {isMaintenanceMode ? (
          <MaintenanceMode />
        ) : (
          <SiteSettingsProvider
            value={{ siteContent, footerContent, footerLinks, socialLinks }}
          >
            <AuthProvider>
              <CartProvider>
                <div className="min-h-screen flex flex-col">{children}</div>
              </CartProvider>
            </AuthProvider>
          </SiteSettingsProvider>
        )}
        <Analytics />
      </body>
    </html>
  );
}
