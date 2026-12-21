"use client";

import { useMemo } from "react";
import { useSiteSettings } from "./use-site-settings";
import { GRADUATE_IMAGES, GROUP_IMAGES } from "./graduate-images";
import type { SitePhoto } from "./site-settings";

export type Photo = SitePhoto & {
  width: number;
  height: number;
  /** Tiny inline preview; only the built-in photos have one. */
  blurDataURL?: string;
};

const BUILT_IN = new Map<string, { width: number; height: number; blurDataURL: string }>(
  [...GRADUATE_IMAGES, ...GROUP_IMAGES].map((g) => [g.src, g])
);

// Size used when a photo's size is unknown (it only affects layout before load).
const FALLBACK = { width: 800, height: 1000 };

function withDetails(p: SitePhoto): Photo {
  const b = BUILT_IN.get(p.src);
  return {
    ...p,
    width: p.width ?? b?.width ?? FALLBACK.width,
    height: p.height ?? b?.height ?? FALLBACK.height,
    blurDataURL: b?.blurDataURL,
  };
}

/** Logo and photos from the admin Site Editor (built-in ones until changed there). */
export function useSitePhotos() {
  const { images } = useSiteSettings();
  return useMemo(
    () => ({
      logo: images.logo,
      sash: images.sashPhotos.map(withDetails),
      graduates: images.graduatePhotos.map(withDetails),
      groups: images.groupPhotos.map(withDetails),
    }),
    [images]
  );
}

/** next/image blur props: blur only when there is a preview to show. */
export const blurProps = (p: { blurDataURL?: string }) =>
  p.blurDataURL
    ? { placeholder: "blur" as const, blurDataURL: p.blurDataURL }
    : { placeholder: "empty" as const };
