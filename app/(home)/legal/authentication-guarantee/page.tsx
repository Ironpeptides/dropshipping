// app/legal/authentication-guarantee/page.tsx
import Link from "next/link";
import {
  ShieldCheck,
  BadgeCheck,
  Eye,
  FileCheck,
  Gem,
  ArrowRight,
} from "lucide-react";

export const metadata = {
  title: "Authentication Guarantee | Sashifit",
  description:
    "Every Sashifit piece is inspected in-house by specialists before sale. Learn how we authenticate luxury watches, designer bags and couture — and what our guarantee means for you.",
};

const steps = [
  {
    icon: Eye,
    title: "Visual & Tactile Inspection",
    body: "Specialists examine materials, stitching, finishing and weight against manufacturer standards and our archive of reference pieces.",
  },
  {
    icon: BadgeCheck,
    title: "Serial & Reference Verification",
    body: "Movement and case reference numbers, date codes, hardware stamps and serials are verified against manufacturer records and known databases.",
  },
  {
    icon: FileCheck,
    title: "Documentation & Provenance",
    body: "Original boxes, papers, receipts and service records are reviewed where available, and any gaps are disclosed in the listing.",
  },
  {
    icon: ShieldCheck,
    title: "Final Sign-Off",
    body: "A piece is listed only after passing every checkpoint. It then ships with its condition report and certificate of authenticity.",
  },
];

export default function AuthenticationGuaranteePage() {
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

      <div className="container max-w-4xl mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-4">
            The Sashifit Standard
          </p>
          <div className="flex items-center justify-center gap-3 mb-4">
            <ShieldCheck className="h-8 w-8 text-[#DFBE7A]" />
            <h1 className="font-serif text-3xl md:text-4xl text-[#FAF9F6] tracking-tight">
              Authentication Guarantee
            </h1>
          </div>
          <div
            aria-hidden="true"
            className="h-px w-16 mx-auto mb-5"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(200,164,93,0.8), transparent)",
            }}
          />
          <p className="text-[#FAF9F6]/50 leading-relaxed max-w-2xl mx-auto text-sm">
            Every timepiece, handbag and garment we sell is inspected in-house
            by specialists before it is listed. Authenticity is not a claim —
            it is the condition of doing business with us.
          </p>
        </div>

        {/* The Guarantee */}
        <div className="bg-[#C8A45D]/5 border border-[#C8A45D]/25 p-6 md:p-8 mb-14 flex items-start gap-4">
          <ShieldCheck className="h-6 w-6 text-[#DFBE7A] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-serif text-xl text-[#FAF9F6] mb-2">
              Our Guarantee to You
            </h2>
            <p className="text-[#DFBE7A]/70 text-sm leading-relaxed">
              Should any piece purchased from Sashifit ever be determined
              inauthentic by a qualified independent expert, we will refund
              the full purchase price. No time limit applies for the original
              purchaser, provided the piece and its documentation have been
              reasonably cared for.
            </p>
          </div>
        </div>

        {/* Process Steps */}
        <div className="mb-14">
          <h2 className="font-serif text-2xl text-[#FAF9F6] mb-8 text-center">
            How Every Piece Is Verified
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 hover:border-[#C8A45D]/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="font-serif text-[#C8A45D]/60 text-sm">
                    0{i + 1}
                  </span>
                  <step.icon className="h-5 w-5 text-[#DFBE7A]" />
                </div>
                <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
                  {step.title}
                </h3>
                <p className="text-[#FAF9F6]/45 text-sm leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* What Ships With Your Piece */}
        <div className="border border-[#C8A45D]/15 p-6 md:p-8 mb-14 bg-[#131316]/50">
          <div className="flex items-center gap-3 mb-6">
            <Gem className="h-5 w-5 text-[#DFBE7A]" />
            <h2 className="font-serif text-xl text-[#FAF9F6]">
              What Ships With Your Piece
            </h2>
          </div>
          <ul className="space-y-3 text-[#FAF9F6]/55 text-sm">
            <li className="flex items-start gap-3">
              <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0 mt-0.5" />
              Certificate of authenticity, referencing the piece\'s inspection
              record
            </li>
            <li className="flex items-start gap-3">
              <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0 mt-0.5" />
              A condition report with photographs, so you know exactly what to
              expect
            </li>
            <li className="flex items-start gap-3">
              <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0 mt-0.5" />
              Original documentation and packaging where available — always
              disclosed in the listing
            </li>
            <li className="flex items-start gap-3">
              <BadgeCheck className="h-4 w-4 text-[#C8A45D] shrink-0 mt-0.5" />
              Care instructions tailored to the piece\'s materials
            </li>
          </ul>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 px-8 py-3 bg-[#C8A45D] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#DFBE7A] transition-colors"
          >
            Shop Authenticated Pieces
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <p className="text-[#FAF9F6]/30 text-xs mt-5">
            Questions about our process? Contact{" "}
            <a
              href="mailto:support@sashifit.com"
              className="text-[#C8A45D]/80 hover:text-[#DFBE7A] transition-colors"
            >
              support@sashifit.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}