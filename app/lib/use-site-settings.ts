"use client";

import { createContext, createElement, useContext, type ReactNode } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  type PublicSiteSettings,
} from "./site-settings";

// The root layout fetches the settings on the server and provides them here,
// so client components get the saved content in the first render: no extra
// browser request and no flash of the default text.
const SiteSettingsContext =
  createContext<PublicSiteSettings>(DEFAULT_SITE_SETTINGS);

// Must be a real component: the root layout is a Server Component, and it can
// only render client *components* — exporting `Context.Provider` directly
// crashes every page with "Element type is invalid ... resolves to: Context".
export function SiteSettingsProvider({
  value,
  children,
}: {
  value: PublicSiteSettings;
  children: ReactNode;
}) {
  return createElement(SiteSettingsContext.Provider, { value }, children);
}

export function useSiteSettings(): PublicSiteSettings {
  return useContext(SiteSettingsContext);
}
