/**
 * Footer.tsx — Sashifit dark luxury footer
 *
 * Performance notes:
 *  - Server component: no "use client", no router hook, no hydration cost.
 *    (The old <button onClick={router.push}> is now a plain <Link>.)
 *  - No remote icon images (flaticon) — socials are text links, so zero
 *    third-party requests and no next/image remotePatterns needed.
 *  - Blur blobs and grid-pattern overlay removed (extra paint layers).
 *  - All hrefs are unchanged from the previous version.
 */

import Link from "next/link";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Catalog", href: "#suggested-products" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact", href: "/contact" },
];

// NOTE: only "Featured Pieces" kept its original href. The category links
// reuse the query params assumed in the navbar — adjust to your real routes.
const catalogItems = [
  { label: "Featured Pieces", href: "#suggested-products" },
  { label: "Watches", href: "/products?category=watches" },
  { label: "Bags", href: "/products?category=bags" },
  { label: "Apparel", href: "/products?category=apparel" },
];

const complianceItems = [
  { label: "Privacy Policy", href: "/legal/privacy-policy" },
  { label: "Terms & Conditions", href: "/legal/terms-of-service" },
  { label: "Shipping Policy", href: "/legal/shipping-policy" },
  { label: "Refund Policy", href: "/legal/refund-policy" },
];

const contactItems = [
  { label: "support@sashifit.com", href: "mailto:support@sashifit.com" },
  { label: "Concierge Chat (Mon–Fri, 9–5 EST)", href: "/contact" },
];

// Hrefs unchanged. They still point at the old Haelo profiles — swap in
// Sashifit accounts when they exist.
const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/haelopeptides?igsh=MWpnazdtOThpcnk2aw==" },
  { label: "TikTok", href: "https://www.tiktok.com/@haelopeptides?_r=1&_t=ZT-96FmAxrRBcL" },
  { label: "X", href: "https://x.com/HaeloPeptides" },
  { label: "Reddit", href: "https://www.reddit.com/u/HaeloPeptides/s/3ZMdd6S5gf" },
];

const trustBadges = ["In-House Authenticated", "Full Provenance", "Secure Checkout"];

const linkClass =
  "text-sm text-[#FAF9F6]/60 hover:text-[#DFBE7A] transition-colors focus-visible:outline-none focus-visible:text-[#DFBE7A]";

const headingClass =
  "mb-5 text-xs font-medium uppercase tracking-[0.2em] text-[#C8A45D]";

export default function Footer() {
  return (
    <footer className="relative w-full border-t border-[#2B2823] bg-[#09090B] text-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">
        {/* ── Invitation banner ── */}
        <div className="mb-16 flex flex-col items-start justify-between gap-8 border-b border-[#2B2823] pb-16 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-serif text-2xl font-normal leading-tight tracking-tight text-[#FAF9F6] md:text-3xl">
              Authenticated luxury, delivered with provenance
            </h2>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#FAF9F6]/60">
              Watches, designer bags and runway pieces sourced from respected
              houses. Every item is inspected in-house for authenticity,
              condition and originality, so your next acquisition starts on
              solid ground.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/contact"
              className="rounded-none border border-[#2B2823] px-7 py-3.5 text-center text-xs font-medium uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] sm:rounded-sm"
            >
              Speak to a Concierge
            </Link>
            <Link
              href="/products"
              className="rounded-none bg-[#C8A45D] px-7 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors duration-300 hover:bg-[#DFBE7A] sm:rounded-sm"
            >
              Browse the Collection
            </Link>
          </div>
        </div>

        {/* ── Main grid ── */}
        <div className="mb-14 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              href="/"
              aria-label="Sashifit home"
              className="font-serif text-2xl uppercase leading-none tracking-[0.18em] text-[#FAF9F6]"
            >
              Sashi<span className="text-[#C8A45D]">fit</span>
            </Link>

            <p className="mb-6 mt-5 max-w-xs text-sm font-light leading-relaxed text-[#FAF9F6]/60">
              Authenticated watches, designer bags and runway apparel. Rigorous
              inspection, transparent provenance and insured worldwide
              delivery.
            </p>

            <ul className="mb-8 flex flex-wrap gap-2">
              {trustBadges.map((badge) => (
                <li
                  key={badge}
                  className="rounded-sm border border-[#C8A45D]/30 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#DFBE7A]"
                >
                  {badge}
                </li>
              ))}
            </ul>

            <h3 className={headingClass}>Follow Sashifit</h3>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {socialLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs uppercase tracking-[0.16em] text-[#FAF9F6]/60 transition-colors hover:text-[#DFBE7A]"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigate */}
          <nav aria-label="Footer navigation" className="lg:col-span-2">
            <h3 className={headingClass}>Navigate</h3>
            <ul className="space-y-3">
              {navItems.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Catalog */}
          <nav aria-label="Catalog" className="lg:col-span-3">
            <h3 className={headingClass}>Collections</h3>
            <ul className="space-y-3">
              {catalogItems.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Concierge + Legal */}
          <div className="space-y-10 sm:col-span-2 lg:col-span-3">
            <div>
              <h3 className={headingClass}>Concierge</h3>
              <ul className="space-y-3">
                {contactItems.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={headingClass}>Legal</h3>
              <ul className="space-y-3">
                {complianceItems.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ── Authenticity notice (replaces the old research disclaimer) ── */}
        <div className="mb-10 border border-[#2B2823] bg-[#141417] px-5 py-4 sm:rounded-sm">
          <p className="text-xs font-light leading-relaxed text-[#FAF9F6]/60">
            <span className="font-medium text-[#C8A45D]">Authenticity Guarantee.</span>{" "}
            Every item is authenticated in-house before dispatch and ships with
            provenance documentation. Sashifit is an independent luxury
            reseller and is not affiliated with, or endorsed by, the brands and
            houses whose pieces we sell. All brand names and trademarks belong
            to their respective owners.
          </p>
        </div>

        {/* ── Bottom bar ── */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#2B2823] pt-6 md:flex-row">
          <p className="text-xs text-[#FAF9F6]/40">
            &copy; {new Date().getFullYear()} Sashifit. All rights reserved.
          </p>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1">
            {complianceItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="text-xs text-[#FAF9F6]/40 transition-colors hover:text-[#DFBE7A]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}