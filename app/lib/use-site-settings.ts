"use client";

import { createContext, useContext } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  type PublicSiteSettings,
} from "./site-settings";

// The root layout fetches the settings on the server and provides them here,
// so client components get the saved content in the first render: no extra
// browser request and no flash of the default text.
const SiteSettingsContext =
  createContext<PublicSiteSettings>(DEFAULT_SITE_SETTINGS);

export const SiteSettingsProvider = SiteSettingsContext.Provider;

export function useSiteSettings(): PublicSiteSettings {
  return useContext(SiteSettingsContext);
}
