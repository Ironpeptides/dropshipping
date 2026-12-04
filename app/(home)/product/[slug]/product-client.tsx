// app/product/[slug]/product-client.tsx
"use client";

/**
 * Sashifits dark luxury product page.
 *
 * UI-only redesign. Cart, wishlist, variant, quantity, tracking, tab and
 * navigation logic are unchanged. Notes:
 *  - Fixes dark-on-dark text (title, price, quantity, table cells, related
 *    cards, back button hover) that was using #09090B on a black background.
 *  - Peptide content removed: purity badge, CAS / formula / weight / purity
 *    rows, storage row, "Research Use Only" box, and the "third-party tested
 *    for purity & potency" line. The optional fields stay in the interfaces.
 *  - Local gold StarRow replaces <Ratings /> so stars match the theme.
 *  - Adds Product JSON-LD. Remove it if your page.tsx already emits one.
 *  - Related-product cards use the .sf-reveal class from luxury-motion.css.
 */

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Heart,
  ChevronLeft,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  Gem,
} from "lucide-react";
import { useStore } from "@/store";
import useUser from "@/hooks/useUser";
import useLocationTracking from "@/hooks/useLocationTracking";
import useDeviceTracking from "@/hooks/useDeviceTracking";

interface ProductVariant {
  id: string;
  name: string;
  value: string;
  unit: string;
  price: number | null;
  stock: number;
  sku: string;
}

interface ProductImage {
  url: string;
  alt?: string;
}

interface ProductCategory {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
}

interface ProductReview {
  id: string;
  rating: number;
  comment: string;
  userId: string;
  productId: string;
  createdAt: Date;
  userName?: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | null;
  salePrice: number | null;
  stock: number;
  categoryId?: string | null;
  category: ProductCategory | null;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews: ProductReview[];
  purity?: string | number | null;
  casNumber?: string | null;
  molecularFormula?: string | null;
  molecularWeight?: string | null;
}

interface ProductClientProps {
  product: Product;
  relatedProducts: Product[];
}

// ─── Gold star row (pure SVG) ────────────────────────────────────────────────

function StarRow({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <svg
      width="74"
      height="12"
      viewBox="0 0 74 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[0, 15, 30, 45, 60].map((x, i) => (
        <path
          key={x}
          d="M6 0l1.47 4.51H12l-3.85 2.8 1.47 4.51L6 9.25l-3.62 2.57 1.47-4.51L0 4.51h4.53L6 0z"
          transform={`translate(${x}, 0)`}
          fill={i < full ? "#C8A45D" : "#2B2823"}
        />
      ))}
    </svg>
  );
}

const eyebrow =
  "text-[11px] font-medium uppercase tracking-[0.28em] text-[#C8A45D]";

export function ProductClient({ product, relatedProducts }: ProductClientProps) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "specifications" | "reviews">("description");

  const location = useLocationTracking();
  const deviceInfo = useDeviceTracking();
  const addToCart = useStore((state: any) => state.addToCart);
  const addToWishList = useStore((state: any) => state.addToWishList);
  const removeFromWishList = useStore((state: any) => state.removeFromWishList);
  const wishlist = useStore((state: any) => state.wishlist);
  const cart = useStore((state: any) => state.cart);
  const { user } = useUser();

  // Check if product is in wishlist
  useEffect(() => {
    setIsWishlisted(wishlist.some((item: any) => item.id === product.id));
  }, [wishlist, product.id]);

  // Check if product is in cart
  const isInCart = cart.some((item: any) => {
    if (selectedVariant) {
      return item.id === product.id && item.selectedVariant?.id === selectedVariant.id;
    }
    return item.id === product.id && !item.selectedVariant;
  });

  const currentPrice = selectedVariant?.price ?? product.salePrice ?? 0;
  const originalPrice = product.price ?? 0;
  const hasDiscount = originalPrice > currentPrice;

  // Stock check
  const currentStock = selectedVariant?.stock ?? product.stock;
  const isLowStock = currentStock <= 5;
  const isOutOfStock = currentStock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addToCart(
      {
        ...product,
        quantity,
        selectedVariant: selectedVariant
          ? {
              id: selectedVariant.id,
              value: selectedVariant.value,
              unit: selectedVariant.unit,
              price: selectedVariant.price,
            }
          : null,
        salePrice: currentPrice,
      },
      user,
      location,
      deviceInfo
    );
  };

  const handleWishlist = () => {
    if (isWishlisted) {
      removeFromWishList(product.id, user, location, deviceInfo);
    } else {
      addToWishList({ ...product, quantity: 1 }, user, location, deviceInfo);
    }
  };

  const updateQuantity = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= currentStock) {
      setQuantity(newQuantity);
    }
  };

  // Calculate average rating
  const averageRating = product.reviews?.length
    ? product.reviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / product.reviews.length
    : 0;

  // Structured data for search engines
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    ...(product.images?.length ? { image: product.images.map((i) => i.url) } : {}),
    ...(product.category?.title ? { category: product.category.title } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: currentPrice.toFixed(2),
      availability: isOutOfStock
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.reviews?.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: averageRating.toFixed(1),
            reviewCount: product.reviews.length,
          },
        }
      : {}),
  };

  const tabs: { id: typeof activeTab; label: string }[] = [
    { id: "description", label: "The Piece" },
    { id: "specifications", label: "Details" },
    { id: "reviews", label: `Reviews (${product.reviews?.length || 0})` },
  ];

  const specRows: { label: string; value: string }[] = [
    { label: "Piece", value: product.name },
    ...(product.category?.title ? [{ label: "Category", value: product.category.title }] : []),
    ...(selectedVariant
      ? [
          { label: "Option", value: `${selectedVariant.value} ${selectedVariant.unit}`.trim() },
          ...(selectedVariant.sku ? [{ label: "SKU", value: selectedVariant.sku }] : []),
        ]
      : []),
    { label: "Authentication", value: "Inspected in-house, with certificate of provenance" },
    { label: "Delivery", value: "Insured worldwide courier" },
    { label: "Returns", value: "14-day guarantee on damaged or incorrect items" },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] pb-24 pt-10 text-[#FAF9F6] lg:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Breadcrumb + back */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.18em]">
            <ol className="flex flex-wrap items-center gap-2 text-[#FAF9F6]/50">
              <li>
                <Link href="/" className="transition-colors hover:text-[#DFBE7A]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#C8A45D]/60">/</li>
              <li>
                <Link
                  href={`/category/${product.category?.slug}`}
                  className="transition-colors hover:text-[#DFBE7A]"
                >
                  {product.category?.title}
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#C8A45D]/60">/</li>
              <li aria-current="page" className="text-[#FAF9F6]/85">
                {product.name}
              </li>
            </ol>
          </nav>

          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#FAF9F6]/60 transition-colors hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:text-[#DFBE7A]"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        </div>

        {/* Product main */}
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Gallery — sticky on desktop */}
          <div className="space-y-5 lg:sticky lg:top-36 lg:self-start">
            <div className="group relative aspect-[4/5] overflow-hidden border border-[#2B2823] bg-[#141417]">
              <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none">
                <Image
                  src={product.images?.[selectedImage]?.url || "/images/placeholder.jpg"}
                  alt={product.images?.[selectedImage]?.alt || product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              </div>

              {hasDiscount && (
                <div className="absolute left-4 top-4 bg-[#C8A45D] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#09090B]">
                  Save ${(originalPrice - currentPrice).toFixed(2)}
                </div>
              )}
              {isLowStock && !isOutOfStock && (
                <div className="absolute right-4 top-4 border border-[#C8A45D]/50 bg-[#09090B]/70 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#DFBE7A] backdrop-blur-md">
                  Limited Availability
                </div>
              )}
              {isOutOfStock && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#09090B]/75">
                  <span className="font-serif text-xl uppercase tracking-[0.2em] text-[#FAF9F6]">
                    Currently Unavailable
                  </span>
                </div>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    aria-current={selectedImage === idx}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden border transition-colors duration-300 ${
                      selectedImage === idx
                        ? "border-[#C8A45D]"
                        : "border-[#2B2823] hover:border-[#C8A45D]/50"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt || ""}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="space-y-8">
            <div>
              <Link
                href={`/category/${product.category?.slug}`}
                className={`${eyebrow} transition-colors hover:text-[#DFBE7A]`}
              >
                {product.category?.title}
              </Link>

              <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#FAF9F6] md:text-5xl">
                {product.name}
              </h1>

              <div className="mt-5 flex items-center gap-3">
                <StarRow rating={averageRating} />
                <span className="text-xs text-[#FAF9F6]/50">
                  ({product.reviews?.length || 0} reviews)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-baseline gap-4 border-y border-[#2B2823] py-6">
              <span className="font-serif text-4xl text-[#FAF9F6]">
                ${currentPrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-[#FAF9F6]/40 line-through">
                    ${originalPrice.toFixed(2)}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#DFBE7A]">
                    {Math.round(((originalPrice - currentPrice) / originalPrice) * 100)}% off
                  </span>
                </>
              )}
            </div>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#FAF9F6]/80">
                  Select Option
                </p>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => {
                        setSelectedVariant(variant);
                        setQuantity(1);
                      }}
                      aria-pressed={selectedVariant?.id === variant.id}
                      className={`border px-5 py-3 text-sm transition-colors duration-300 sm:rounded-sm ${
                        selectedVariant?.id === variant.id
                          ? "border-[#C8A45D] bg-[#C8A45D]/10 text-[#DFBE7A]"
                          : "border-[#2B2823] text-[#FAF9F6]/85 hover:border-[#C8A45D]/50"
                      } ${variant.stock <= 0 ? "cursor-not-allowed opacity-40" : ""}`}
                      disabled={variant.stock <= 0}
                    >
                      {variant.value} {variant.unit}
                      {variant.price != null && variant.price !== product.salePrice && (
                        <span className="ml-2 text-xs text-[#C8A45D]">
                          ${variant.price.toFixed(2)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {!isOutOfStock && (
              <div className="space-y-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#FAF9F6]/80">
                  Quantity
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-[#2B2823] sm:rounded-sm">
                    <button
                      onClick={() => updateQuantity(-1)}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="px-4 py-3 text-[#FAF9F6]/70 transition-colors hover:text-[#DFBE7A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="w-12 text-center text-sm font-medium" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(1)}
                      disabled={quantity >= currentStock}
                      aria-label="Increase quantity"
                      className="px-4 py-3 text-[#FAF9F6]/70 transition-colors hover:text-[#DFBE7A] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                  <span className="text-xs text-[#FAF9F6]/45">
                    {currentStock} available
                  </span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || isInCart}
                className={`flex w-full items-center justify-center gap-3 rounded-none px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:rounded-sm ${
                  isOutOfStock || isInCart
                    ? "cursor-not-allowed border border-[#2B2823] text-[#FAF9F6]/40"
                    : "bg-[#C8A45D] text-[#09090B] hover:bg-[#DFBE7A]"
                }`}
              >
                <ShoppingBag size={17} />
                {isOutOfStock ? "Unavailable" : isInCart ? "In Your Cart" : "Add to Cart"}
              </button>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push("/cart")}
                  className="flex-1 rounded-none border border-[#FAF9F6]/30 px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6] transition-all duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#C8A45D] sm:rounded-sm"
                >
                  Checkout
                </button>
                <button
                  onClick={handleWishlist}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={isWishlisted}
                  className="border border-[#2B2823] px-5 transition-colors duration-300 hover:border-[#C8A45D] focus-visible:outline-none focus-visible:border-[#C8A45D] sm:rounded-sm"
                >
                  <Heart
                    size={19}
                    fill={isWishlisted ? "currentColor" : "transparent"}
                    className={isWishlisted ? "text-[#C8A45D]" : "text-[#FAF9F6]/70"}
                  />
                </button>
              </div>
            </div>

            {/* Assurances */}
            <ul className="divide-y divide-[#2B2823] border border-[#2B2823] bg-[#141417] sm:rounded-sm">
              {[
                { icon: Truck, text: "Complimentary insured worldwide shipping on orders $500+" },
                { icon: ShieldCheck, text: "Authenticated in-house, delivered with full provenance" },
                { icon: RotateCcw, text: "14-day guarantee on damaged or incorrect items" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-4 px-5 py-4">
                  <Icon size={18} className="shrink-0 text-[#C8A45D]" />
                  <span className="text-sm font-light text-[#FAF9F6]/75">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tabs */}
        <section className="mt-24 border-t border-[#2B2823] pt-12 lg:mt-32">
          <div role="tablist" aria-label="Product information" className="flex gap-8 overflow-x-auto border-b border-[#2B2823]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px shrink-0 border-b pb-4 text-xs font-medium uppercase tracking-[0.22em] transition-colors duration-300 focus-visible:outline-none ${
                  activeTab === tab.id
                    ? "border-[#C8A45D] text-[#C8A45D]"
                    : "border-transparent text-[#FAF9F6]/50 hover:text-[#DFBE7A]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            className="max-w-3xl py-10"
          >
            {activeTab === "description" && (
              <div>
                <p className="whitespace-pre-wrap text-base font-light leading-[1.85] text-[#E4E4E7]/80">
                  {product.description}
                </p>
                <div className="mt-10 border border-[#2B2823] bg-[#141417] p-5 sm:rounded-sm">
                  <p className={eyebrow}>Authenticity Guarantee</p>
                  <p className="mt-3 text-sm font-light leading-relaxed text-[#FAF9F6]/60">
                    Every piece is inspected by our specialists before dispatch and
                    ships with documented provenance. Sashifits is an independent
                    reseller and is not affiliated with the houses whose pieces we sell.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "specifications" && (
              <dl className="divide-y divide-[#2B2823] border-y border-[#2B2823]">
                {specRows.map((row) => (
                  <div key={row.label} className="grid grid-cols-3 gap-4 py-4">
                    <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/45">
                      {row.label}
                    </dt>
                    <dd className="col-span-2 text-sm text-[#FAF9F6]/90">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-8">
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((review, idx) => (
                    <div key={idx} className="border-b border-[#2B2823] pb-8">
                      <div className="mb-3 flex items-center gap-4">
                        <StarRow rating={review.rating} />
                        <span className="text-xs uppercase tracking-[0.18em] text-[#FAF9F6]/45">
                          {review.userName}
                        </span>
                      </div>
                      <p className="text-sm font-light leading-relaxed text-[#FAF9F6]/80">
                        {review.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#FAF9F6]/50">
                    No reviews yet. Be the first to review this piece.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Related products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-24 border-t border-[#2B2823] pt-20 lg:mt-32 lg:pt-28">
            <p className={`${eyebrow} flex items-center gap-4`}>
              <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
              You may also admire
            </p>
            <h2
              id="related-heading"
              className="mb-14 mt-6 font-serif text-3xl font-normal tracking-tight sm:text-4xl"
            >
              Related <span className="italic text-[#DFBE7A]">pieces</span>
            </h2>

            <div className="grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-4 lg:gap-x-8">
              {relatedProducts.map((relatedProduct) => {
                const relImg = relatedProduct.images?.[0]?.url;
                return (
                  <Link
                    key={relatedProduct.id}
                    href={`/product/${relatedProduct.slug}`}
                    className="sf-reveal group block"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden border border-[#2B2823] bg-[#141417] transition-colors duration-500 group-hover:border-[#C8A45D]/40">
                      <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none">
                        {relImg ? (
                          <Image
                            src={relImg}
                            alt={relatedProduct.name}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Gem size={24} className="text-[#C8A45D]/40" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="pt-5">
                      <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#C8A45D]">
                        {relatedProduct.category?.title}
                      </p>
                      <h3 className="mt-2 line-clamp-2 font-serif text-lg leading-snug text-[#FAF9F6] transition-colors duration-300 group-hover:text-[#DFBE7A]">
                        {relatedProduct.name}
                      </h3>
                      <p className="mt-2 font-serif text-base text-[#FAF9F6]/85">
                        ${relatedProduct.salePrice?.toFixed(2)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}