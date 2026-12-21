// Site content managed from the admin dashboard's Site Editor.
// Backend contract: GET {API}/site-settings → { success, settings, updatedAt }.
// Same shape as admindashbaord/lib/types/site-settings.ts: change both together.
//
// Until the backend endpoint exists (or if it's down), everything falls back to
// DEFAULT_SITE_SETTINGS, which is the content the site shows today.

import { cache } from "react";
import { GRADUATE_IMAGES, GROUP_IMAGES } from "./graduate-images";
import { SASH_IMAGES } from "./sash-images";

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

// A website photo uploaded in the Site Editor's Photos tab. src is a full
// link for uploads, or a path such as /sash-1.webp for built-in photos.
export interface SitePhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
}

export interface SiteImages {
  logo: string;
  sashPhotos: SitePhoto[];
  graduatePhotos: SitePhoto[];
  // [0] wide group photo, [1] arch group photo ("Better together").
  groupPhotos: SitePhoto[];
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
  images: SiteImages;
}

const builtIn = (
  list: readonly { src: string; alt: string; caption: string; width?: number; height?: number }[],
  idPrefix: string
): SitePhoto[] =>
  list.map((p, i) => ({
    id: `${idPrefix}-${i + 1}`,
    src: p.src,
    alt: p.alt,
    caption: p.caption,
    width: p.width,
    height: p.height,
  }));

const DEFAULT_IMAGES: SiteImages = {
  logo: "/logo.png",
  sashPhotos: builtIn(SASH_IMAGES, "sash"),
  graduatePhotos: builtIn(GRADUATE_IMAGES, "grad"),
  groupPhotos: builtIn(GROUP_IMAGES, "group"),
};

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
  images: DEFAULT_IMAGES,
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
    images: imagesWithDefaults(saved.images),
  };
}

// Keeps only photos with an image link; an empty list falls back to the
// built-in photos, since every section that shows photos needs some.
function imagesWithDefaults(saved: unknown): SiteImages {
  const d = DEFAULT_IMAGES;
  const s = (saved && typeof saved === "object" ? saved : {}) as Partial<SiteImages>;
  const list = (v: unknown, fallback: SitePhoto[]) => {
    const photos = Array.isArray(v)
      ? v.filter(
          (p): p is SitePhoto =>
            !!p && typeof p === "object" && typeof p.src === "string" && p.src !== ""
        )
      : [];
    return photos.length ? photos : fallback;
  };
  return {
    logo: typeof s.logo === "string" && s.logo ? s.logo : d.logo,
    sashPhotos: list(s.sashPhotos, d.sashPhotos),
    graduatePhotos: list(s.graduatePhotos, d.graduatePhotos),
    // The layout has exactly two places; fill a missing one from the defaults.
    groupPhotos: [0, 1].map((i) => list(s.groupPhotos, d.groupPhotos)[i] ?? d.groupPhotos[i]),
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
