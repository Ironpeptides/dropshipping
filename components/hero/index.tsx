/**
 * Hero.tsx — Sashifit full-bleed cinematic hero (server component, zero client JS)
 *
 * LCP strategy:
 *  - <Image priority fetchPriority="high"> is the LCP element. Next.js emits a
 *    <link rel="preload" as="image"> for it, so it paints before video metadata.
 *  - <video> sits on top of the poster with the same poster file and
 *    preload="metadata" so it never competes with the LCP image for bandwidth.
 *  - motion-reduce:hidden removes the video entirely for users who prefer
 *    reduced motion; they see the static poster instead.
 *  - All motion is CSS-only (no client JS) and fully disabled under
 *    prefers-reduced-motion.
 *
 * Visual strategy:
 *  - The video is kept intentionally BRIGHT (light scrims, edge-only vignette,
 *    a small contrast/saturation lift) so it reads as cinematic footage rather
 *    than a murky backdrop. Legibility is handled by layered text-shadows
 *    instead of heavy full-frame gradients.
 *  - A fine film-grain layer masks video compression artifacts and adds an
 *    editorial, print-like texture.
 */

import Link from "next/link";
import Image from "next/image";
import HeroVideo from "../HeroVideo";

/** Swap this for a dark horology / fashion macro video later — no JSX changes needed. */

/** Poster doubles as the LCP image. Keep it a dark, high-res (≥1920px wide) webp. */
const HERO_POSTER = "/images/hero-poster.jpg";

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
      {/* ── CSS-only motion (no client JS). Disabled under reduced motion. ── */}
      <style>{`
        @keyframes heroRise {
          from { opacity: 0; transform: translate3d(0, 16px, 0); }
          to   { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .hero-rise {
          animation: heroRise 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes heroScrollLine {
          0%   { transform: translateY(-110%); opacity: 0; }
          25%  { opacity: 1; }
          75%  { opacity: 1; }
          100% { transform: translateY(330%); opacity: 0; }
        }
        .hero-scroll-line {
          animation: heroScrollLine 2.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        .hero-grain {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 180px 180px;
          opacity: 0.06;
          mix-blend-mode: overlay;
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-rise,
          .hero-scroll-line { animation: none !important; }
          .hero-rise { opacity: 1 !important; transform: none !important; }
        }
      `}</style>

      {/* ── Background media (LCP) ── */}
      <Image
        src={HERO_POSTER}
        alt="Sashifit luxury watch and designer collection showcase"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        quality={85}
        className="object-cover"
      />

      <HeroVideo
  src="/videos/hero-video.mp4"
  fallbackSrc="https://p80b48km45.ufs.sh/f/UijpyGZ3s2DqAD7xyGn6vOp9D1K2uzEePg7f4XGiMIFbkh35"
  poster={HERO_POSTER}
/>

      {/* ── Cinematic texture: film grain + edge-only vignette ── */}
      <div
        aria-hidden="true"
        className="hero-grain pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_45%,transparent_38%,rgba(9,9,11,0.45)_72%,rgba(9,9,11,0.9)_100%)]"
      />

      {/* ── Light scrims: top for nav, bottom for headline + trust strip ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#09090B]/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-transparent"
      />

      {/* ── Vertical editorial labels (XL+) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden items-center pl-7 xl:flex"
      >
        <span className="rotate-180 text-[10px] font-medium uppercase tracking-[0.42em] text-[#FAF9F6]/35 [writing-mode:vertical-rl]">
          Est. 2014 &mdash; Gen&egrave;ve
        </span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden items-center pr-7 xl:flex"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.42em] text-[#FAF9F6]/35 [writing-mode:vertical-rl]">
          Maison de Haute Horlogerie
        </span>
      </div>

      {/* ── Centered editorial content ── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 pt-32 sm:pb-24 sm:pt-36">
        <div className="mx-auto w-full max-w-4xl text-center">
          {/* Eyebrow with fading gold hairlines */}
          <p className="hero-rise flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.32em] text-[#C8A45D] sm:gap-4 sm:text-[11px]">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-r from-transparent to-[#C8A45D]/70 sm:w-16"
            />
            Geneva Standards &bull; Curated Archive
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-l from-transparent to-[#C8A45D]/70 sm:w-16"
            />
          </p>

          <h1
            id="hero-heading"
            className="hero-rise mt-8 font-serif text-[2.6rem] font-normal leading-[1.06] tracking-[-0.015em] text-[#FAF9F6] [animation-delay:120ms] [text-shadow:0_1px_2px_rgba(9,9,11,0.45),0_10px_48px_rgba(9,9,11,0.65)] sm:text-6xl lg:text-7xl"
          >
            The world’s finest pieces.
            <br />
            Curated{" "}
            <span className="italic text-[#DFBE7A]">Luxury.</span>
            <span className="sr-only">
              {" "}
              &mdash; Authenticated Luxury Watches, Designer Bags &amp; Couture
            </span>
          </h1>

          <p className="hero-rise mx-auto mt-7 max-w-xl font-sans text-[15px] font-light leading-relaxed text-[#E4E4E7]/90 [animation-delay:240ms] [text-shadow:0_1px_2px_rgba(9,9,11,0.5),0_6px_32px_rgba(9,9,11,0.6)] sm:mt-8 sm:text-lg">
            Investment-grade timepieces, rare leather goods, and runway
            pieces&mdash;inspected by master specialists and delivered with
            certified provenance.
          </p>

          <div className="hero-rise mt-10 flex flex-col items-center justify-center gap-3 [animation-delay:360ms] sm:mt-12 sm:flex-row sm:gap-4">
            <Link
              href="/products"
              className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-none bg-[#C8A45D] px-9 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#09090B] transition-colors duration-300 hover:bg-[#DFBE7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBE7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:w-auto sm:rounded-sm"
            >
              <span className="relative z-10">Explore the Collection</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full motion-reduce:hidden"
              />
            </Link>

            <Link
              href="/about"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-none border border-[#FAF9F6]/25 bg-[#09090B]/25 px-9 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FAF9F6] backdrop-blur-sm transition-colors duration-300 hover:border-[#C8A45D]/80 hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:w-auto sm:rounded-sm"
            >
              Our Provenance
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Scroll cue (desktop) ── */}
      <div
        aria-hidden="true"
        className="relative z-10 mb-7 hidden justify-center sm:flex"
      >
        <div className="relative h-14 w-px overflow-hidden bg-[#FAF9F6]/10">
          <span className="hero-scroll-line absolute left-0 top-0 h-5 w-px bg-[#C8A45D]" />
        </div>
      </div>

      {/* ── Trust strip ── */}
      <div className="relative z-10 bg-[#09090B]/40">
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#C8A45D]/30 to-transparent"
        />
        <ul className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#FAF9F6]/10 px-6 text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
          {trustPillars.map((pillar) => (
            <li
              key={pillar}
              className="flex items-center justify-center gap-2.5 px-4 py-3.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#FAF9F6]/65 sm:py-5 sm:text-[11px]"
            >
              <span
                aria-hidden="true"
                className="h-1 w-1 shrink-0 rotate-45 bg-[#C8A45D]"
              />
              {pillar}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;