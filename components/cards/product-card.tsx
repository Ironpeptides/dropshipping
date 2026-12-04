"use client";

import Image from "next/image";
import Link from "next/link";
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  lazy,
  Suspense,
  memo,
} from "react";
import { Eye, Heart, Clock, Check, Info, Bitcoin, Gem } from "lucide-react";
import { useStore } from "../../store";
import useUser from "../../hooks/useUser";
import { useRouter } from "next/navigation";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProductOption {
  label: string;
  value: string;
  price?: number;
  originalVariant: any;
}

interface ProductCardProps {
  product: any;
  isEvent?: boolean;
  /** Only pass priority for a card that is genuinely the LCP element. */
  priority?: boolean;
  location?: any;
  deviceInfo?: any;
}

// ─── Shared countdown ticker (one interval for all event cards) ──────────────

type TickerCallback = () => void;
const tickerCallbacks = new Set<TickerCallback>();
let tickerHandle: ReturnType<typeof setInterval> | null = null;

function subscribeToTicker(cb: TickerCallback) {
  tickerCallbacks.add(cb);
  if (!tickerHandle) {
    tickerHandle = setInterval(() => {
      tickerCallbacks.forEach((fn) => fn());
    }, 60_000);
  }
  return () => {
    tickerCallbacks.delete(cb);
    if (tickerCallbacks.size === 0 && tickerHandle) {
      clearInterval(tickerHandle);
      tickerHandle = null;
    }
  };
}

function formatTimeLeft(endDate: string): string {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  return `${d}d ${h}h ${m}m`;
}

// ─── Lazy-loaded modals ───────────────────────────────────────────────────────

const OptionsModal = lazy(() => import("./options-modal"));
const ProductDetailsCard = lazy(() => import("./product-details.card"));

// ─── Static star row (pure SVG) ───────────────────────────────────────────────

const StarRow = memo(({ rating }: { rating: number }) => {
  const full = Math.round(rating);
  return (
    <svg
      width="74"
      height="12"
      viewBox="0 0 74 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      role="img"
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
});
StarRow.displayName = "StarRow";

// ─── Crypto tooltip ───────────────────────────────────────────────────────────

const PayramTooltip = memo(() => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleOutsideClick = useCallback((e: MouseEvent) => {
    if (ref.current && !ref.current.contains(e.target as Node)) {
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    document.addEventListener("mousedown", handleOutsideClick, { passive: true });
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open, handleOutsideClick]);

  return (
    <div ref={ref} className="relative inline-flex items-center">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Learn about crypto checkout"
        aria-expanded={open}
        className="text-[#C8A45D]/70 transition-colors hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:text-[#DFBE7A]"
      >
        <Info size={13} />
      </button>

      {open && (
        <div
          role="tooltip"
          className="absolute bottom-full right-0 z-50 mb-3 w-72 border border-[#2B2823] bg-[#09090B] p-4 text-left shadow-2xl shadow-black/60"
        >
          <div className="absolute -bottom-[6px] right-3 h-3 w-3 rotate-45 border-b border-r border-[#2B2823] bg-[#09090B]" />
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8A45D]">
            Why do I need to show ID the first time?
          </p>
          <p className="text-[11px] leading-relaxed text-[#FAF9F6]/60">
            Crypto purchases are final — unlike credit cards, they can't be charged back.{" "}
            <span className="font-medium text-[#FAF9F6]">Payram</span> does a{" "}
            <span className="font-medium text-[#DFBE7A]">one-time ID check</span> to confirm it's you.
          </p>
          <ul className="mt-3 space-y-1.5">
            {[
              "Takes about 30 seconds",
              "Only on your first purchase",
              "Payram handles it — we never see your ID",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-[11px] text-[#FAF9F6]/60">
                <Check size={11} className="mt-0.5 shrink-0 text-[#C8A45D]" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[10px] text-[#FAF9F6]/35">
            Same process used by Coinbase, Cash App, and every regulated crypto platform.
          </p>
        </div>
      )}
    </div>
  );
});
PayramTooltip.displayName = "PayramTooltip";

const CryptoStrip = memo(() => (
  <div className="mt-5 flex items-center gap-2.5 border-t border-[#2B2823] pt-4">
    <Bitcoin size={13} className="shrink-0 text-[#C8A45D]" />
    <p className="flex-1 text-[11px] font-light leading-snug text-[#FAF9F6]/50">
      Pay via Payram. One-time ID check on first purchase — 30 sec, then you're set forever.
    </p>
    <PayramTooltip />
  </div>
));
CryptoStrip.displayName = "CryptoStrip";

// ─── Shared class strings ─────────────────────────────────────────────────────

const overlayBtn =
  "flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF9F6]/15 bg-[#09090B]/70 text-[#FAF9F6] backdrop-blur-md transition-colors duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#C8A45D]";

const badgeBase =
  "px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] backdrop-blur-md";

// ─── Product card ─────────────────────────────────────────────────────────────

const ProductCard = memo(
  ({ product, isEvent = false, priority = false, location, deviceInfo }: ProductCardProps) => {
    const [timeLeft, setTimeLeft] = useState(() =>
      isEvent && product?.ending_date ? formatTimeLeft(product.ending_date) : ""
    );
    const [quickViewOpen, setQuickViewOpen] = useState(false);
    const [optionsOpen, setOptionsOpen] = useState(false);

    const router = useRouter();
    const { user } = useUser();

    const addToCart = useStore((s: any) => s.addToCart);
    const addToWishList = useStore((s: any) => s.addToWishList);
    const removeFromWishList = useStore((s: any) => s.removeFromWishList);

    const productId = product.id;
    const isWishlisted = useStore(
      useCallback((s: any) => s.wishlist.some((i: any) => i.id === productId), [productId])
    );
    const isInCart = useStore(
      useCallback((s: any) => s.cart.some((i: any) => i.id === productId), [productId])
    );

    useEffect(() => {
      if (!isEvent || !product?.ending_date) return;
      const tick = () => setTimeLeft(formatTimeLeft(product.ending_date));
      return subscribeToTicker(tick);
    }, [isEvent, product?.ending_date]);

    const isLowStock = product?.stock <= (product?.lowStock ?? 5);

    const avgRating: number = product?.reviews?.length
      ? product.reviews.reduce((s: number, r: any) => s + (r.rating ?? 0), 0) /
        product.reviews.length
      : 5;

    const productOptions: ProductOption[] = product?.variants?.length
      ? product.variants.map((v: any) => ({
          label: `${v.value}${v.unit ? " " + v.unit : ""}`,
          value: v.id,
          price: v.price,
          originalVariant: v,
        }))
      : [];

    const handleWishlistToggle = useCallback(() => {
      if (isWishlisted) {
        removeFromWishList(product.id, user, location, deviceInfo);
      } else {
        addToWishList({ ...product, quantity: 1 }, user, location, deviceInfo);
      }
    }, [isWishlisted, product, user, location, deviceInfo, addToWishList, removeFromWishList]);

    const handleAddToCart = useCallback(() => {
      if (isInCart) return;
      addToCart({ ...product, quantity: 1 }, user, location, deviceInfo);
    }, [isInCart, product, user, location, deviceInfo, addToCart]);

    const handleOptionConfirm = useCallback(
      (selected: ProductOption) => {
        addToCart(
          {
            ...product,
            quantity: 1,
            selectedVariant: { id: selected.value, ...selected.originalVariant },
            salePrice: selected.price ?? product.salePrice,
          },
          user,
          location,
          deviceInfo
        );
        setOptionsOpen(false);
      },
      [product, user, location, deviceInfo, addToCart]
    );

    const handleQuickView = useCallback(() => setQuickViewOpen((v) => !v), []);
    const handleOptionsOpen = useCallback(() => setOptionsOpen(true), []);
    const handleOptionsClose = useCallback(() => setOptionsOpen(false), []);

    const imageUrl: string | undefined = product?.images?.[0]?.url;
    const href = `/product/${product?.slug || ""}`;

    return (
      <>
        <article className="group relative w-full">
          {/* ── Image frame ── */}
          <div className="relative overflow-hidden border border-[#2B2823] bg-[#141417] transition-colors duration-500 group-hover:border-[#C8A45D]/40">
            {/* Badges */}
            <div className="absolute left-3 top-3 z-20 flex flex-col items-start gap-2">
              {isEvent && (
                <span className={`${badgeBase} bg-[#C8A45D] font-semibold text-[#09090B]`}>
                  Special Offer
                </span>
              )}
              {isLowStock && (
                <span className={`${badgeBase} border border-[#C8A45D]/50 bg-[#09090B]/60 text-[#DFBE7A]`}>
                  Limited Availability
                </span>
              )}
              {product?.isFeatured && !isEvent && (
                <span className={`${badgeBase} border border-[#FAF9F6]/20 bg-[#09090B]/60 text-[#FAF9F6]/80`}>
                  Featured
                </span>
              )}
            </div>

            {/* Overlay actions: hover-reveal on desktop, always visible on touch */}
            <div className="absolute right-3 top-3 z-20 flex translate-x-3 flex-col gap-2 opacity-0 transition-all duration-300 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100">
              <button
                onClick={handleWishlistToggle}
                className={overlayBtn}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={isWishlisted}
              >
                <Heart
                  size={17}
                  fill={isWishlisted ? "currentColor" : "transparent"}
                  className={isWishlisted ? "text-[#C8A45D]" : ""}
                />
              </button>
              <button onClick={handleQuickView} className={overlayBtn} aria-label="Quick view">
                <Eye size={17} />
              </button>
            </div>

            {/* Image: scale lives on the wrapper so it stays a GPU composite */}
            <Link
              href={href}
              className="relative block aspect-[4/5] overflow-hidden"
              tabIndex={-1}
              aria-label={`View ${product?.name}`}
            >
              <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={product?.name || "Product image"}
                    fill
                    sizes="(max-width: 640px) 82vw, (max-width: 1024px) 46vw, 31vw"
                    className="object-cover"
                    priority={priority}
                    fetchPriority={priority ? "high" : "auto"}
                    decoding="async"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Gem size={28} className="text-[#C8A45D]/40" />
                  </div>
                )}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/40 via-transparent to-transparent"
              />
            </Link>
          </div>

          {/* ── Details ── */}
          <div className="pt-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8A45D]">
              {product?.category?.title ?? "Uncategorized"}
            </p>

            <h3 className="mt-3 font-serif text-xl font-normal leading-snug tracking-tight text-[#FAF9F6]">
              <Link
                href={href}
                className="line-clamp-2 transition-colors duration-300 hover:text-[#DFBE7A] focus-visible:text-[#DFBE7A] focus-visible:outline-none"
              >
                {product?.name}
              </Link>
            </h3>

            <div className="mt-3 flex items-center justify-between gap-4">
              <StarRow rating={avgRating} />
              <p className="flex items-baseline gap-3">
                {product?.price > product?.salePrice && (
                  <span className="text-xs text-[#FAF9F6]/40 line-through">
                    ${product?.price?.toFixed(2)}
                  </span>
                )}
                <span className="font-serif text-lg text-[#FAF9F6]">
                  ${product?.salePrice?.toFixed(2)}
                </span>
              </p>
            </div>

            {isEvent && timeLeft && (
              <div className="mt-4 flex items-center gap-2 border border-[#C8A45D]/25 px-3 py-2">
                <Clock size={12} className="text-[#C8A45D]" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#DFBE7A]">
                  {timeLeft} remaining
                </span>
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <button
                onClick={handleAddToCart}
                disabled={isInCart}
                aria-label={isInCart ? "Already in cart" : "Add to cart"}
                className={`w-full rounded-none border px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A45D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] sm:rounded-sm ${
                  isInCart
                    ? "cursor-not-allowed border-[#2B2823] text-[#FAF9F6]/40"
                    : "border-[#C8A45D] text-[#C8A45D] hover:bg-[#C8A45D] hover:text-[#09090B]"
                }`}
              >
                {isInCart ? "In Your Bag" : "Add to Cart"}
              </button>

              {product?.variants?.length > 0 && (
                <button
                  onClick={handleOptionsOpen}
                  className="w-full border border-[#2B2823] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6]/85 transition-colors duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#C8A45D] sm:rounded-sm"
                >
                  Select option
                </button>
              )}

              <button
                onClick={() => router.push("/cart")}
                className="w-full pt-1 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#FAF9F6]/60 transition-colors duration-300 hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:text-[#DFBE7A]"
              >
                Proceed to checkout &rarr;
              </button>
            </div>

            <CryptoStrip />
          </div>

          {quickViewOpen && (
            <Suspense fallback={null}>
              <ProductDetailsCard data={product} setOpen={setQuickViewOpen} />
            </Suspense>
          )}
        </article>

        {optionsOpen && (
          <Suspense fallback={null}>
            <OptionsModal
              product={product}
              options={productOptions}
              onClose={handleOptionsClose}
              onConfirm={handleOptionConfirm}
            />
          </Suspense>
        )}
      </>
    );
  },
  (prev, next) =>
    prev.product.id === next.product.id &&
    prev.product.stock === next.product.stock &&
    prev.product.salePrice === next.product.salePrice &&
    prev.isEvent === next.isEvent &&
    prev.priority === next.priority
);

ProductCard.displayName = "ProductCard";
export default ProductCard;