"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  withDefaults,
  type SiteSettings,
} from "./site-settings";

const BROWSER_API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

// One request per page load, shared by every component that asks.
let browserRequest: Promise<SiteSettings> | null = null;

function loadInBrowser(): Promise<SiteSettings> {
  if (!browserRequest) {
    browserRequest = fetch(`${BROWSER_API_URL}/site-settings`)
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => withDefaults(body?.settings))
      .catch(() => DEFAULT_SITE_SETTINGS);
  }
  return browserRequest;
}

// Starts with the defaults (so nothing flashes empty), then swaps in the
// saved content once it arrives.
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  useEffect(() => {
    let active = true;
    loadInBrowser().then((loaded) => {
      if (active) setSettings(loaded);
    });
    return () => {
      active = false;
    };
  }, []);
  return settings;
}
