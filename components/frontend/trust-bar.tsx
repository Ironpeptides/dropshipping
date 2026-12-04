
import { Truck, ShieldCheck, Lock, Headset } from "lucide-react";

const trustItems = [
  {
    icon: Truck,
    title: "Insured Shipping",
    subtitle: "Complimentary worldwide on orders $500+",
  },
  {
    icon: ShieldCheck,
    title: "100% Authenticated",
    subtitle: "In-house horology & leather specialists",
  },
  {
    icon: Lock,
    title: "Secure Payment",
    subtitle: "SSL-encrypted checkout",
  },
  {
    icon: Headset,
    title: "Private Concierge",
    subtitle: "Available 24/7",
  },
];

export default function TrustBar() {
  return (
    <section
      aria-label="Our assurances"
      className="w-full border-y border-[#2B2823] bg-[#09090B]"
    >
      <ul className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#2B2823] px-6 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:px-8">
        {trustItems.map(({ icon: Icon, title, subtitle }) => (
          <li
            key={title}
            className="flex flex-col items-center px-6 py-10 text-center sm:py-12 lg:py-14"
          >
            <Icon className="h-6 w-6 text-[#C8A45D]" strokeWidth={1.25} aria-hidden="true" />
            <h3 className="mt-5 text-xs font-medium uppercase tracking-[0.24em] text-[#FAF9F6]">
              {title}
            </h3>
            <p className="mt-2 max-w-[16rem] text-sm font-light leading-relaxed text-[#FAF9F6]/55">
              {subtitle}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}