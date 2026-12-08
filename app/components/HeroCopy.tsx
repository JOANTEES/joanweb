"use client";

import { Fragment } from "react";
import { parseHeadline } from "../lib/site-settings";
import { useSiteSettings } from "../lib/use-site-settings";

// Homepage hero text from the admin Site Editor. Use inside the hero's existing
// <h1> and <p> so their styling and animation stay as they are.

export function HeroHeadline() {
  const { siteContent } = useSiteSettings();
  const lines = parseHeadline(siteContent.headline);
  return (
    <>
      {lines.map((parts, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 && <br />}
          {parts.map((part, i) =>
            part.highlight ? (
              <span
                key={i}
                className="italic text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-600"
              >
                {part.text}
              </span>
            ) : (
              <Fragment key={i}>{part.text}</Fragment>
            )
          )}
        </Fragment>
      ))}
    </>
  );
}

export function HeroSubheadline() {
  const { siteContent } = useSiteSettings();
  return <>{siteContent.subheadline}</>;
}
