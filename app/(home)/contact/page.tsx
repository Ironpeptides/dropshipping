// app/contact/page.tsx
import type { Metadata } from "next";
import { ContactClient } from "./contact-client";

export const metadata: Metadata = {
  title: "Contact Us | Sashifit — Luxury Watches, Designer Bags & Couture",
  description:
    "Contact the Sashifit concierge for inquiries about authenticated luxury watches, designer bags and couture, order support, sourcing and repairs.",
};

export default function ContactPage() {
  return <ContactClient />;
}