"use client";

import { useState, useRef, useEffect } from "react";
import { useActionState } from "react";
import dynamic from "next/dynamic"; // <-- for dynamic import
import Link from "next/link";
import { sendForm, type FormState } from "@/actions/contactUs";
import {
  Mail,
  Gem,
  ShieldCheck,
  Clock,
  MapPin,
  Globe,
  Truck,
  Sparkles,
  AlertCircle,
  Send,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

// --- Dynamic Map Component (Client only, loads on demand) ---
const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] bg-[#131316] border border-[#C8A45D]/15 flex items-center justify-center text-[#FAF9F6]/40 text-xs uppercase tracking-[0.2em]">
      Loading map…
    </div>
  ),
});

// Type guard to check if error has field-specific errors
function hasFieldErrors(
  errors: FormState["errors"]
): errors is NonNullable<FormState["errors"]> & {
  name?: string[];
  email?: string[];
  institution?: string[];
  subject?: string[];
  inquiryType?: string[];
  message?: string[];
} {
  return !!errors && !("_form" in errors);
}

export function ContactClient() {
  const formRef = useRef<HTMLFormElement>(null);
  const [formState, formAction] = useActionState<FormState, FormData>(
    sendForm,
    { message: "" }
  );
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastSubmissionState, setLastSubmissionState] = useState<string>("");

  // Use useEffect to handle side effects when formState changes
  useEffect(() => {
    // Only trigger success actions when we get a new success response
    if (formState.message === "success" && lastSubmissionState !== "success") {
      setLastSubmissionState("success");
      setShowSuccess(true);
      formRef.current?.reset();

      toast.success("Message received", {
        description: "Our concierge team will respond within 24 hours.",
      });

      // Auto-hide success message after 5 seconds
      const timer = setTimeout(() => {
        setShowSuccess(false);
      }, 5000);

      return () => clearTimeout(timer);
    }

    // Reset tracking when it's not success
    if (formState.message !== "success") {
      setLastSubmissionState("");
    }
  }, [formState.message, lastSubmissionState]);

  // Helper to get field error
  const getFieldError = (
    fieldName: keyof NonNullable<FormState["errors"]>
  ) => {
    const errors = formState.errors;
    if (!errors) return undefined;
    if (!("_form" in errors)) {
      return errors[fieldName as keyof typeof errors]?.[0];
    }
    return undefined;
  };

  const getFormError = () => {
    const errors = formState.errors;
    if (!errors) return undefined;
    if ("_form" in errors) {
      return (errors as { _form: string[] })._form[0];
    }
    return undefined;
  };

  const fieldClass =
    "w-full px-4 py-2.5 bg-[#131316] border border-[#C8A45D]/15 text-[#FAF9F6] placeholder:text-[#FAF9F6]/25 focus:outline-none focus:border-[#C8A45D] transition-colors text-sm";

  const labelClass =
    "block text-[11px] font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/60 mb-1.5";

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAF9F6] pt-24 pb-16 relative overflow-hidden">
      {/* Ambient décor — matches home layout */}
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
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/5 blur-[120px]"
      />

      <div className="container max-w-7xl mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-4">
            Client Care
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Contact Our Concierge
          </h1>
          <div
            aria-hidden="true"
            className="h-px w-16 mx-auto mb-5"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(200,164,93,0.8), transparent)",
            }}
          />
          <p className="text-[#FAF9F6]/50 leading-relaxed text-sm">
            Questions about a piece, an order, or authentication — our
            concierge team responds within 24 hours.
          </p>
        </div>

        {/* Contact Methods Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 text-center hover:border-[#C8A45D]/40 transition-colors">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-4 border border-[#C8A45D]/30">
              <Mail className="h-5 w-5 text-[#DFBE7A]" />
            </div>
            <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">Client Care</h3>
            <p className="text-[#FAF9F6]/45 text-sm mb-3">
              For orders, sizing and general inquiries
            </p>
            <a
              href="mailto:support@sashifit.com"
              className="text-[#C8A45D] text-sm hover:text-[#DFBE7A] transition-colors"
            >
              support@sashifit.com
            </a>
            <p className="text-[#FAF9F6]/30 text-xs mt-3 uppercase tracking-[0.15em]">
              Response within 24 hours
            </p>
          </div>

          <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 text-center hover:border-[#C8A45D]/40 transition-colors">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-4 border border-[#C8A45D]/30">
              <Gem className="h-5 w-5 text-[#DFBE7A]" />
            </div>
            <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
              Private Clients
            </h3>
            <p className="text-[#FAF9F6]/45 text-sm mb-3">
              Sourcing, corporate gifting and collection advisory
            </p>
            <a
              href="mailto:support@sashifit.com"
              className="text-[#C8A45D] text-sm hover:text-[#DFBE7A] transition-colors"
            >
              support@sashifit.com
            </a>
            <p className="text-[#FAF9F6]/30 text-xs mt-3 uppercase tracking-[0.15em]">
              By appointment
            </p>
          </div>

          <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50 text-center hover:border-[#C8A45D]/40 transition-colors">
            <div className="w-12 h-12 flex items-center justify-center mx-auto mb-4 border border-[#C8A45D]/30">
              <ShieldCheck className="h-5 w-5 text-[#DFBE7A]" />
            </div>
            <h3 className="font-serif text-lg text-[#FAF9F6] mb-2">
              Authentication
            </h3>
            <p className="text-[#FAF9F6]/45 text-sm mb-3">
              Verification, provenance and repair inquiries
            </p>
            <a
              href="mailto:support@sashifit.com"
              className="text-[#C8A45D] text-sm hover:text-[#DFBE7A] transition-colors"
            >
              support@sashifit.com
            </a>
            <p className="text-[#FAF9F6]/30 text-xs mt-3 uppercase tracking-[0.15em]">
              Confidential handling
            </p>
          </div>
        </div>

        {/* Two Column Layout: Form + Info */}
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="border border-[#C8A45D]/15 bg-[#131316]/50 p-6 md:p-8">
              <h2 className="font-serif text-2xl text-[#FAF9F6] mb-2">
                Send an Inquiry
              </h2>
              <p className="text-[#FAF9F6]/45 text-sm mb-6">
                Please complete the form below. All fields marked * are
                required.
              </p>

              {/* Success Message */}
              {showSuccess && (
                <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-emerald-400 font-medium text-sm">
                      Message sent successfully
                    </p>
                    <p className="text-emerald-400/60 text-xs">
                      Our concierge team will respond within 24 hours.
                    </p>
                  </div>
                </div>
              )}

              {/* Global Error Message */}
              {getFormError() && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/25">
                  <p className="text-red-400 text-sm">{getFormError()}</p>
                </div>
              )}

              <form ref={formRef} action={formAction} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className={labelClass}>
                      Full Name <span className="text-[#C8A45D]">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      className={fieldClass}
                      placeholder="Your full name"
                    />
                    {getFieldError("name") && (
                      <p className="text-red-400/90 text-xs mt-1">
                        {getFieldError("name")}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email Address <span className="text-[#C8A45D]">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      className={fieldClass}
                      placeholder="you@example.com"
                    />
                    {getFieldError("email") && (
                      <p className="text-red-400/90 text-xs mt-1">
                        {getFieldError("email")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="institution" className={labelClass}>
                      Company (optional)
                    </label>
                    <input
                      type="text"
                      id="institution"
                      name="institution"
                      className={fieldClass}
                      placeholder="For business or gifting inquiries"
                    />
                    {getFieldError("institution") && (
                      <p className="text-red-400/90 text-xs mt-1">
                        {getFieldError("institution")}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="inquiryType" className={labelClass}>
                      Inquiry Type <span className="text-[#C8A45D]">*</span>
                    </label>
                    <select
                      id="inquiryType"
                      name="inquiryType"
                      required
                      defaultValue=""
                      className={fieldClass}
                    >
                      <option value="" disabled>
                        Select inquiry type
                      </option>
                      <option value="general">General Inquiry</option>
                      <option value="bulk">Sourcing & Private Clients</option>
                      <option value="technical">Order Support</option>
                      <option value="compliance">Authentication & Provenance</option>
                      <option value="institutional">Press & Partnerships</option>
                    </select>
                    {getFieldError("inquiryType") && (
                      <p className="text-red-400/90 text-xs mt-1">
                        {getFieldError("inquiryType")}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className={labelClass}>
                    Subject <span className="text-[#C8A45D]">*</span>
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    required
                    className={fieldClass}
                    placeholder="e.g. Question about a reference number"
                  />
                  {getFieldError("subject") && (
                    <p className="text-red-400/90 text-xs mt-1">
                      {getFieldError("subject")}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    Message <span className="text-[#C8A45D]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    className={fieldClass + " resize-none"}
                    placeholder="Tell us about the piece, your order number, or how we can help…"
                  />
                  {getFieldError("message") && (
                    <p className="text-red-400/90 text-xs mt-1">
                      {getFieldError("message")}
                    </p>
                  )}
                </div>

                <div className="bg-[#C8A45D]/5 border border-[#C8A45D]/20 p-3 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-[#DFBE7A] shrink-0 mt-0.5" />
                  <p className="text-[#DFBE7A]/70 text-xs leading-relaxed">
                    Your details are handled confidentially and used only to
                    respond to your inquiry.
                  </p>
                </div>

                <button
                  type="submit"
                  className="group relative w-full md:w-auto px-10 py-3 bg-[#C8A45D] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] overflow-hidden transition-all duration-300 hover:bg-[#DFBE7A] hover:shadow-[0_0_30px_rgba(200,164,93,0.25)] flex items-center justify-center gap-2"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  <Send className="h-4 w-4" /> Send Message
                </button>
              </form>
            </div>
          </div>

          {/* Information Sidebar */}
          <div className="space-y-6">
            {/* Client Care Hours */}
            <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-5 w-5 text-[#DFBE7A]" />
                <h3 className="font-serif text-[#FAF9F6]">Client Care Hours</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#FAF9F6]/45">Monday – Friday</span>
                  <span className="text-[#FAF9F6]">09:00 – 18:00 EST</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FAF9F6]/45">Saturday</span>
                  <span className="text-[#FAF9F6]">10:00 – 15:00 EST</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FAF9F6]/45">Sunday</span>
                  <span className="text-[#FAF9F6]/30">Closed</span>
                </div>
              </div>
              <div className="border-t border-[#C8A45D]/15 mt-4 pt-4 text-xs text-[#FAF9F6]/35">
                <p>Priority assistance for in-transit shipments.</p>
              </div>
            </div>

            {/* Operations Center */}
            <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="h-5 w-5 text-[#DFBE7A]" />
                <h3 className="font-serif text-[#FAF9F6]">Atelier & Fulfillment</h3>
              </div>
              <p className="text-[#FAF9F6]/70 text-sm mb-1">Sashifit LLC</p>
              <p className="text-[#FAF9F6]/45 text-sm">123 Atelier Row</p>
              <p className="text-[#FAF9F6]/45 text-sm">Wilmington, DE 19801</p>
              <p className="text-[#FAF9F6]/30 text-xs mt-3">
                By appointment only. No public retail.
              </p>
            </div>

            {/* Quick Resources */}
            <div className="border border-[#C8A45D]/15 p-6 bg-[#131316]/50">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="h-5 w-5 text-[#DFBE7A]" />
                <h3 className="font-serif text-[#FAF9F6]">Client Resources</h3>
              </div>
              <div className="space-y-2.5">
                <Link
                  href="/legal/authentication-guarantee"
                  className="flex items-center gap-2 text-sm text-[#FAF9F6]/45 hover:text-[#DFBE7A] transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C8A45D]" />
                  Authentication Guarantee
                </Link>
                <Link
                  href="/legal/shipping-policy"
                  className="flex items-center gap-2 text-sm text-[#FAF9F6]/45 hover:text-[#DFBE7A] transition-colors"
                >
                  <Truck className="h-3.5 w-3.5 text-[#C8A45D]" />
                  Shipping & Returns
                </Link>
                <Link
                  href="/legal/care-and-repair"
                  className="flex items-center gap-2 text-sm text-[#FAF9F6]/45 hover:text-[#DFBE7A] transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C8A45D]" />
                  Care & Repair
                </Link>
              </div>
            </div>

            {/* Urgent in-transit orders */}
            <div className="border border-red-900/40 p-6 bg-red-950/20">
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle className="h-5 w-5 text-red-400" />
                <h3 className="text-red-400 text-[11px] font-medium uppercase tracking-[0.2em]">
                  Urgent Order Issue
                </h3>
              </div>
              <p className="text-[#FAF9F6]/50 text-xs leading-relaxed">
                For time-sensitive concerns about a shipment in transit,
                contact our client care team:
              </p>
              <a
                href="mailto:support@sashifit.com"
                className="text-[#FAF9F6] text-sm mt-2 inline-block hover:text-[#DFBE7A] transition-colors"
              >
                support@sashifit.com
              </a>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-16">
          <div className="relative border border-[#C8A45D]/15 overflow-hidden">
            <MapView />
            <div className="absolute bottom-4 left-4 bg-[#09090B]/85 backdrop-blur-sm border border-[#C8A45D]/25 px-3 py-1.5 z-10">
              <p className="text-[#FAF9F6]/70 text-xs tracking-[0.1em]">
                Main Fulfillment Center · Wilmington, DE
              </p>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="border-t border-[#C8A45D]/15 mt-12 pt-8 text-center text-xs text-[#FAF9F6]/35">
          <p>
            For press and partnership inquiries, please contact{" "}
            <a
              href="mailto:support@sashifit.com"
              className="text-[#C8A45D]/80 hover:text-[#DFBE7A] transition-colors"
            >
              support@sashifit.com
            </a>
          </p>
          <p className="mt-2">
            All communication is subject to our{" "}
            <Link
              href="/legal/privacy-policy"
              className="underline underline-offset-2 hover:text-[#DFBE7A] transition-colors"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}