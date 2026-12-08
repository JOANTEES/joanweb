// Custom pages created in the admin Site Editor (Pages tab), served at /p/<slug>.
// Only published pages are shown; anything else is a 404.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navigation from "../../components/Navigation";
import SiteFooter from "../../components/SiteFooter";
import { fetchSiteSettings } from "../../lib/site-settings";

type Props = { params: Promise<{ slug: string }> };

async function findPage(slug: string) {
  const { pages } = await fetchSiteSettings();
  return pages.find((page) => page.slug === slug && page.isPublished) ?? null;
}

// Page content is written by admins in the dashboard. This strips the common
// ways to run code (script/iframe tags, on* handlers, javascript: links) but
// is a denylist, not a full sanitizer: it can be bypassed. For stronger
// protection, sanitize with an allowlist library (e.g. sanitize-html) here or
// on the backend when the settings are saved.
function stripActiveContent(html: string): string {
  return html
    .replace(/<\s*(script|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|iframe|object|embed)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'\s>]*\2/gi, '$1="#"');
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await findPage(slug);
  if (!page) return {};
  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || undefined,
    alternates: { canonical: `/p/${page.slug}` },
  };
}

export default async function CustomPage({ params }: Props) {
  const { slug } = await params;
  const page = await findPage(slug);
  if (!page) notFound();

  return (
    <>
      <Navigation />
      <main className="flex-1 bg-black text-white">
        <article className="max-w-4xl mx-auto px-6 py-20">
          <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl text-yellow-400 mb-10">
            {page.title}
          </h1>
          <div
            className="space-y-4 text-neutral-300 leading-relaxed [&_a]:text-yellow-400 [&_a]:underline [&_h1]:hidden [&_h2]:text-2xl [&_h2]:text-white [&_h2]:font-semibold [&_h2]:mt-8 [&_h3]:text-xl [&_h3]:text-white [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
            dangerouslySetInnerHTML={{ __html: stripActiveContent(page.content) }}
          />
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
