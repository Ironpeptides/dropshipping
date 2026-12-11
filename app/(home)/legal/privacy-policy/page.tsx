
import { LockKeyhole, Eye, Database, Shield } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | Sashifit",
  description:
    "How Sashifit collects, protects and uses your personal information when you shop for authenticated luxury watches, bags and couture.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAF9F6] pt-24 pb-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/8 blur-[120px]"
      />
      <div className="container max-w-4xl mx-auto px-4 relative z-10">
        <div className="border-b border-[#C8A45D]/15 pb-6 mb-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-3">
            Legal
          </p>
          <div className="flex items-center gap-3 mb-4">
            <LockKeyhole className="h-7 w-7 text-[#DFBE7A]" />
            <h1 className="font-serif text-3xl md:text-4xl text-[#FAF9F6] tracking-tight">
              Privacy Policy
            </h1>
          </div>
          <p className="text-[#FAF9F6]/40 text-sm">Last updated: January 1, 2026</p>
        </div>

        <div className="max-w-none">
          <div className="bg-[#C8A45D]/5 border border-[#C8A45D]/20 p-6 mb-8 flex items-start gap-3">
            <Shield className="h-5 w-5 text-[#DFBE7A] shrink-0 mt-0.5" />
            <p className="text-[#DFBE7A]/70 text-sm leading-relaxed">
              Discretion is part of our service. We collect only what is
              needed to fulfill your order, protect your purchase, and serve
              you as a client — and we never sell your personal information.
            </p>
          </div>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Database className="h-5 w-5 text-[#C8A45D]" />
              1. Information We Collect
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed mb-4">
              To process orders and serve you as a client, we collect:
            </p>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>Account information: name, email, phone and shipping address</li>
              <li>Order history and wishlist preferences</li>
              <li>Payment information (processed by secure third-party gateways — never stored on our servers)</li>
              <li>IP address and browser metadata for fraud prevention</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              2. How We Use Your Data
            </h2>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>Order processing, fulfillment, and insured shipping</li>
              <li>Fraud prevention and account security</li>
              <li>Communication about your orders and, with your consent, new arrivals and private offers</li>
              <li>Improving our website and client experience</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#C8A45D]" />
              3. Data Protection
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              We protect your information with industry-standard measures:
            </p>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2 mt-2">
              <li>256-bit SSL encryption for all data transmission</li>
              <li>PCI DSS compliant payment processing</li>
              <li>Strict access controls and audit logging</li>
              <li>Regular security assessments</li>
              <li>Discreet billing descriptors that do not reveal purchase details</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              4. Information Sharing
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              We do not sell your personal information. Limited sharing occurs
              only with:
            </p>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2 mt-2">
              <li>Shipping carriers, to deliver your order</li>
              <li>Payment processors, to complete transactions</li>
              <li>Legal authorities, when required by law</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Eye className="h-5 w-5 text-[#C8A45D]" />
              5. Your Rights (GDPR / CCPA)
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed mb-4">
              Depending on your jurisdiction, you may have the right to:
            </p>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>Access the data we hold about you</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion (subject to legal retention requirements)</li>
              <li>Opt out of marketing communications at any time</li>
              <li>Export your order history</li>
            </ul>
            <p className="text-[#FAF9F6]/55 leading-relaxed mt-4">
              To exercise these rights, email{" "}
              <a
                href="mailto:support@sashifit.com"
                className="text-[#C8A45D] hover:text-[#DFBE7A] transition-colors"
              >
                support@sashifit.com
              </a>{" "}
              with proof of identity.
            </p>
          </section>

          <div className="border-t border-[#C8A45D]/15 pt-6 mt-8 text-xs text-[#FAF9F6]/35">
            <p>
              Data protection inquiries:{" "}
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