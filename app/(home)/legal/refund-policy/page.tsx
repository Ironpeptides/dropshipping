// app/legal/refund-policy/page.tsx
import { RefreshCw, Package, Clock, ShieldCheck, Gem } from "lucide-react";

export const metadata = {
  title: "Returns & Refunds | Sashifit",
  description:
    "Returns, refunds and our authenticity guarantee for luxury watches, designer bags and couture at Sashifit.",
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAF9F6] pt-24 pb-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/8 blur-[120px]"
      />
      <div className="container max-w-4xl mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="border-b border-[#C8A45D]/15 pb-6 mb-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-3">
            Client Information
          </p>
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="h-7 w-7 text-[#DFBE7A]" />
            <h1 className="font-serif text-3xl md:text-4xl text-[#FAF9F6] tracking-tight">
              Returns & Refunds
            </h1>
          </div>
          <p className="text-[#FAF9F6]/40 text-sm">Effective Date: January 1, 2026</p>
        </div>

        <div className="max-w-none">
          {/* Authenticity Guarantee */}
          <div className="bg-[#C8A45D]/5 border border-[#C8A45D]/20 p-6 mb-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#DFBE7A] shrink-0 mt-0.5" />
              <p className="text-[#DFBE7A]/70 text-sm leading-relaxed">
                Every piece is authenticated in-house before sale. Should a
                piece ever be determined inauthentic by a qualified
                independent expert, we will refund the full purchase price —
                no time limit for the original purchaser.
              </p>
            </div>
          </div>

          {/* General Policy */}
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              General Policy
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              We want you to be completely confident in your purchase. Unworn
              items in their original condition — with tags, seals and
              authentication documentation intact — may be returned within 14
              days of delivery for a refund or exchange. Because each piece is
              unique and removed from sale once purchased, we ask that you
              inspect your order promptly upon arrival.
            </p>
          </section>

          {/* Eligible */}
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-[#C8A45D]" />
              Eligible for Return or Refund
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-[#FAF9F6]/55 border-collapse">
                <thead>
                  <tr className="border-b border-[#C8A45D]/15 text-left text-[#FAF9F6]">
                    <th className="py-2.5 pr-4 font-medium">Situation</th>
                    <th className="py-2.5 pl-4 font-medium">Resolution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C8A45D]/10">
                  <tr>
                    <td className="py-2.5 pr-4">Unworn, tags and seals intact, returned within 14 days</td>
                    <td className="py-2.5 pl-4">Full refund or exchange</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4">Item not as described</td>
                    <td className="py-2.5 pl-4">Full refund — we arrange return shipping</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4">Damaged or lost in transit</td>
                    <td className="py-2.5 pl-4">Full refund or replacement (insured)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4">Verified authenticity concern</td>
                    <td className="py-2.5 pl-4">Full refund under our Authenticity Guarantee</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4">Order cancelled before dispatch</td>
                    <td className="py-2.5 pl-4">Full refund, no fee</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Not Eligible */}
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              Not Eligible for Return
            </h2>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>Worn, altered or customized pieces</li>
              <li>Items returned without tags, seals or documentation</li>
              <li>Final-sale pieces, marked as such at purchase</li>
              <li>Items damaged through improper care or storage after delivery</li>
              <li>Orders refused at delivery for reasons other than damage</li>
            </ul>
          </section>

          {/* How to Return */}
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#C8A45D]" />
              How to Initiate a Return
            </h2>
            <ol className="list-decimal pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>
                Contact us within{" "}
                <strong className="text-[#FAF9F6]">14 days</strong> of delivery
                at{" "}
                <a
                  href="mailto:support@sashifit.com"
                  className="text-[#C8A45D] hover:text-[#DFBE7A] transition-colors"
                >
                  support@sashifit.com
                </a>{" "}
                with your order number.
              </li>
              <li>
                We will provide a prepaid, insured return label and
                instructions for secure repackaging.
              </li>
              <li>
                Once the piece is received and passes our condition check, your
                refund is issued within{" "}
                <strong className="text-[#FAF9F6]">5–7 business days</strong>{" "}
                to the original payment method.
              </li>
            </ol>
            <p className="text-[#FAF9F6]/45 text-sm mt-3">
              For hygiene and security, all returned pieces are re-inspected
              before restocking.
            </p>
          </section>

          {/* Exchanges & Store Credit */}
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Gem className="h-5 w-5 text-[#C8A45D]" />
              Exchanges & Store Credit
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              Prefer a different piece? Exchanges are processed as a return
              plus a new order, so your preferred item can be reserved
              immediately. Store credit is issued at the full purchase amount
              and never expires — a popular choice among our collectors.
            </p>
          </section>

          {/* Repairs & Servicing */}
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-[#C8A45D]" />
              Repairs & Servicing
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              Timepieces and leather goods develop character with wear — and
              sometimes need expert attention. Our concierge can arrange
              servicing and repair with trusted specialists. Contact us for an
              assessment and estimate before sending any piece.
            </p>
          </section>

          {/* Footer */}
          <div className="border-t border-[#C8A45D]/15 pt-6 mt-8 text-xs text-[#FAF9F6]/35">
            <p>
              Questions about a return? Contact us at{" "}
              <a
                href="mailto:support@sashifit.com"
                className="text-[#C8A45D]/80 hover:text-[#DFBE7A] transition-colors"
              >
                support@sashifit.com
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}