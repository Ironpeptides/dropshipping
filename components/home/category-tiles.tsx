

import Image from "next/image";
import Link from "next/link";
import { Gem } from "lucide-react";

type Category = {
  id: string;
  title?: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
};

const gridCols: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

export default function CategoryTiles({ categories }: { categories: Category[] }) {
  const items = categories.filter((c) => c?.title && c?.slug).slice(0, 4);
  if (items.length === 0) return null;
   
  return (
    <section
      aria-labelledby="categories-heading"
      className="bg-[#09090B] text-[#FAF9F6]"
    >
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-8 lg:py-36">
        <header className="mx-auto mb-14 max-w-2xl text-center sm:mb-20">
          <p className="flex items-center justify-center gap-4 text-xs font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
            <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
            Begin Here
            <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
          </p>
          <h2
            id="categories-heading"
            className="mt-8 font-serif text-3xl font-normal leading-[1.1] tracking-tight sm:text-5xl"
          >
            Explore the{" "}
            <span className="italic text-[#DFBE7A]">collections</span>
          </h2>
        </header>

        <ul
          className={`grid grid-cols-1 gap-6 lg:gap-8 ${
            gridCols[items.length] ?? gridCols[4]
          }`}
        >
          {items.map((c, i) => (
            <li key={c.id} className="sf-reveal">
              <Link
                href={`/products?category=${c.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden border border-[#2B2823] bg-[#141417] transition-colors duration-500 hover:border-[#C8A45D]/40 focus-visible:border-[#C8A45D] focus-visible:outline-none lg:aspect-[4/5]"
              >
                <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none">
                  {c.imageUrl ? (
                    <Image
                      src={c.imageUrl}
                      alt={c.title || "Collection"}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Gem size={32} className="text-[#C8A45D]/30" />
                    </div>
                  )}
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/20 to-transparent"
                />

                <span className="absolute left-6 top-6 font-serif text-sm tracking-[0.2em] text-[#FAF9F6]/80">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8">
                  <h3 className="font-serif text-2xl font-normal leading-tight tracking-tight sm:text-3xl">
                    {c.title}
                  </h3>
                  {c.description && (
                    <p className="mt-3 line-clamp-2 max-w-xs text-sm font-light leading-relaxed text-[#E4E4E7]/70">
                      {c.description}
                    </p>
                  )}
                  <span className="mt-6 inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#FAF9F6] transition-all duration-300 group-hover:gap-5 group-hover:text-[#DFBE7A]">
                    Explore
                    <span
                      aria-hidden="true"
                      className="h-px w-8 bg-[#C8A45D] transition-all duration-500 group-hover:w-14"
                    />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}