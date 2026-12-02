/**
 * Hero.tsx — Sashifits full-bleed cinematic hero (server component, zero client JS)
 *
 * LCP strategy:
 *  - <Image priority fetchPriority="high"> is the LCP element. Next.js emits a
 *    <link rel="preload" as="image"> for it, so it paints before video metadata.
 *  - <video> sits on top of the poster with the same poster file and
 *    preload="metadata" so it never competes with the LCP image for bandwidth.
 *  - motion-reduce:hidden removes the video entirely for users who prefer
 *    reduced motion; they see the static poster instead.
 *  - No animations, no client hooks, no wrapper divs beyond what layout needs.
 */

import Link from "next/link";
import Image from "next/image";

/** Swap this for a dark horology / fashion macro video later — no JSX changes needed. */
const HERO_VIDEO_URL =
  "https://p80b48km45.ufs.sh/f/UijpyGZ3s2DqV1IJMPkJ18TO7t0kWzqXxRKUdNEQgchCo2yG";

/** Poster doubles as the LCP image. Keep it a dark, high-res (≥1920px wide) webp. */
const HERO_POSTER = "/images/hero-poster.webp";

const trustPillars = [
  "100% In-House Authenticated",
  "Full Provenance & Archive Certificate",
  "Insured Global Courier",
];

const Hero = () => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#09090B]"
    >
      {/* ── Background media (LCP) ── */}
      <Image
        src={HERO_POSTER}
        alt="Sashifits luxury watch and designer collection showcase"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="object-cover"
      />

      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster={HERO_POSTER}
        width={1920}
        height={1080}
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
      >
        <source src={HERO_VIDEO_URL} type="video/mp4" />
      </video>

      {/* ── Cinematic overlays: keep ivory + gold text legible on bright frames ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-[#09090B]/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,9,11,0.3)_55%,rgba(9,9,11,0.85)_100%)]"
      />

      {/* ── Centered editorial content ── */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-24 sm:py-28">
        <div className="mx-auto w-full max-w-4xl text-center">
          {/* Eyebrow with gold hairlines */}
          <p className="flex items-center justify-center gap-4 text-xs font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
            <span aria-hidden="true" className="h-px w-8 bg-[#C8A45D]/60 sm:w-14" />
            Geneva Standards &bull; Curated Archive
            <span aria-hidden="true" className="h-px w-8 bg-[#C8A45D]/60 sm:w-14" />
          </p>

          <h1
            id="hero-heading"
            className="mt-8 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#FAF9F6] sm:text-6xl lg:text-7xl"
          >
            Timeless Craft.
            <br />
            Authenticated{" "}
            <span className="italic text-[#DFBE7A]">Prestige.</span>
            <span className="sr-only">
              {" "}
              — Authenticated Luxury Watches, Designer Bags &amp; Couture
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl font-sans text-base font-light leading-relaxed text-[#E4E4E7]/85 sm:text-lg">
            Investment-grade timepieces, rare leather goods, and runway
            pieces&mdash;inspected by master specialists and delivered with
            certified provenance.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/products"
              className="w-full rounded-none bg-[#C8A45D] px-9 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-all duration-300 hover:bg-[#DFBE7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBE7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:w-auto sm:rounded-sm"
            >
              Explore the Collection
            </Link>
            <Link
              href="/about"
              className="w-full rounded-none border border-[#FAF9F6]/30 px-9 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6] backdrop-blur-sm transition-all duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:w-auto sm:rounded-sm"
            >
              Our Provenance
            </Link>
          </div>
        </div>
      </div>

      {/* ── Trust strip ── */}
      <div className="relative z-10 w-full border-t border-[#FAF9F6]/10">
        <ul className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#FAF9F6]/10 px-6 text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
          {trustPillars.map((pillar) => (
            <li
              key={pillar}
              className="px-4 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/70 sm:py-5 sm:text-[11px]"
            >
              {pillar}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;