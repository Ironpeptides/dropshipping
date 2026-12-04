"use client";
import Link from "next/link";
import ProductCard from "@/components/cards/product-card";
import useLocationTracking from "@/hooks/useLocationTracking";
import useDeviceTracking from "@/hooks/useDeviceTracking";

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
  id,
}: {
  eyebrow: string;
  title: React.ReactNode;
  href?: string;
  linkLabel?: string;
  id: string;
}) {
  return (
    <div className="mb-14 flex flex-col items-start justify-between gap-6 sm:mb-20 md:flex-row md:items-end">
      <div>
        <p className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
          <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-6 font-serif text-3xl font-normal leading-[1.1] tracking-tight text-[#FAF9F6] sm:text-5xl"
        >
          {title}
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-3 border-b border-[#C8A45D]/50 pb-2 text-xs font-medium uppercase tracking-[0.22em] text-[#FAF9F6] transition-all duration-300 hover:gap-5 hover:border-[#DFBE7A] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#DFBE7A]"
        >
          {linkLabel}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      )}
    </div>
  );
}

export default function ProductsSection({
  products,
  latestProducts,
}: {
  products: any[];
  latestProducts: any[];
}) {
  const location = useLocationTracking();
  const deviceInfo = useDeviceTracking();

  return (
    <div className="bg-[#09090B]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* ── Suggested: airy 3-column grid, middle column staggered on desktop ── */}
        <section
          aria-labelledby="suggested-heading"
          id="suggested-products"
          className="border-t border-[#2B2823] py-24 lg:py-36"
        >
          <SectionHeading
            id="suggested-heading"
            eyebrow="The Collection"
            title={
              <>
                Curated for{" "}
                <span className="italic text-[#DFBE7A]">your wardrobe</span>
              </>
            }
            href="/products"
            linkLabel="View all"
          />

          <div className="grid grid-cols-1 gap-x-8 gap-y-20 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-28 lg:[&>*:nth-child(3n+2)]:mt-20">
            {products.map((product: any) => (
              <div key={product.id} className="sf-reveal">
                {/* No priority here: the hero image is the page's LCP element. */}
                <ProductCard
                  product={product}
                  location={location}
                  deviceInfo={deviceInfo}
                />
              </div>
            ))}
          </div>
        </section>

        {/* ── Latest arrivals: horizontal snap rail, bleeds to the viewport edge ── */}
        <section
          aria-labelledby="latest-heading"
          className="border-t border-[#2B2823] pb-28 pt-24 lg:pb-40 lg:pt-36"
        >
          <SectionHeading
            id="latest-heading"
            eyebrow="New to the Archive"
            title={
              <>
                Latest <span className="italic text-[#DFBE7A]">arrivals</span>
              </>
            }
          />

          <div
            className="sf-rail -mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-6 pb-8 lg:-mx-8 lg:gap-10 lg:px-8"
            role="region"
            aria-label="Latest arrivals, scroll horizontally"
            tabIndex={0}
          >
            {latestProducts.map((product: any) => (
              <div
                key={product.id}
                className="sf-reveal-x w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          <p
            aria-hidden="true"
            className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-[#FAF9F6]/35 lg:hidden"
          >
            Swipe to explore
          </p>
        </section>
      </div>
    </div>
  );
}