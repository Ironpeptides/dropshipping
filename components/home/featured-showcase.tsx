
// Server component — no client JS. Motion comes from luxury-motion.css
// (CSS scroll-driven animations), so it costs nothing in TBT and degrades to
// a clean static layout where unsupported.

import Image from "next/image";
import Link from "next/link";

type ShowcaseProduct = {
  id: string;
  slug?: string;
  name?: string;
  description?: string;
  price?: number;
  salePrice?: number;
  images?: { url?: string; alt?: string }[];
  category?: { title?: string };
};

const money = (n?: number) =>
  typeof n === "number"
    ? n.toLocaleString("en-US", { style: "currency", currency: "USD" })
    : "";

export default function FeaturedShowcase({
  products,
}: {
  products: ShowcaseProduct[];
}) {
  const items = products.slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="showcase-heading"
      className="relative border-t border-[#2B2823] bg-[#09090B] text-[#FAF9F6]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* ── Section intro ── */}
        <header className="mx-auto max-w-3xl pb-8 pt-24 text-center lg:pt-36">
          <p className="flex items-center justify-center gap-4 text-xs font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
            <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
            The Selection
            <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
          </p>
          <h2
            id="showcase-heading"
            className="mt-8 font-serif text-3xl font-normal leading-[1.1] tracking-tight sm:text-5xl"
          >
            Five pieces,{" "}
            <span className="italic text-[#DFBE7A]">chosen by our specialists</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base font-light leading-relaxed text-[#E4E4E7]/70">
            A considered edit from the archive. Each piece is authenticated
            in-house and arrives with its full provenance.
          </p>
        </header>

        {/* ── Editorial rows ── */}
        <ol className="list-none">
          {items.map((p, i) => {
            const img = p.images?.[0];
            const flip = i % 2 === 1;
            const href = `/product/${p.slug || ""}`;
            const hasSale =
              typeof p.price === "number" &&
              typeof p.salePrice === "number" &&
              p.price > p.salePrice;

            return (
              <li key={p.id}>
                <article className="grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-16 lg:py-28">
                  {/* Image */}
                  <Link
                    href={href}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={`group relative block overflow-hidden border border-[#2B2823] bg-[#141417] lg:col-span-7 ${
                      flip ? "lg:order-2" : ""
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full lg:aspect-[5/6]">
                      <div className="sf-zoom absolute inset-0">
                        {img?.url ? (
                          <Image
                            src={img.url}
                            alt={img.alt || p.name || "Luxury piece"}
                            fill
                            sizes="(min-width: 1024px) 58vw, 100vw"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/50 via-transparent to-transparent"
                      />
                    </div>
                    <span className="absolute left-5 top-5 font-serif text-sm tracking-[0.2em] text-[#FAF9F6]/80">
                      {String(i + 1).padStart(2, "0")}
                      <span className="text-[#C8A45D]"> / </span>
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </Link>

                  {/* Copy */}
                  <div
                    className={`sf-reveal lg:col-span-5 ${
                      flip ? "lg:order-1 lg:pr-6" : "lg:pl-6"
                    }`}
                  >
                    <div className="sf-drift">
                      <p
                        aria-hidden="true"
                        className="font-serif text-7xl font-normal leading-none text-[#C8A45D]/15 sm:text-8xl"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </p>

                      {p.category?.title && (
                        <p className="mt-6 text-xs font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
                          {p.category.title}
                        </p>
                      )}

                      <h3 className="mt-4 font-serif text-3xl font-normal leading-[1.12] tracking-tight sm:text-4xl">
                        <Link
                          href={href}
                          className="transition-colors duration-300 hover:text-[#DFBE7A] focus-visible:text-[#DFBE7A] focus-visible:outline-none"
                        >
                          {p.name}
                        </Link>
                      </h3>

                      {p.description && (
                        <p className="mt-5 line-clamp-3 max-w-md text-base font-light leading-relaxed text-[#E4E4E7]/70">
                          {p.description}
                        </p>
                      )}

                      <p className="mt-7 flex items-baseline gap-4">
                        <span className="font-serif text-2xl text-[#FAF9F6]">
                          {money(p.salePrice ?? p.price)}
                        </span>
                        {hasSale && (
                          <span className="text-sm text-[#FAF9F6]/40 line-through">
                            {money(p.price)}
                          </span>
                        )}
                      </p>

                      <Link
                        href={href}
                        className="mt-9 inline-flex items-center gap-3 border-b border-[#C8A45D]/50 pb-2 text-xs font-medium uppercase tracking-[0.22em] text-[#FAF9F6] transition-all duration-300 hover:gap-5 hover:border-[#DFBE7A] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#DFBE7A]"
                      >
                        View the piece
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        {/* ── Proceed to next section ── */}
        <div className="sf-reveal flex flex-col items-center gap-6 pb-24 pt-8 text-center lg:pb-36">
          <span aria-hidden="true" className="h-16 w-px bg-gradient-to-b from-[#C8A45D]/70 to-transparent" />
          <a
            href="#suggested-products"
            className="rounded-none border border-[#FAF9F6]/30 px-9 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6] backdrop-blur-sm transition-all duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:rounded-sm"
          >
            Continue to the Collection
          </a>
        </div>
      </div>
    </section>
  );
}