// Site content managed from the admin dashboard's Site Editor.
// Backend contract: GET {API}/site-settings → { success, settings, updatedAt }.
// Same shape as admindashbaord/lib/types/site-settings.ts: change both together.
//
// Until the backend endpoint exists (or if it's down), everything falls back to
// DEFAULT_SITE_SETTINGS, which is the content the site shows today.

import { cache } from "react";

export interface FooterLink {
  id: string;
  title: string;
  url: string;
  target: "_blank" | "_self";
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
}

export interface PageContent {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  isPublished: boolean;
}

export interface SiteSettings {
  siteContent: {
    headline: string;
    subheadline: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    ogImage: string;
  };
  footerContent: {
    companyName: string;
    description: string;
    address: string;
    phone: string;
    email: string;
    copyright: string;
  };
  footerLinks: FooterLink[];
  socialLinks: SocialLink[];
  pages: PageContent[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteContent: {
    headline: "Wear your *heritage.*\nOwn your moment.",
    subheadline:
      "Custom graduation sashes and stoles in the colours of home — your name, your school, your story, embroidered for the day you've earned.",
    metaTitle: "Sashup with JoanTee — Premium Custom Sash",
    metaDescription:
      "Sashup with JoanTee — design your perfect custom sash in minutes. Choose your background, personalize your design, and get premium delivery.",
    keywords: "",
    ogImage: "https://joantee.com/logo.png",
  },
  footerContent: {
    companyName: "Sashup with JoanTee",
    description: "Premium custom Sash with fast delivery.",
    address: "",
    phone: "",
    email: "",
    copyright: "© {year} Sashup with JoanTee. All rights reserved.",
  },
  footerLinks: [
    { id: "privacy", title: "Privacy Policy", url: "/privacy-policy", target: "_self" },
    { id: "terms", title: "Terms of Service", url: "/terms-of-service", target: "_self" },
  ],
  socialLinks: [
    {
      id: "instagram",
      platform: "Instagram",
      url: "https://www.instagram.com/sashup_with_joantee/",
      icon: "instagram",
    },
    { id: "tiktok", platform: "TikTok", url: "https://vm.tiktok.com/ZMAhGntUb/0", icon: "tiktok" },
    { id: "snapchat", platform: "Snapchat", url: "https://snapchat.com/t/B1sJXJdX", icon: "snapchat" },
    {
      id: "whatsapp",
      platform: "WhatsApp",
      url: "https://chat.whatsapp.com/FC3C47wb7wk6Op4XeNkECc?mode=wwc",
      icon: "whatsapp",
    },
  ],
  pages: [],
};

export function withDefaults(
  saved: Partial<SiteSettings> | null | undefined
): SiteSettings {
  const d = DEFAULT_SITE_SETTINGS;
  if (!saved || typeof saved !== "object") return d;
  return {
    siteContent: { ...d.siteContent, ...saved.siteContent },
    footerContent: { ...d.footerContent, ...saved.footerContent },
    footerLinks: Array.isArray(saved.footerLinks) ? saved.footerLinks : d.footerLinks,
    socialLinks: Array.isArray(saved.socialLinks) ? saved.socialLinks : d.socialLinks,
    pages: Array.isArray(saved.pages) ? saved.pages : d.pages,
  };
}

// What the browser needs: everything except the custom pages' HTML.
export type PublicSiteSettings = Omit<SiteSettings, "pages">;

// Server-side read, used by the root layout, metadata and custom pages. The
// fetch is cached for 5 minutes (saved changes reach the site within that
// time) and cache() parses it once per request however many callers ask.
const SERVER_API_URL =
  process.env.API_PROXY_TARGET || "https://web.joantee.com/api";

export const fetchSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const res = await fetch(`${SERVER_API_URL}/site-settings`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return DEFAULT_SITE_SETTINGS;
    const body = await res.json();
    return withDefaults(body?.settings);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
});

export function formatCopyright(text: string): string {
  return text.replace("{year}", String(new Date().getFullYear()));
}

// Splits a headline into lines and marks *highlighted* words.
export function parseHeadline(
  text: string
): { text: string; highlight: boolean }[][] {
  return text.split("\n").map((line) =>
    line
      .split(/(\*[^*]+\*)/g)
      .filter(Boolean)
      .map((part) =>
        part.length > 2 && part.startsWith("*") && part.endsWith("*")
          ? { text: part.slice(1, -1), highlight: true }
          : { text: part, highlight: false }
      )
  );
}
