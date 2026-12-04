"use client";

import Image from "next/image";
import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  memo,
} from "react";
import {
  Heart,
  X,
  Minus,
  Plus,
  Shield,
  Truck,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Tag,
  Package,
  MessageCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import CartIcon from "../../app/assets/svgs/cart-icon";
import { useStore } from "../../store";
import useUser from "../../hooks/useUser";

interface ProductDetailsCardProps {
  data: any;
  setOpen: (open: boolean) => void;
  location?: any;
  deviceInfo?: any;
}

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

const formatPrice = (price: number) =>
  price?.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const arrowBtn =
  "absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#FAF9F6]/15 bg-[#09090B]/70 text-[#FAF9F6] backdrop-blur-md transition-all duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#C8A45D] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100";

const ProductDetailsCard = memo(
  ({ data, setOpen, location, deviceInfo }: ProductDetailsCardProps) => {
    const [activeImage, setActiveImage] = useState(0);
    const [selectedVariant, setSelectedVariant] = useState<any>(
      data?.variants?.[0] ?? null
    );
    const [quantity, setQuantity] = useState(1);

    const router = useRouter();
    const { user } = useUser();

    const addToCart = useStore((s: any) => s.addToCart);
    const addToWishList = useStore((s: any) => s.addToWishList);
    const removeFromWishList = useStore((s: any) => s.removeFromWishList);

    const productId = data.id;
    const isWishlisted = useStore(
      useCallback(
        (s: any) => s.wishlist.some((item: any) => item.id === productId),
        [productId]
      )
    );
    const isInCart = useStore(
      useCallback(
        (s: any) => s.cart.some((item: any) => item.id === productId),
        [productId]
      )
    );

    const effectivePrice = useMemo(
      () => selectedVariant?.price ?? data?.salePrice,
      [selectedVariant, data?.salePrice]
    );

    const regularPrice = data?.price;
    const savings = useMemo(
      () =>
        regularPrice && regularPrice > effectivePrice
          ? regularPrice - effectivePrice
          : null,
      [regularPrice, effectivePrice]
    );

    const effectiveStock = useMemo(
      () => selectedVariant?.stock ?? data?.stock ?? 0,
      [selectedVariant, data?.stock]
    );

    const avgRating: number | null = useMemo(() => {
      if (!data?.reviews?.length) return null;
      const sum = data.reviews.reduce(
        (s: number, r: any) => s + (r.rating ?? 0),
        0
      );
      return sum / data.reviews.length;
    }, [data?.reviews]);

    const latestBatch = useMemo(() => {
      if (!data?.batches?.length) return null;
      return [...data.batches].sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0];
    }, [data?.batches]);

    const [estimatedDelivery] = useState(() => {
      const d = new Date();
      d.setDate(d.getDate() + 5);
      return d;
    });

    const productName = data?.name ?? "";

    const nextImage = useCallback(
      () => setActiveImage((prev) => (prev + 1) % (data?.images?.length || 1)),
      [data?.images?.length]
    );
    const prevImage = useCallback(
      () =>
        setActiveImage(
          (prev) =>
            (prev - 1 + (data?.images?.length || 1)) %
            (data?.images?.length || 1)
        ),
      [data?.images?.length]
    );

    const handleAddToCart = useCallback(() => {
      addToCart(
        { ...data, quantity, selectedVariant, salePrice: effectivePrice },
        user,
        location,
        deviceInfo
      );
    }, [data, quantity, selectedVariant, effectivePrice, user, location, deviceInfo, addToCart]);

    const handleWishlistToggle = useCallback(() => {
      if (isWishlisted) {
        removeFromWishList(data.id, user, location, deviceInfo);
      } else {
        addToWishList({ ...data, quantity }, user, location, deviceInfo);
      }
    }, [isWishlisted, data, quantity, user, location, deviceInfo, addToWishList, removeFromWishList]);

    const handleCheckout = useCallback(() => {
      handleAddToCart();
      setOpen(false);
      router.push("/cart");
    }, [handleAddToCart, setOpen, router]);

    const closeModal = useCallback(() => setOpen(false), [setOpen]);
    const stopPropagation = useCallback(
      (e: React.MouseEvent) => e.stopPropagation(),
      []
    );

    const handleSupportClick = useCallback(
      () =>
        router.push(
          `/support?productId=${data?.id}&productName=${encodeURIComponent(
            productName
          )}&price=${data?.salePrice ?? ""}`
        ),
      [router, data?.id, productName, data?.salePrice]
    );

    // Escape closes the dialog
    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [setOpen]);

    const imageCount = data?.images?.length ?? 0;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#09090B]/80 backdrop-blur-md"
        onClick={closeModal}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={productName || "Product details"}
          className="my-8 h-auto max-h-[90vh] w-[95%] overflow-y-auto border border-[#2B2823] bg-[#09090B] text-[#FAF9F6] shadow-2xl shadow-black/70 md:w-[85%] lg:w-[80%] xl:w-[70%] sm:rounded-sm"
          onClick={stopPropagation}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2B2823] bg-[#09090B] px-6 py-4">
            <p className="font-serif text-sm uppercase tracking-[0.18em]">
              Sashi<span className="text-[#C8A45D]">fits</span>
            </p>
            <button
              className="rounded-full p-2 text-[#FAF9F6]/70 transition-colors duration-300 hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:text-[#DFBE7A]"
              onClick={closeModal}
              aria-label="Close"
            >
              <X size={22} />
            </button>
          </div>

          <div className="p-6 md:p-10">
            <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
              {/* ── Left: images ── */}
              <div className="lg:w-1/2">
                <div className="group relative overflow-hidden border border-[#2B2823] bg-[#141417]">
                  <Image
                    src={data?.images?.[activeImage]?.url || "/placeholder-product.jpg"}
                    alt={data?.images?.[activeImage]?.alt || productName || "Product image"}
                    width={600}
                    height={600}
                    className="h-auto w-full object-contain p-4"
                    priority
                  />

                  {imageCount > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        className={`${arrowBtn} left-3`}
                        aria-label="Previous image"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        onClick={nextImage}
                        className={`${arrowBtn} right-3`}
                        aria-label="Next image"
                      >
                        <ChevronRight size={20} />
                      </button>
                      <div className="absolute bottom-3 right-3 border border-[#2B2823] bg-[#09090B]/70 px-2.5 py-1 text-[11px] tracking-[0.18em] text-[#FAF9F6]/80 backdrop-blur-md">
                        {activeImage + 1} / {imageCount}
                      </div>
                    </>
                  )}
                </div>

                {imageCount > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                    {data.images.map((image: any, index: number) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveImage(index)}
                        aria-label={`Show image ${index + 1}`}
                        aria-current={activeImage === index}
                        className={`flex-shrink-0 overflow-hidden border transition-colors duration-300 ${
                          activeImage === index
                            ? "border-[#C8A45D]"
                            : "border-[#2B2823] hover:border-[#C8A45D]/50"
                        }`}
                      >
                        <Image
                          src={image?.url}
                          alt={image?.alt || `Image ${index + 1}`}
                          width={80}
                          height={80}
                          className="h-20 w-20 object-cover"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Provenance file */}
                {latestBatch && (
                  <div className="mt-6 border border-[#2B2823] bg-[#141417] p-5">
                    <p className="mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8A45D]">
                      <Shield size={13} /> Provenance File
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-[#FAF9F6]/40">Reference No.</p>
                        <p className="mt-1 font-medium text-[#FAF9F6]">
                          {latestBatch.batchNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#FAF9F6]/40">Documented</p>
                        <p className="mt-1 text-[#FAF9F6]">
                          {new Date(latestBatch.manufacturedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {latestBatch.coaUrl && (
                      <a
                        href={latestBatch.coaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 border-b border-[#C8A45D]/50 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FAF9F6] transition-colors duration-300 hover:border-[#DFBE7A] hover:text-[#DFBE7A]"
                      >
                        View Certificate of Authenticity &rarr;
                      </a>
                    )}
                  </div>
                )}

                {data?.certificates?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {data.certificates.map((cert: any, i: number) => (
                      <a
                        key={cert.id}
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-[#C8A45D]/30 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#DFBE7A] transition-colors duration-300 hover:border-[#C8A45D] sm:rounded-sm"
                      >
                        <Shield size={12} /> Certificate {i + 1}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Right: details ── */}
              <div className="lg:w-1/2">
                {/* Concierge */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#2B2823] pb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C8A45D]/50 text-[#C8A45D]">
                      <MessageCircle size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#FAF9F6]">
                        Private Concierge
                      </p>
                      <p className="mt-1 text-xs text-[#FAF9F6]/50">Online 24/7</p>
                    </div>
                  </div>
                  <button
                    className="border border-[#2B2823] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FAF9F6] transition-colors duration-300 hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:outline-none focus-visible:border-[#C8A45D] sm:rounded-sm"
                    onClick={handleSupportClick}
                  >
                    Ask the Concierge
                  </button>
                </div>

                {data?.category?.title && (
                  <span className="mb-3 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
                    <Tag size={11} /> {data.category.title}
                  </span>
                )}

                <h2 className="mb-4 font-serif text-3xl font-normal leading-[1.12] tracking-tight md:text-4xl">
                  {productName}
                </h2>

                <p className="mb-5 font-light leading-relaxed text-[#E4E4E7]/70">
                  {data?.description}
                </p>

                {data?.sku && (
                  <p className="mb-5 inline-block border border-[#2B2823] px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#FAF9F6]/60 sm:rounded-sm">
                    <span className="text-[#FAF9F6]/35">SKU</span> {data.sku}
                  </p>
                )}

                {avgRating != null && (
                  <div className="mb-6">
                    <StarRow rating={avgRating} />
                    <p className="mt-1.5 text-xs text-[#FAF9F6]/40">
                      {data.reviews.length} review
                      {data.reviews.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                )}

                {/* Variants */}
                {data?.variants?.length > 0 && (
                  <div className="mb-7">
                    <p className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-[#FAF9F6]/80">
                      <Package size={13} className="text-[#C8A45D]" /> Choose Option
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {data.variants.map((variant: any) => {
                        const isSelected = selectedVariant?.id === variant.id;
                        return (
                          <button
                            key={variant.id}
                            onClick={() => setSelectedVariant(variant)}
                            aria-pressed={isSelected}
                            className={`flex flex-col items-start border px-4 py-3 text-sm transition-colors duration-300 sm:rounded-sm ${
                              isSelected
                                ? "border-[#C8A45D] bg-[#C8A45D]/10 text-[#DFBE7A]"
                                : "border-[#2B2823] text-[#FAF9F6]/85 hover:border-[#C8A45D]/50"
                            }`}
                          >
                            <span className="font-medium">
                              {variant.value}
                              {variant.unit ? ` ${variant.unit}` : ""}
                            </span>
                            <span
                              className={`mt-0.5 text-xs ${
                                isSelected ? "text-[#C8A45D]" : "text-[#FAF9F6]/45"
                              }`}
                            >
                              ${formatPrice(variant.price)}
                            </span>
                            {variant.stock <= 5 && (
                              <span className="mt-0.5 text-[10px] text-[#DFBE7A]">
                                {variant.stock} left
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Price */}
                <div className="mb-5 flex flex-wrap items-baseline gap-4">
                  <span className="font-serif text-4xl text-[#FAF9F6]">
                    ${formatPrice(effectivePrice)}
                  </span>
                  {savings && (
                    <>
                      <span className="text-lg text-[#FAF9F6]/40 line-through">
                        ${formatPrice(regularPrice)}
                      </span>
                      <span className="border border-[#C8A45D]/40 px-2.5 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#DFBE7A] sm:rounded-sm">
                        Save ${formatPrice(savings)}
                      </span>
                    </>
                  )}
                </div>

                {/* Stock */}
                <div className="mb-7 flex items-center gap-2 text-sm">
                  {effectiveStock > 0 ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C8A45D]" />
                      <span className="font-medium text-[#DFBE7A]">Available</span>
                      <span className="text-[#FAF9F6]/45">
                        ({effectiveStock} in stock)
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FAF9F6]/30" />
                      <span className="font-medium text-[#FAF9F6]/60">Currently unavailable</span>
                    </>
                  )}
                </div>

                {/* Quantity + actions */}
                <div className="mb-8 space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-[#2B2823] sm:rounded-sm">
                      <button
                        className="px-3.5 py-3 text-[#FAF9F6]/70 transition-colors hover:text-[#DFBE7A] disabled:opacity-40"
                        onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={15} />
                      </button>
                      <span className="w-12 text-center text-sm font-medium" aria-live="polite">
                        {quantity}
                      </span>
                      <button
                        className="px-3.5 py-3 text-[#FAF9F6]/70 transition-colors hover:text-[#DFBE7A]"
                        onClick={() => setQuantity((prev) => prev + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      className="border border-[#2B2823] p-3 transition-colors duration-300 hover:border-[#C8A45D] sm:rounded-sm"
                      onClick={handleWishlistToggle}
                      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                      aria-pressed={isWishlisted}
                    >
                      <Heart
                        size={20}
                        className={`transition-colors duration-300 ${
                          isWishlisted
                            ? "fill-[#C8A45D] text-[#C8A45D]"
                            : "text-[#FAF9F6]/70"
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={isInCart || effectiveStock === 0}
                    className={`flex w-full items-center justify-center gap-2.5 rounded-none px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 sm:rounded-sm ${
                      isInCart || effectiveStock === 0
                        ? "cursor-not-allowed border border-[#2B2823] text-[#FAF9F6]/40"
                        : "bg-[#C8A45D] text-[#09090B] hover:bg-[#DFBE7A]"
                    }`}
                  >
                    <CartIcon />
                    {isInCart ? "Added to Cart" : "Add to Cart"}
                  </button>

                  <button
                    onClick={handleCheckout}
                    disabled={effectiveStock === 0}
                    className={`w-full rounded-none border px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] transition-all duration-300 sm:rounded-sm ${
                      effectiveStock === 0
                        ? "cursor-not-allowed border-[#2B2823] text-[#FAF9F6]/40"
                        : "border-[#FAF9F6]/30 text-[#FAF9F6] hover:border-[#C8A45D] hover:text-[#DFBE7A]"
                    }`}
                  >
                    Proceed to Checkout &rarr;
                  </button>
                </div>

                {/* Delivery & policies */}
                <ul className="divide-y divide-[#2B2823] border border-[#2B2823] bg-[#141417] sm:rounded-sm">
                  {[
                    { icon: Truck, title: "Estimated Delivery", text: estimatedDelivery.toDateString() },
                    { icon: RotateCcw, title: "Easy Returns", text: "30-day return policy" },
                    { icon: Shield, title: "Secure Checkout", text: "100% secure payment" },
                  ].map(({ icon: Icon, title, text }) => (
                    <li key={title} className="flex items-center gap-4 p-4">
                      <Icon size={19} className="shrink-0 text-[#C8A45D]" />
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#FAF9F6]/85">
                          {title}
                        </p>
                        <p className="mt-1 text-sm text-[#FAF9F6]/50">{text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.data.id === next.data.id &&
    prev.setOpen === next.setOpen &&
    prev.location === next.location &&
    prev.deviceInfo === next.deviceInfo
);

ProductDetailsCard.displayName = "ProductDetailsCard";
export default ProductDetailsCard;