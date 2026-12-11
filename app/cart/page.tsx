"use client";

/**
 * app/cart/page.tsx — Sashifit luxury shopping bag
 *
 * UI redesign + copy change. Behaviour is unchanged EXCEPT:
 *  - Removed: the "18+" and "not for human consumption" confirmations, the
 *    updateCompliance() API call and its debounce, and the bulk-vial discount
 *    banners / ?reason=add_more_vials toast (peptide-specific).
 *  - termsAccepted is now sent as `true` because placing the order is the
 *    acceptance (a notice with links to Terms and Refund Policy sits under the
 *    button). Confirm with your lawyer, and that createOrder does not rely on
 *    an explicit checkbox.
 *  - discountAmount is now DERIVED from the applied coupon and the current
 *    subtotal, so a percentage coupon updates when quantities change (before,
 *    it kept the amount from the moment it was applied).
 *  - placeOrder now checks createdOrder.id BEFORE using it in the PATCH call.
 *  - A Country field was added to the address form (it silently defaulted to
 *    "USA" with no way to change it, which doesn't suit worldwide shipping).
 *  - The free-shipping progress bar is display-only (threshold below).
 */

import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Loader2, Trash2, ShoppingBag, ArrowRight, CreditCard, Tag, X, ShieldCheck,
  Truck, Lock, Plus, Minus, AlertCircle, Package, Check,
} from "lucide-react";
import { toast } from "sonner";

import useUser from "../../hooks/useUser";
import useLocationTracking from "../../hooks/useLocationTracking";
import useDeviceTracking from "../../hooks/useDeviceTracking";
import { useStore } from "../../store";
import { createOrder } from "@/actions/orders";
import { getShippingAddresses, createShippingAddress } from "@/actions/shipping";
import { validateCoupon } from "@/actions/coupons";

/* ------------------------------------------------------------------ */
/*  Config & types                                                     */
/* ------------------------------------------------------------------ */

// Matches the announcement bar ("complimentary insured shipping on orders $500+").
// Display only: make sure checkout actually honours it.
const FREE_SHIPPING_THRESHOLD = 500;

interface Address {
  id: string;
  fullName: string;
  phone: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  isDefault: boolean;
  userId?: string;
  createdAt?: Date;
}

type AddressForm = {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

const EMPTY_ADDRESS: AddressForm = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "USA",
};

const ADDRESS_FIELDS: {
  key: keyof AddressForm;
  label: string;
  required?: boolean;
  autoComplete: string;
  type?: string;
  full?: boolean;
}[] = [
  { key: "fullName", label: "Full name", required: true, autoComplete: "name", full: true },
  { key: "phone", label: "Phone", autoComplete: "tel", type: "tel", full: true },
  { key: "addressLine1", label: "Address line 1", required: true, autoComplete: "address-line1", full: true },
  { key: "addressLine2", label: "Address line 2", autoComplete: "address-line2", full: true },
  { key: "city", label: "City", required: true, autoComplete: "address-level2" },
  { key: "state", label: "State / region", autoComplete: "address-level1" },
  { key: "postalCode", label: "Postal code", required: true, autoComplete: "postal-code" },
  { key: "country", label: "Country", required: true, autoComplete: "country-name" },
];

type ValidationError = { key: "empty" | "address"; message: string };

/* ------------------------------------------------------------------ */
/*  Shared styles                                                      */
/* ------------------------------------------------------------------ */

const eyebrow = "text-[11px] font-medium uppercase tracking-[0.28em] text-[#C8A45D]";
const labelCls = "mb-3 block text-[11px] font-medium uppercase tracking-[0.24em] text-[#FAF9F6]/70";
const inputCls =
  "h-12 w-full border border-[#2B2823] bg-[#09090B] px-4 text-base text-[#FAF9F6] placeholder:text-[#FAF9F6]/35 " +
  "transition-colors focus:border-[#C8A45D] focus:outline-none focus:ring-1 focus:ring-[#C8A45D]/30 disabled:opacity-60 sm:text-sm sm:rounded-sm";

const money = (n: number) => `$${n.toFixed(2)}`;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function CartPage() {
  const router = useRouter();
  const { user } = useUser();
  const location = useLocationTracking();
  const deviceInfo = useDeviceTracking();

  // Store (actions are stable references)
  const cart = useStore((s: any) => s.cart);
  const removeFromCart = useStore((s: any) => s.removeFromCart);
  const clearCart = useStore((s: any) => s.clearCart);
  const updateCartItem = useStore((s: any) => s.updateCartItem);

  // Local state
  const [loading, setLoading] = useState(false); // placing the order
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("online");

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState<AddressForm>({ ...EMPTY_ADDRESS });

  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [showValidationSummary, setShowValidationSummary] = useState(false);

  const summaryRef = useRef<HTMLDivElement>(null);
  const addressSectionRef = useRef<HTMLDivElement>(null);

  /* ---------------------------- Derived values ---------------------------- */

  const subtotal = useMemo(
    () =>
      cart.reduce((sum: number, item: any) => {
        const unit = item?.selectedVariant?.price ?? item?.salePrice ?? 0;
        return sum + (item.quantity ?? 1) * unit;
      }, 0),
    [cart]
  );

  // Derived from the coupon + current subtotal so it never goes stale.
  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const raw =
      appliedCoupon.discountType === "PERCENTAGE"
        ? Math.min((subtotal * appliedCoupon.discountValue) / 100, appliedCoupon.maxDiscount ?? Infinity)
        : appliedCoupon.discountValue;
    return Math.max(0, Math.min(raw, subtotal));
  }, [appliedCoupon, subtotal]);

  const total = Math.max(0, subtotal - discountAmount);
  const itemCount = cart.reduce((n: number, i: any) => n + (i.quantity ?? 1), 0);
  const shippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const shippingProgress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);
  const freeShipping = shippingRemaining === 0;
  const addressError = validationErrors.some((e) => e.key === "address");

  /* ------------------------------ Addresses ------------------------------ */

  const fetchShippingAddresses = useCallback(async () => {
    if (!user?.id) return;
    try {
      const fetched: Address[] = await getShippingAddresses(user.id);
      setAddresses(fetched);
      if (fetched.length > 0) {
        setSelectedAddressId((prev) => {
          if (prev) return prev;
          const def = fetched.find((a) => a.isDefault);
          return def ? def.id : fetched[0].id;
        });
      }
    } catch {
      toast.error("Failed to load delivery addresses");
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) fetchShippingAddresses();
  }, [user?.id, fetchShippingAddresses]);

  const handleAddNewAddress = useCallback(async () => {
    const { fullName, addressLine1, city, postalCode, country } = newAddress;
    if (!fullName || !addressLine1 || !city || !postalCode || !country) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!user?.id) return;
    try {
      await createShippingAddress({
        ...newAddress,
        userId: user.id,
        isDefault: addresses.length === 0,
      });
      toast.success("Address added");
      await fetchShippingAddresses();
      setShowAddressForm(false);
      setNewAddress({ ...EMPTY_ADDRESS });
    } catch {
      toast.error("Failed to add address");
    }
  }, [newAddress, user?.id, addresses.length, fetchShippingAddresses]);

  /* ------------------------------- Coupons ------------------------------- */

  const applyCoupon = useCallback(async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a promotional code");
      return;
    }
    setCouponLoading(true);
    try {
      const validation = await validateCoupon(couponCode, subtotal);
      if (!validation.isValid || !validation.coupon) {
        setCouponError(validation.message || "Invalid promotional code");
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon(validation.coupon);
      setCouponError("");
      toast.success(`Code "${couponCode}" applied`);
    } catch {
      setCouponError("We couldn't validate that code");
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  }, [couponCode, subtotal]);

  const removeCoupon = useCallback(() => {
    setCouponCode("");
    setCouponError("");
    setAppliedCoupon(null);
    toast.success("Code removed");
  }, []);

  /* ------------------------------ Quantities ----------------------------- */

  const decreaseQuantity = useCallback(
    (id: string) => {
      if (typeof updateCartItem === "function") {
        const item = cart.find((i: any) => i.id === id);
        if (item && (item.quantity ?? 1) > 1) updateCartItem(id, { quantity: item.quantity - 1 });
      } else {
        useStore.setState((state: any) => ({
          cart: state.cart.map((item: any) =>
            item.id === id && (item.quantity ?? 1) > 1 ? { ...item, quantity: item.quantity - 1 } : item
          ),
        }));
      }
    },
    [cart, updateCartItem]
  );

  const increaseQuantity = useCallback(
    (id: string) => {
      if (typeof updateCartItem === "function") {
        const item = cart.find((i: any) => i.id === id);
        if (item) updateCartItem(id, { quantity: (item.quantity ?? 1) + 1 });
      } else {
        useStore.setState((state: any) => ({
          cart: state.cart.map((item: any) =>
            item.id === id ? { ...item, quantity: (item.quantity ?? 1) + 1 } : item
          ),
        }));
      }
    },
    [cart, updateCartItem]
  );

  const removeItem = useCallback(
    (id: string) => {
      removeFromCart(id, user, location, deviceInfo);
      toast.success("Removed from your bag");
    },
    [removeFromCart, user, location, deviceInfo]
  );

  /* ------------------------------ Place order ----------------------------- */

  const placeOrder = useCallback(async () => {
    if (!user) return router.push("/login");
    if (cart.length === 0) {
      toast.error("Your bag is empty.");
      return;
    }

    setLoading(true);
    try {
      const sessionCart = cart.map((item: any) => ({
        id: item.id,
        title: item.name,
        quantity: item.quantity || 1,
        sale_price: item?.selectedVariant?.price ?? item?.salePrice ?? 0,
        selectedOptions: item?.selectedVariant
          ? {
              variant: item.selectedVariant.value.includes(item.selectedVariant.unit)
                ? item.selectedVariant.value
                : `${item.selectedVariant.value}${item.selectedVariant.unit ? ` ${item.selectedVariant.unit}` : ""}`,
              variantId: item.selectedVariant.id,
            }
          : undefined,
        selectedVariant: item?.selectedVariant || undefined,
      }));

      const sessionRes = await fetch("/api/order/create-payment-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart: sessionCart,
          selectedAddressId,
          coupon: appliedCoupon ? { code: appliedCoupon.code, discountAmount } : null,
        }),
      });

      if (!sessionRes.ok) {
        const err = await sessionRes.json();
        throw new Error(err.error || "Failed to create payment session");
      }

      const { sessionId } = await sessionRes.json();

      const orderItems = cart.map((item: any) => {
        const unitPrice = item?.selectedVariant?.price ?? item?.salePrice ?? 0;
        return {
          productId: item.id,
          productName: item.name,
          productImage: item.images?.[0]?.url || null,
          variantInfo: item?.selectedVariant
            ? `${item.selectedVariant.value}${item.selectedVariant.unit ? ` ${item.selectedVariant.unit}` : ""}`
            : item?.selectedOption?.label || "",
          quantity: item.quantity || 1,
          price: unitPrice,
          subTotal: unitPrice * (item.quantity || 1),
        };
      });

      const createdOrder = await createOrder({
        userId: user.id,
        items: orderItems,
        subtotal,
        discountAmount,
        totalAmount: total,
        couponCode: appliedCoupon?.code || null,
        shippingAddressId: selectedAddressId,
        paymentMethod: paymentMethod === "online" ? "stripe" : "cod",
        termsAccepted: true, // acceptance by placing the order (see notice under the button)
        orderStatus: "PENDING",
        paymentStatus: "UNPAID",
        paymentSessionId: sessionId,
        metadata: {
          location,
          deviceInfo,
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        },
      });

      if (!createdOrder?.id) throw new Error("Failed to create order");

      await fetch("/api/order/create-payment-session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, orderId: createdOrder.id }),
      });

      clearCart(user, location, deviceInfo);
      toast.success("Order placed successfully");

      router.push(
        paymentMethod === "cod"
          ? `/payment-success?orderId=${createdOrder.id}`
          : `/checkout?orderId=${createdOrder.id}&sessionId=${sessionId}`
      );
    } catch (error: any) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [
    user, cart, selectedAddressId, appliedCoupon, discountAmount, subtotal, total,
    paymentMethod, location, deviceInfo, router, clearCart,
  ]);

  /* ------------------------------- Validation ----------------------------- */
  // Returns the errors directly so the handler never reads stale state.
  const validateForm = useCallback((): ValidationError[] => {
    const errors: ValidationError[] = [];
    if (cart.length === 0) errors.push({ key: "empty", message: "Your bag is empty" });
    if (addresses.length === 0) errors.push({ key: "address", message: "Please add a delivery address" });
    else if (!selectedAddressId) errors.push({ key: "address", message: "Please select a delivery address" });
    return errors;
  }, [cart.length, addresses.length, selectedAddressId]);

  const handleProceedToCheckout = useCallback(() => {
    const errors = validateForm();
    setValidationErrors(errors);

    if (errors.length > 0) {
      setShowValidationSummary(true);
      toast.error(errors[0].message, {
        description: errors.length > 1 ? `And ${errors.length - 1} more to resolve` : undefined,
        duration: 5000,
      });
      setTimeout(() => {
        const target = errors.some((e) => e.key === "address") ? addressSectionRef : summaryRef;
        target.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 300);
      return;
    }
    placeOrder();
  }, [validateForm, placeOrder]);

  /* ================================ RENDER ================================ */

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-6 pb-28 pt-12 lg:px-8 lg:pb-24 lg:pt-16">
        {/* Header */}
        <header className="mb-12 lg:mb-16">
          <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.18em] text-[#FAF9F6]/50">
            <ol className="flex items-center gap-2">
              <li><Link href="/" className="transition-colors hover:text-[#DFBE7A]">Home</Link></li>
              <li aria-hidden="true" className="text-[#C8A45D]/60">/</li>
              <li aria-current="page" className="text-[#FAF9F6]/85">Bag</li>
            </ol>
          </nav>
          <p className={`${eyebrow} mt-8 flex items-center gap-4`}>
            <span aria-hidden="true" className="h-px w-10 bg-[#C8A45D]/60" />
            Your Selection
          </p>
          <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-tight sm:text-5xl">
            Shopping <span className="italic text-[#DFBE7A]">Bag</span>
          </h1>
        </header>

        {cart.length === 0 ? (
          /* ------------------------------ Empty ------------------------------ */
          <div className="flex flex-col items-center border border-[#2B2823] bg-[#141417] px-6 py-24 text-center sm:rounded-sm">
            <ShoppingBag size={36} strokeWidth={1.25} className="text-[#C8A45D]" />
            <h2 className="mt-8 font-serif text-3xl font-normal">Your bag is empty</h2>
            <p className="mt-3 max-w-sm text-sm font-light leading-relaxed text-[#FAF9F6]/60">
              Discover authenticated watches, designer bags and runway pieces, each delivered with full provenance.
            </p>
            <Link
              href="/products"
              className="mt-10 inline-flex items-center gap-3 bg-[#C8A45D] px-9 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-colors duration-300 hover:bg-[#DFBE7A] sm:rounded-sm"
            >
              Explore the Collection <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* ------------------------------ Items ------------------------------ */}
            <section aria-labelledby="bag-items" className="lg:col-span-7 xl:col-span-8">
              <div className="mb-2 flex items-baseline justify-between border-b border-[#2B2823] pb-4">
                <h2 id="bag-items" className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#FAF9F6]/70">
                  {itemCount} piece{itemCount === 1 ? "" : "s"}
                </h2>
                <p className="text-sm text-[#FAF9F6]/60">
                  Subtotal <span className="font-serif text-lg text-[#FAF9F6]">{money(subtotal)}</span>
                </p>
              </div>

              <ul className="divide-y divide-[#2B2823]">
                {cart.map((item: any) => {
                  const unit = item?.selectedVariant?.price ?? item?.salePrice ?? 0;
                  const qty = item?.quantity ?? 1;
                  return (
                    <li key={item.id} className="flex gap-5 py-7 sm:gap-8">
                      <Link
                        href={`/product/${item?.slug || ""}`}
                        className="relative block h-32 w-24 shrink-0 overflow-hidden border border-[#2B2823] bg-[#141417] sm:h-44 sm:w-36"
                        aria-label={`View ${item?.name}`}
                      >
                        <Image
                          src={item?.images?.[0]?.url || "/placeholder.jpg"}
                          alt={item?.name || "Product image"}
                          fill
                          sizes="(min-width: 640px) 144px, 96px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            {item?.category?.title && (
                              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#C8A45D]">
                                {item.category.title}
                              </p>
                            )}
                            <h3 className="mt-2 line-clamp-2 font-serif text-lg leading-snug text-[#FAF9F6] sm:text-xl">
                              {item?.name}
                            </h3>
                            {item?.selectedVariant && (
                              <span className="mt-3 inline-flex items-center gap-1.5 border border-[#C8A45D]/30 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#DFBE7A] sm:rounded-sm">
                                <Package size={10} />
                                {item.selectedVariant.value}
                                {item.selectedVariant.unit ? ` ${item.selectedVariant.unit}` : ""}
                              </span>
                            )}
                            {item?.sku && (
                              <p className="mt-2 text-[11px] tracking-wide text-[#FAF9F6]/40">Ref. {item.sku}</p>
                            )}
                          </div>

                          <p className="shrink-0 text-right">
                            <span className="block font-serif text-lg text-[#FAF9F6] sm:text-xl">
                              {money(unit * qty)}
                            </span>
                            {qty > 1 && (
                              <span className="mt-1 block text-[11px] text-[#FAF9F6]/45">{money(unit)} each</span>
                            )}
                          </p>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-5">
                          <div className="flex items-center border border-[#2B2823] sm:rounded-sm">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item.id)}
                              disabled={qty <= 1}
                              aria-label="Decrease quantity"
                              className="flex h-11 w-11 items-center justify-center text-[#FAF9F6]/70 transition-colors hover:text-[#DFBE7A] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Minus size={15} />
                            </button>
                            <span className="w-10 text-center text-sm font-medium tabular-nums" aria-live="polite">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => increaseQuantity(item.id)}
                              aria-label="Increase quantity"
                              className="flex h-11 w-11 items-center justify-center text-[#FAF9F6]/70 transition-colors hover:text-[#DFBE7A]"
                            >
                              <Plus size={15} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item?.name} from bag`}
                            className="flex h-11 items-center gap-2 px-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FAF9F6]/50 transition-colors hover:text-red-400 focus-visible:text-red-400 focus-visible:outline-none"
                          >
                            <Trash2 size={15} />
                            <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-3 border-b border-[#C8A45D]/50 pb-2 text-xs font-medium uppercase tracking-[0.22em] text-[#FAF9F6] transition-all duration-300 hover:gap-5 hover:border-[#DFBE7A] hover:text-[#DFBE7A]"
              >
                Continue shopping <ArrowRight size={14} />
              </Link>
            </section>

            {/* ----------------------------- Summary ----------------------------- */}
            <aside
              aria-labelledby="summary-heading"
              className="space-y-8 border border-[#2B2823] bg-[#141417] p-6 sm:p-8 lg:sticky lg:top-40 lg:col-span-5 xl:col-span-4 sm:rounded-sm"
            >
              <h2 id="summary-heading" className="font-serif text-2xl font-normal">
                Order Summary
              </h2>

              {/* Validation summary */}
              {showValidationSummary && validationErrors.length > 0 && (
                <div ref={summaryRef} role="alert" className="space-y-3 border border-red-500/30 bg-red-500/10 p-4 sm:rounded-sm">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-2 text-sm font-medium text-red-300">
                      <AlertCircle size={15} /> Please resolve the following
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowValidationSummary(false)}
                      aria-label="Dismiss"
                      className="text-[#FAF9F6]/50 hover:text-[#FAF9F6]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-sm text-red-200/90">
                    {validationErrors.map((e) => (
                      <li key={e.key}>&bull; {e.message}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Totals */}
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#FAF9F6]/60">Subtotal ({itemCount} {itemCount === 1 ? "piece" : "pieces"})</dt>
                  <dd className="text-[#FAF9F6]">{money(subtotal)}</dd>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between border border-[#C8A45D]/30 px-3 py-2.5 sm:rounded-sm">
                    <dt className="flex items-center gap-2 text-[#DFBE7A]">
                      <Tag size={13} />
                      {appliedCoupon?.code} (
                      {appliedCoupon?.discountType === "PERCENTAGE"
                        ? `${appliedCoupon.discountValue}%`
                        : `$${appliedCoupon?.discountValue}`}
                      )
                    </dt>
                    <dd className="flex items-center gap-3 font-medium text-[#DFBE7A]">
                      &minus;{money(discountAmount)}
                      <button
                        type="button"
                        onClick={removeCoupon}
                        aria-label="Remove code"
                        className="text-[#FAF9F6]/50 transition-colors hover:text-red-400"
                      >
                        <X size={13} />
                      </button>
                    </dd>
                  </div>
                )}

                <div className="flex justify-between">
                  <dt className="text-[#FAF9F6]/60">Shipping</dt>
                  <dd className={freeShipping ? "text-[#DFBE7A]" : "italic text-[#FAF9F6]/60"}>
                    {freeShipping ? "Complimentary" : "Calculated at checkout"}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between border-t border-[#2B2823] pt-5">
                  <dt className="text-[11px] font-medium uppercase tracking-[0.24em]">Total</dt>
                  <dd className="font-serif text-3xl text-[#DFBE7A]">{money(total)}</dd>
                </div>
              </dl>

              {/* Free shipping progress */}
              <div>
                <p className="flex items-center gap-2 text-xs text-[#FAF9F6]/70">
                  <Truck size={14} className="shrink-0 text-[#C8A45D]" />
                  {freeShipping
                    ? "You've unlocked complimentary insured shipping."
                    : `Add ${money(shippingRemaining)} for complimentary insured shipping.`}
                </p>
                <div
                  className="mt-3 h-px w-full bg-[#2B2823]"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(shippingProgress)}
                  aria-label="Progress towards complimentary shipping"
                >
                  <div
                    className="h-[3px] -translate-y-px bg-gradient-to-r from-[#C8A45D] to-[#DFBE7A] transition-[width] duration-700 ease-out"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Promotional code */}
              <div>
                <label htmlFor="coupon" className={labelCls}>Promotional code</label>
                <div className="flex gap-2">
                  <input
                    id="coupon"
                    type="text"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      setCouponError("");
                    }}
                    placeholder="Enter code"
                    disabled={!!appliedCoupon}
                    autoComplete="off"
                    className={inputCls}
                  />
                  {!appliedCoupon ? (
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={couponLoading}
                      className="flex h-12 min-w-[92px] items-center justify-center border border-[#C8A45D] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#C8A45D] transition-colors hover:bg-[#C8A45D] hover:text-[#09090B] disabled:opacity-50 sm:rounded-sm"
                    >
                      {couponLoading ? <Loader2 size={16} className="animate-spin" /> : "Apply"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="h-12 border border-[#2B2823] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6]/70 transition-colors hover:border-red-400/60 hover:text-red-400 sm:rounded-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {couponError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400" role="alert">
                    <X size={11} /> {couponError}
                  </p>
                )}
              </div>

              {/* Delivery address */}
              <div ref={addressSectionRef}>
                <div className="mb-3 flex items-center justify-between">
                  <span className={`text-[11px] font-medium uppercase tracking-[0.24em] ${addressError ? "text-red-400" : "text-[#FAF9F6]/70"}`}>
                    Delivery address{addressError && " *"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddressForm((v) => !v);
                      setValidationErrors((prev) => prev.filter((e) => e.key !== "address"));
                    }}
                    className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#DFBE7A] transition-colors hover:text-[#FAF9F6]"
                  >
                    {showAddressForm ? <X size={12} /> : <Plus size={12} />}
                    {showAddressForm ? "Cancel" : "Add new"}
                  </button>
                </div>

                {showAddressForm && (
                  <div className="grid grid-cols-2 gap-3 border border-[#2B2823] bg-[#09090B] p-4 sm:rounded-sm">
                    {ADDRESS_FIELDS.map((f) => (
                      <div key={f.key} className={f.full ? "col-span-2" : ""}>
                        <label htmlFor={`addr-${f.key}`} className="sr-only">
                          {f.label}
                          {f.required ? " (required)" : ""}
                        </label>
                        <input
                          id={`addr-${f.key}`}
                          type={f.type ?? "text"}
                          autoComplete={f.autoComplete}
                          placeholder={`${f.label}${f.required ? " *" : ""}`}
                          value={newAddress[f.key]}
                          onChange={(e) => setNewAddress((prev) => ({ ...prev, [f.key]: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddNewAddress}
                      className="col-span-2 h-12 bg-[#C8A45D] text-xs font-semibold uppercase tracking-[0.2em] text-[#09090B] transition-colors hover:bg-[#DFBE7A] sm:rounded-sm"
                    >
                      Save address
                    </button>
                  </div>
                )}

                {addresses.length > 0 && !showAddressForm ? (
                  <div role="radiogroup" aria-label="Delivery address" className="space-y-2">
                    {addresses.map((addr) => {
                      const selected = selectedAddressId === addr.id;
                      return (
                        <label
                          key={addr.id}
                          className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors sm:rounded-sm ${
                            selected
                              ? "border-[#C8A45D] bg-[#C8A45D]/5"
                              : addressError
                              ? "border-red-500/40"
                              : "border-[#2B2823] hover:border-[#C8A45D]/40"
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryAddress"
                            value={addr.id}
                            checked={selected}
                            onChange={() => {
                              setSelectedAddressId(addr.id);
                              setValidationErrors((prev) => prev.filter((e) => e.key !== "address"));
                            }}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selected ? "border-[#C8A45D] bg-[#C8A45D]" : "border-[#FAF9F6]/30"
                            }`}
                          >
                            {selected && <Check size={10} className="text-[#09090B]" strokeWidth={3} />}
                          </span>
                          <span className="min-w-0 text-sm leading-relaxed">
                            <span className="flex items-center gap-2 font-medium text-[#FAF9F6]">
                              {addr.fullName}
                              {addr.isDefault && (
                                <span className="border border-[#C8A45D]/40 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#DFBE7A]">
                                  Default
                                </span>
                              )}
                            </span>
                            <span className="block text-[#FAF9F6]/60">
                              {addr.addressLine1}
                              {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.city}
                              {addr.state ? `, ${addr.state}` : ""} {addr.postalCode}, {addr.country}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  !showAddressForm && (
                    <p
                      className={`flex items-center gap-2 border p-4 text-sm sm:rounded-sm ${
                        addressError
                          ? "border-red-500/40 bg-red-500/10 text-red-300"
                          : "border-[#2B2823] text-[#FAF9F6]/60"
                      }`}
                    >
                      <AlertCircle size={14} className="shrink-0" />
                      Add a delivery address to place your order.
                    </p>
                  )
                )}
              </div>

              {/* Payment */}
              <div>
                <span className={labelCls}>Payment</span>
                <label
                  className={`flex cursor-pointer items-center gap-3 border p-4 transition-colors sm:rounded-sm ${
                    paymentMethod === "online" ? "border-[#C8A45D] bg-[#C8A45D]/5" : "border-[#2B2823]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="accent-[#C8A45D]"
                  />
                  <CreditCard size={17} className="text-[#C8A45D]" />
                  <span className="text-sm font-medium">Secure online payment</span>
                </label>
              </div>

              {/* CTA */}
              <div>
                <button
                  type="button"
                  onClick={handleProceedToCheckout}
                  disabled={loading}
                  className={`flex w-full items-center justify-center gap-3 px-6 py-5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBE7A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141417] sm:rounded-sm ${
                    loading
                      ? "cursor-not-allowed border border-[#2B2823] text-[#FAF9F6]/40"
                      : "bg-[#C8A45D] text-[#09090B] hover:bg-[#DFBE7A]"
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                    </>
                  ) : (
                    <>
                      <Lock size={15} />
                      {paymentMethod === "cod" ? "Place Order" : "Proceed to Secure Checkout"}
                    </>
                  )}
                </button>

                <p className="mt-4 text-center text-[11px] leading-relaxed text-[#FAF9F6]/45">
                  By placing your order you agree to our{" "}
                  <Link href="/legal/terms-of-service" className="underline underline-offset-2 hover:text-[#DFBE7A]">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/legal/refund-policy" className="underline underline-offset-2 hover:text-[#DFBE7A]">
                    Refund Policy
                  </Link>
                  .
                </p>
              </div>

              {/* Assurances */}
              <ul className="space-y-3 border-t border-[#2B2823] pt-6 text-xs text-[#FAF9F6]/60">
                {[
                  { icon: ShieldCheck, text: "Every piece authenticated in-house" },
                  { icon: Truck, text: "Insured worldwide delivery" },
                  { icon: Lock, text: "Encrypted, secure payment" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3">
                    <Icon size={15} className="shrink-0 text-[#C8A45D]" />
                    {text}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}