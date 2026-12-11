// app/legal/terms-of-service/page.tsx
import { Gavel, FileText, Scale } from "lucide-react";

export const metadata = {
  title: "Terms of Service | Sashifit",
  description:
    "Terms and conditions governing use of the Sashifit luxury boutique and purchases of authenticated watches, bags and couture.",
};

export default function TermsOfServicePage() {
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
            <Gavel className="h-7 w-7 text-[#DFBE7A]" />
            <h1 className="font-serif text-3xl md:text-4xl text-[#FAF9F6] tracking-tight">
              Terms of Service
            </h1>
          </div>
          <p className="text-[#FAF9F6]/40 text-sm">Effective: January 1, 2026</p>
        </div>

        <div className="max-w-none">
          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#C8A45D]" />
              1. Agreement to Terms
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              By accessing or using the Sashifit website, you agree to be bound
              by these Terms of Service and all applicable laws and
              regulations. If you do not agree with any part of these terms,
              please do not use the website or purchase products from it.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              2. Age and Legal Capacity
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              You must be at least 18 years of age and have the legal capacity
              to enter into binding contracts to purchase from this website.
              By placing an order, you confirm that you meet these
              requirements.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              3. Account Responsibility
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed mb-4">
              You are responsible for maintaining the confidentiality of your
              account credentials and for all activity under your account. You
              agree to:
            </p>
            <ul className="list-disc pl-6 text-[#FAF9F6]/55 space-y-2">
              <li>Provide accurate, current and complete registration information</li>
              <li>Maintain and promptly update your information</li>
              <li>Notify us immediately of any unauthorized account access</li>
              <li>Accept the risk of unauthorized access to your account</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              4. Authenticity Guarantee
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              Every piece sold by Sashifit is inspected in-house for
              authenticity before listing. Should any piece ever be determined
              by a qualified independent expert to be inauthentic, we will
              refund the full purchase price. This guarantee is personal to
              the original purchaser and requires reasonable care of the piece
              and its documentation.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              5. Order Acceptance
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              All orders are subject to acceptance by Sashifit. We reserve the
              right to refuse or cancel any order — for example, due to
              availability, a pricing error, or concerns about payment
              legitimacy. If your order is cancelled, you will be notified
              promptly and any payment captured will be refunded in full.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              6. Pricing and Payment
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              All prices are listed in USD and exclude applicable taxes and
              shipping unless stated otherwise. Prices may change without
              notice. We accept the payment methods indicated at checkout,
              including major cards and cryptocurrency where available.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#C8A45D]" />
              7. Limitation of Liability
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              To the maximum extent permitted by law, Sashifit shall not be
              liable for any indirect, incidental, special, consequential or
              punitive damages arising from your use of our website or
              products. Our total liability shall not exceed the amount you
              paid for the products giving rise to the claim.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-serif text-[#FAF9F6] mb-4">
              8. Indemnification
            </h2>
            <p className="text-[#FAF9F6]/55 leading-relaxed">
              You agree to indemnify, defend and hold harmless Sashifit from
              any claims, damages, losses, liabilities, costs and expenses
              arising from your violation of these Terms or of any applicable
              law.
            </p>
          </section>

          <div className="border-t border-[#C8A45D]/15 pt-6 mt-8 text-xs text-[#FAF9F6]/35">
            <p>
              Legal inquiries:{" "}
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