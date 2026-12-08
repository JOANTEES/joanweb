"use client";

import Image from "next/image";
import Link from "next/link";
import { formatCopyright } from "../lib/site-settings";
import { useSiteSettings } from "../lib/use-site-settings";

const linkClass =
  "text-neutral-500 hover:text-yellow-400 transition-colors text-sm";

// Footer content (company info, links, social, copyright) comes from the admin
// Site Editor; the Collections and Support columns are fixed.
export default function SiteFooter() {
  const { footerContent, footerLinks, socialLinks } = useSiteSettings();

  return (
    <footer className="bg-neutral-950 text-white py-14 border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 rounded-lg overflow-hidden">
                <Image
                  src="/logo.png"
                  alt={`${footerContent.companyName} Logo`}
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-[family-name:var(--font-display)] text-2xl">
                {footerContent.companyName}
              </span>
            </div>
            <p className="text-neutral-500 text-sm leading-relaxed">
              {footerContent.description}
            </p>
            {(footerContent.address ||
              footerContent.phone ||
              footerContent.email) && (
              <ul className="mt-4 space-y-1 text-sm text-neutral-500">
                {footerContent.address && <li>{footerContent.address}</li>}
                {footerContent.phone && (
                  <li>
                    <a
                      href={`tel:${footerContent.phone.replace(/\s+/g, "")}`}
                      className="hover:text-yellow-400 transition-colors"
                    >
                      {footerContent.phone}
                    </a>
                  </li>
                )}
                {footerContent.email && (
                  <li>
                    <a
                      href={`mailto:${footerContent.email}`}
                      className="hover:text-yellow-400 transition-colors"
                    >
                      {footerContent.email}
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide uppercase text-neutral-300 mb-4">
              Collections
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/sash" className={linkClass}>
                  Sash
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide uppercase text-neutral-300 mb-4">
              Support
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/contact" className={linkClass}>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {socialLinks.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold tracking-wide uppercase text-neutral-300 mb-4">
                Connect
              </h3>
              <div className="flex flex-wrap gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {social.platform}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-white/5 mt-10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm">
            {footerLinks.map((link) =>
              link.target === "_blank" ? (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-500 hover:text-yellow-400 transition-colors"
                >
                  {link.title}
                </a>
              ) : (
                <Link
                  key={link.id}
                  href={link.url}
                  className="text-neutral-500 hover:text-yellow-400 transition-colors"
                >
                  {link.title}
                </Link>
              )
            )}
          </div>
          <p className="text-neutral-600 text-sm">
            {formatCopyright(footerContent.copyright)}
          </p>
        </div>
      </div>
    </footer>
  );
}
