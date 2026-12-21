"use client";

import Image, { type ImageProps } from "next/image";
import { useSiteSettings } from "../lib/use-site-settings";

/** The logo set in the admin Site Editor (Photos tab), or the built-in one. */
export default function SiteLogo(props: Omit<ImageProps, "src">) {
  const { images } = useSiteSettings();
  return <Image src={images.logo} {...props} alt={props.alt} />;
}
