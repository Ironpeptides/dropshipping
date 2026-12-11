// app/about/page.tsx
export const dynamic = 'force-dynamic';
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Gem,
  BadgeCheck,
  Award,
  Truck,
  HeartHandshake,
  Scale,
  Globe,
  Sparkles,
  Eye,
} from "lucide-react";

export const metadata = {
  title: "About Us | Sashifit — Authenticated Luxury, Without Compromise",
  description:
    "Sashifit curates authenticated luxury watches, designer bags and couture. Every piece inspected in-house, delivered with full provenance and insured worldwide shipping.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAF9F6] pt-24 pb-16 relative overflow-hidden">
      {/* Ambient décor */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/8 blur-[120px]"
      />

      <div className="relative z-10">
        {/* Hero Section with Image */}
        <div className="relative h-[420px] w-full mb-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/80 to-transparent z-10" />
          <Image
            src="/images/lab-hero.jpg"
            alt="Curated luxury timepieces and leather goods"
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
          />
          <div className="relative z-20 container max-w-7xl mx-auto px-4 h-full flex flex-col justify-center">
            <div className="max-w-2xl">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-4">
                The House of Sashifit
              </p>
              <h1 className="font-serif text-5xl md:text-6xl font-medium tracking-tight mb-4">
                About Sashifit
              </h1>
              <div
                aria-hidden="true"
                className="h-px w-16 mb-5"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(200,164,93,0.8), transparent)",
                }}
              />
              <p className="text-lg text-[#FAF9F6]/60 leading-relaxed">
                Authenticated luxury watches, designer bags and couture —
                curated with discretion, delivered with provenance.
              </p>
            </div>
          </div>
        </div>

        <div className="container max-w-7xl mx-auto px-4">
          {/* Mission — Authentication First */}
          <div className="grid md:grid-cols-2 gap-12 mb-20 items-center">
            <div className="order-2 md:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-4">
                Our Promise
              </p>
              <h2 className="font-serif text-3xl text-[#FAF9F6] mb-6">
                Authenticity Is Not a Claim. It Is Our Standard.
              </h2>
              <p className="text-[#FAF9F6]/55 leading-relaxed mb-4">
                The luxury resale market is flooded with reproductions. Sashifit
                exists for one reason: so that every timepiece, handbag and
                garment we sell is unconditionally genuine. Each piece is
                inspected in-house by specialists before it ever reaches our
                shelves.
              </p>
              <p className="text-[#FAF9F6]/55 leading-relaxed mb-6">
                <span className="text-[#DFBE7A]">
                  If we would not wear it ourselves, we do not sell it.
                </span>{" "}
                That principle governs our sourcing, our pricing and our
                relationship with every client.
              </p>
              <div className="flex gap-8 mt-8">
                <div className="text-center">
                  <div className="font-serif text-2xl text-[#DFBE7A]">100%</div>
                  <div className="text-[10px] uppercase tracking-[0.15em] text-[#FAF9F6]/35 mt-1">
                    Authenticated
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-serif text-2xl text-[#DFBE7A]">2–3</div>
                  <div className="text-[10px] uppercase tracking-[0.15em] text-[#FAF9F6]/35 mt-1">
                    Day US Dispatch
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-serif text-2xl text-[#DFBE7A]">$200+</div>
                  <div className="text-[10px] uppercase tracking-[0.15em] text-[#FAF9F6]/35 mt-1">
                    Complimentary Shipping
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 md:order-2 relative h-[400px] overflow-hidden border border-[#C8A45D]/15">
              <Image
                src="/images/slide-2.jpg"
                alt="Authenticated luxury pieces"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/60 via-transparent to-transparent" />
            </div>
          </div>

          {/* In-House Authentication */}
          <div className="grid md:grid-cols-2 gap-12 mb-20">
            <div className="relative h-[380px] overflow-hidden border border-[#C8A45D]/15">
              <Image
                src="/images/slide-3.jpg"
                alt="In-house authentication inspection"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-4">
                The Sashifit Standard
              </p>
              <h2 className="font-serif text-2xl text-[#FAF9F6] mb-4">
                Inspected In-House. Every Piece. Every Time.
              </h2>
              <p className="text-[#FAF9F6]/55 leading-relaxed mb-4">
                Our specialists examine movement and reference numbers on
                timepieces, stitching and hardware on leather goods, and
                construction and labeling on garments — against manufacturer
                specifications and our own archive of reference pieces.
              </p>
              <ul className="space-y-2.5 text-[#FAF9F6]/55 text-sm">
                <li className="flex items-center gap-2.5">
                  <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0" />
                  Multi-point physical inspection by category specialists
                </li>
                <li className="flex items-center gap-2.5">
                  <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0" />
                  Serial, reference and date-code verification
                </li>
                <li className="flex items-center gap-2.5">
                  <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0" />
                  Ships with documentation of authenticity
                </li>
              </ul>
            </div>
          </div>

          {/* Our Story */}
          <div className="border-t border-[#C8A45D]/15 pt-16 mb-16">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-3">
                Our Story
              </p>
              <h2 className="font-serif text-3xl text-[#FAF9F6] mb-4">
                Founded by Collectors, for Collectors
              </h2>
              <div
                aria-hidden="true"
                className="h-px w-16 mx-auto mb-5"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, rgba(200,164,93,0.8), transparent)",
                }}
              />
              <p className="text-[#FAF9F6]/50">
                We began as collectors frustrated by opaque pricing and
                uncertain authenticity. So we built the boutique we always
                wished existed.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50">
                <div className="font-serif text-3xl mb-4 text-[#DFBE7A]">2018</div>
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">Founded</h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  Established by watch and fashion collectors with a single
                  rule: nothing unauthenticated, ever.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50">
                <div className="font-serif text-3xl mb-4 text-[#DFBE7A]">10,000+</div>
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">Pieces Delivered</h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  Timepieces, handbags and couture placed with collectors
                  across the United States and beyond.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50">
                <div className="font-serif text-3xl mb-4 text-[#DFBE7A]">0</div>
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">Replicas Sold</h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  A record we protect with every inspection, every order, and
                  every piece that passes through our hands.
                </p>
              </div>
            </div>
          </div>

          {/* Core Values */}
          <div className="border-t border-[#C8A45D]/15 pt-16 mb-16">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-3">
                Our Principles
              </p>
              <h2 className="font-serif text-3xl text-[#FAF9F6] mb-4">
                What Guides Every Decision
              </h2>
              <div
                aria-hidden="true"
                className="h-px w-16 mx-auto mb-5"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, rgba(200,164,93,0.8), transparent)",
                }}
              />
              <p className="text-[#FAF9F6]/50">
                From sourcing to delivery, these are the values we refuse to
                compromise on.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors">
                <ShieldCheck className="h-6 w-6 text-[#DFBE7A] mb-4" />
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  Authentication First
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  No piece is listed until it has passed our in-house
                  inspection. No exceptions.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors">
                <Gem className="h-6 w-6 text-[#DFBE7A] mb-4" />
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  Curated, Not Endless
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  We stock pieces we believe in — investment-grade
                  timepieces, rare leather goods and runway pieces.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors">
                <HeartHandshake className="h-6 w-6 text-[#DFBE7A] mb-4" />
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  Discreet Service
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  Plain packaging, confidential records, and a concierge team
                  that treats every order with privacy.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors">
                <Globe className="h-6 w-6 text-[#DFBE7A] mb-4" />
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  Insured Worldwide
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  Fully insured shipping with tracking on every order,
                  signature required on all high-value pieces.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors">
                <Eye className="h-6 w-6 text-[#DFBE7A] mb-4" />
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  Radical Transparency
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  Honest condition reports, clear photographs and fair pricing
                  — what you see is exactly what arrives.
                </p>
              </div>
              <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors">
                <Sparkles className="h-6 w-6 text-[#DFBE7A] mb-4" />
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  Care After Sale
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm">
                  Guidance on care, storage and servicing — long after your
                  piece has arrived.
                </p>
              </div>
            </div>
          </div>

          {/* Banner */}
          <div className="relative h-[300px] overflow-hidden mb-16 border border-[#C8A45D]/15">
            <Image
              src="/images/slide-3.jpg"
              alt="The Sashifit atelier"
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[#09090B]/60 flex items-center justify-center">
              <div className="text-center px-4">
                <p className="font-serif text-[#FAF9F6] text-xl mb-2">
                  Dedicated to the pieces worth keeping.
                </p>
                <p className="text-[#FAF9F6]/50 text-sm">
                  Every order leaves our hands inspected, documented and insured.
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="border border-[#C8A45D]/15 p-8 md:p-12 text-center bg-[#131316]/50">
            <h2 className="font-serif text-2xl text-[#FAF9F6] mb-3">
              Discover the Collection
            </h2>
            <p className="text-[#FAF9F6]/45 mb-6 max-w-2xl mx-auto text-sm">
              Join collectors who choose Sashifit for authenticated luxury and
              service that respects both the piece and the client.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="inline-flex items-center justify-center px-8 py-3 bg-[#C8A45D] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#DFBE7A] transition-colors"
              >
                Browse the Collection
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-8 py-3 border border-[#C8A45D]/40 text-[#FAF9F6]/80 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C8A45D]/10 hover:border-[#C8A45D]/60 transition-colors"
              >
                Contact Concierge
              </Link>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-[#C8A45D]/15 mt-16 pt-8 text-center text-xs text-[#FAF9F6]/30">
            <p>
              Sashifit — Authenticated luxury watches, designer bags and
              couture. Inspected in-house. Shipped insured.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}