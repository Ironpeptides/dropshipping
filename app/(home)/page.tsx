// app/page.tsx
// NO "use client" - this is a server component

import Hero from "@/components/hero";
import TrustBar from "@/components/frontend/trust-bar";
import {
  getProducts,
  getProductVariants,
  getProductBatches,
  getProductCategories,
} from "@/actions/products";
import ProductsSection from "@/components/home/productsSection";
import CryptoBanner from "@/components/home/cryptoBanner";
import FeaturedShowcase from "@/components/home/featured-showcase";
import CategoryTiles from "@/components/home/category-tiles";
import type { Metadata } from "next";

// Kept exactly as in the previous file. Change here if the production domain differs.
const SITE_URL = "https://Sashifit.com";

export const metadata: Metadata = {
  title: "Sashifits | Authenticated Luxury Watches, Designer Bags & Couture",
  description:
    "Shop authenticated luxury watches, designer bags and runway apparel. Every piece is inspected in-house, delivered with full provenance and insured worldwide shipping.",
  openGraph: {
    title: "Sashifits | Authenticated Luxury Watches, Bags & Couture",
    description:
      "Investment-grade timepieces, rare leather goods and runway pieces, authenticated in-house with full provenance.",
    url: SITE_URL,
    siteName: "Sashifits",
    images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sashifits | Authenticated Luxury Watches, Bags & Couture",
    description:
      "Authenticated luxury with full provenance and insured worldwide shipping.",
    images: [`${SITE_URL}/og-image.jpg`],
  },
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Data fetches on the server — no loading skeleton, no useEffect
export default async function Page({ searchParams }: { searchParams?: any }) {
  const orgId = undefined;

  const [productsData, variantsData, batchesData, categoriesData] =
    await Promise.all([
      getProducts(orgId).then((res: any) => res ?? []),
      getProductVariants(orgId).then((res: any) => res ?? []),
      getProductBatches(orgId).then((res: any) => res ?? []),
      getProductCategories(orgId).then((res: any) => res ?? []),
    ]);

  const products = productsData.map((product: any) => ({
    ...product,
    variants: variantsData.filter((v: any) => v.productId === product.id),
    batches: batchesData.filter((b: any) => b.productId === product.id),
    category: categoriesData.find((c: any) => c.id === product.categoryId),
  }));

  const latestProducts = [...products]
    .sort(
      (a: any, b: any) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 8);

  // Five pieces for the scroll showcase: featured first, then newest, no duplicates.
  const showcaseProducts = [
    ...products.filter((p: any) => p.isFeatured),
    ...latestProducts,
  ]
    .filter(
      (p: any, i: number, arr: any[]) =>
        arr.findIndex((x: any) => x.id === p.id) === i
    )
    .slice(0, 5);

  // Structured data: helps search engines understand the product listing.
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: latestProducts.map((p: any, i: number) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/product/${p.slug}`,
      name: p.name,
      ...(p.images?.[0]?.url ? { image: p.images[0].url } : {}),
    })),
  };

  return (
    <main className="min-h-screen bg-[#09090B] text-[#FAF9F6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Hero />

      {/* Immediately after the hero: where do you want to begin? */}
      <CategoryTiles categories={categoriesData} />

      {/* Replaces the reviews marquee */}
      <FeaturedShowcase products={showcaseProducts} />

      <ProductsSection products={products} latestProducts={latestProducts} />

      {/* Reassurance + payment offer, near the point of decision */}
      <CryptoBanner />
      <TrustBar />
    </main>
  );
}