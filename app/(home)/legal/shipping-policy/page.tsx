// app/legal/shipping-policy/page.tsx
import { Truck, Package, Globe, Signature, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Shipping & Delivery | Sashifit",
  description:
    "Shipping, delivery and insurance for authenticated luxury watches, designer bags and couture at Sashifit.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAF9F6] pt-24 pb-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/8 blur-[120px]"
      />
      <div className="container max-w-4xl mx-auto px-4 relative z-10">
        <div className="border-b border-[#C8A45D]/15 pb-6 mb-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-3">
            Client Information
          </p>
          <div className="flex items-center gap-3 mb-4">
            <Truck className="h-7 w-7 text-[#DFBE7A]" />
            <h1 className="font-serif text-3xl md:text-4xl text-[#FAF9F6] tracking-tight">
              Shipping & Delivery
            </h1>
          </div>
          <p className="text-[#FAF9F6]/40 text-sm">Effective: January 1, 2026</p>
        </div>

        <div className="max-w-none">
          <div className="bg-[#C8A45D]/5 border border-[#C8A45D]/20 p-6 mb-8 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#DFBE7A] shrink-0 mt-0.5" />
            <p className="text-[#DFBE7A]/70 text-sm leading-relaxed">
              Every order ships fully insured and requires a signature on
              delivery. High-value pieces may require additional verification
              before dispatch.
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              1. Processing Time
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              Orders are processed and dispatched within 1–2 business days of
              payment confirmation. Each piece undergoes a final condition
              check before leaving our atelier. You will receive tracking
              information by email as soon as your order ships.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#C8A45D]" />
              2. Destinations
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              We ship throughout the United States and to select international
              destinations. Some pieces — particularly certain watches and
              exotic-leather goods — may be subject to export restrictions;
              our concierge will confirm eligibility before dispatch.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              3. Shipping Methods
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center border-b border-[#C8A45D]/15 py-3">
                <span className="text-[#FAF9F6]/70">US Standard (USPS)</span>
                <span className="text-[#FAF9F6]/40 text-sm">2–3 business days</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#C8A45D]/15 py-3">
                <span className="text-[#FAF9F6]/70">US Express (FedEx / UPS)</span>
                <span className="text-[#FAF9F6]/40 text-sm">Next business day</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#C8A45D]/15 py-3">
                <span className="text-[#FAF9F6]/70">International Express</span>
                <span className="text-[#FAF9F6]/40 text-sm">3–7 business days</span>
              </div>
            </div>
            <p className="text-[#FAF9F6]/45 text-sm mt-4">
              Complimentary shipping on all US orders over $200.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-[#C8A45D]" />
              4. Packaging & Documentation
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed mb-4">
              Every shipment includes:
            </p>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>Discreet, unbranded outer packaging</li>
              <li>Protective presentation box or dust bag where applicable</li>
              <li>Certificate of authenticity and condition report</li>
              <li>Care instructions for your piece</li>
            </ul>
            <p className="text-[#FAF9F6]/55 leading-relaxed mt-4">
              <span className="text-[#DFBE7A]">Discretion:</span> nothing on
              the exterior of the package indicates valuable contents.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              5. Duties, Taxes & Fees
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              US orders ship free of additional duties. For international
              orders, the recipient is responsible for any import duties, VAT
              or customs fees levied by the destination country. Our concierge
              can provide guidance on estimated charges before you order.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Signature className="h-5 w-5 text-[#C8A45D]" />
              6. Insurance & Delivery
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              All shipments are insured for their full value, and a signature
              is required on delivery. In the unlikely event of loss or damage
              in transit, contact us immediately — we will file the claim and
              arrange a replacement or full refund. Please retain all
              packaging and documentation until your piece is confirmed
              received in good order.
            </p>
          </section>

          <div className="border-t border-[#C8A45D]/15 pt-6 mt-8 text-xs text-[#FAF9F6]/35">
            <p>
              Shipping inquiries:{" "}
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
    </div>
  );
}