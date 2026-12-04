"use client";
import { useState } from "react";
import Link from "next/link";
import { Bitcoin, X } from "lucide-react";

export default function CryptoBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="relative border-y border-[#2B2823] bg-[#141417]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-12 py-4 text-center">
        <Bitcoin size={15} className="shrink-0 text-[#C8A45D]" aria-hidden="true" />
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#FAF9F6]/70 sm:text-xs">
          Need help paying with crypto?
        </p>
        <Link
          href="/crypto-guide"
          className="border-b border-[#C8A45D]/50 pb-0.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#DFBE7A] transition-colors duration-300 hover:border-[#DFBE7A] hover:text-[#FAF9F6] focus-visible:outline-none focus-visible:border-[#DFBE7A] sm:text-xs"
        >
          Get 15% off when you do &rarr;
        </Link>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-[#FAF9F6]/50 transition-colors hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:text-[#DFBE7A]"
        aria-label="Dismiss"
      >
        <X size={15} />
      </button>
    </div>
  );
}