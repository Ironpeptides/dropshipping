"use client";

/**
 * SiteHeader.tsx — Sashifit conversion-focused luxury header
 *
 * Desktop (lg+)
 *   Row 1 (static announcement bar, scrolls away)
 *   Row 2 (sticky):  Wordmark · Menu (hamburger) · FULL-WIDTH SEARCH · Login · Register · Bag
 *   Row 3 (sticky):  a few key links (categories + All Pieces + Authentication).
 *                    Hovering/focusing a category opens a photo preview panel.
 *
 * Mobile / tablet (< lg)
 *   Header:  hamburger · centered wordmark · concierge icon, with a full-width
 *            search bar beneath (always visible, never hidden behind an icon).
 *   Bottom:  floating tab bar — Home · Shop · Search · Bag · Account
 *            (thumb zone, 64px targets, safe-area aware, hides while searching).
 *
 * Props
 *   session     next-auth session (unchanged)
 *   categories  optional [{ id, title, slug, imageUrl, description }] — pass your
 *               real categories from layout.tsx so the previews use real photos.
 *               Falls back to Watches / Bags / Apparel without images.
 *
 * Preserved from the previous version: search + quick results, cart badge,
 * session avatar/dashboard link, login/register links, crypto modal trigger.
 */

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Session } from "next-auth";
import {
  Menu, Search, ShoppingBag, Loader2, Gem, Home, Store, User,
  ShieldCheck, Gavel, Truck, ReceiptText, Info, Mail, Phone, Bitcoin,
  ChevronRight, BookOpen,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { getInitials } from "@/lib/generateInitials";
import { useStore } from "@/store";
import { quickSearchProducts } from "@/actions/products";
import { CryptoBuyModal } from "@/components/frontend/cryptoBuyModal";

/* -------------------------------------------------------------------------- */
/*  Design tokens (Sashifit dark luxury)                                      */
/*  obsidian #09090B · onyx #141417 · hairline #2B2823 · ivory #FAFAFA         */
/*  champagne #C8A45D · luminous gold #DFBE7A                                  */
/* -------------------------------------------------------------------------- */

export type NavCategory = {
  id?: string;
  title?: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
};

// Fallback when no categories prop is passed (no images → quiet placeholder).
const fallbackCategories: NavCategory[] = [
  { id: "watches", title: "Watches", slug: "watches", description: "Swiss and independent horology, authenticated in-house." },
  { id: "bags", title: "Bags", slug: "bags", description: "Designer handbags and travel pieces with full provenance." },
  { id: "apparel", title: "Apparel", slug: "apparel", description: "Runway and ready-to-wear from the world's leading houses." },
];

// NOTE: /authentication is an assumed route — point it at your real page.
const authenticationLinks = [
  { icon: ShieldCheck, title: "Our Authentication", href: "/authentication" },
  { icon: Truck, title: "Shipping & Insurance", href: "/legal/shipping-policy" },
  { icon: ReceiptText, title: "Returns & Refunds", href: "/legal/refund-policy" },
  { icon: Gavel, title: "Terms of Service", href: "/legal/terms-of-service" },
];

const conciergeLinks = [
  { icon: Info, title: "About Us", href: "/about-us" },
  { icon: Mail, title: "Contact", href: "/contact" },
  { icon: Phone, title: "Client Support", href: "/contact" },
];

const catHref = (c: NavCategory) => `/products?category=${c.slug}`;

const primaryBtnClass =
  "bg-[#C8A45D] text-[#09090B] hover:bg-[#DFBE7A] font-semibold uppercase tracking-[0.12em] text-xs";
const outlineBtnClass =
  "border border-[#2B2823] bg-transparent text-[#FAFAFA] hover:bg-transparent hover:border-[#C8A45D] hover:text-[#FAFAFA] uppercase tracking-[0.12em] text-xs";

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                               */
/* -------------------------------------------------------------------------- */

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Sashifit home"
      className={`font-serif uppercase tracking-[0.18em] text-[#FAFAFA] text-xl lg:text-2xl leading-none ${className}`}
    >
      Sashi<span className="text-[#C8A45D]">fit</span>
    </Link>
  );
}

function AnnouncementBar() {
  return (
    <div className="w-full bg-[#141417] border-b border-[#2B2823] text-[#FAFAFA]">
      <div className="container max-w-7xl mx-auto flex h-9 items-center justify-center gap-3 px-4 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-center">
        <span className="truncate">
          Complimentary insured worldwide shipping on orders{" "}
          <span className="text-[#C8A45D] font-semibold">$500+</span>
        </span>
        <span className="hidden md:inline text-[#C8A45D]" aria-hidden="true">|</span>
        <span className="hidden md:inline truncate">
          <span className="text-[#C8A45D] font-semibold">100% authenticated</span> luxury with full provenance
        </span>
      </div>
    </div>
  );
}

function CategoryThumb({ c, size = 56 }: { c: NavCategory; size?: number }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden border border-[#2B2823] bg-[#141417]"
      style={{ width: size, height: size }}
    >
      {c.imageUrl ? (
        <Image src={c.imageUrl} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Gem size={16} className="text-[#C8A45D]/60" />
        </div>
      )}
    </div>
  );
}

function DrawerHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 pt-6 pb-2 text-[10px] tracking-[0.24em] uppercase text-[#C8A45D] border-b border-[#2B2823]/70 mb-1">
      {children}
    </div>
  );
}

function DrawerLink({
  href,
  icon: Icon,
  onNavigate,
  children,
}: {
  href: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="flex min-h-12 items-center gap-3 rounded-md p-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAFAFA]/85 transition-colors hover:bg-[#C8A45D]/10 hover:text-[#DFBE7A]"
    >
      {Icon && <Icon size={16} className="text-[#C8A45D]" />}
      {children}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Header                                                                     */
/* -------------------------------------------------------------------------- */

export default function SiteHeader({
  session,
  categories,
}: {
  session: Session | null;
  categories?: NavCategory[];
}) {
  const router = useRouter();
  const pathname = usePathname();

  const navCats = React.useMemo(
    () =>
      (categories?.length ? categories : fallbackCategories)
        .filter((c) => c?.title && c?.slug)
        .slice(0, 5),
    [categories]
  );

  // Drawers / modals
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [shopOpen, setShopOpen] = React.useState(false);
  const [cryptoModalOpen, setCryptoModalOpen] = React.useState(false);

  // Search (one instance; layout moves it between rows with CSS order)
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<any[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [searchActive, setSearchActive] = React.useState(false);
  const searchRef = React.useRef<HTMLFormElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 350);

  const cart = useStore((state: any) => state.cart || []);

  // Hover preview (desktop)
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [hoverIdx, setHoverIdx] = React.useState(0);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = React.useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);
  const scheduleClose = React.useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setPanelOpen(false), 180);
  }, [cancelClose]);
  const openCat = (i: number) => {
    cancelClose();
    setHoverIdx(i);
    setPanelOpen(true);
  };

  // Instant dropdown search
  React.useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    quickSearchProducts(debouncedQuery)
      .then((data) => {
        if (!cancelled) setResults(data);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  // Close search dropdown on outside press
  React.useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchActive(false);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, []);

  // Escape closes search + preview panel
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchActive(false);
        setPanelOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Close hover panel / search when the route changes
  React.useEffect(() => {
    setPanelOpen(false);
    setSearchActive(false);
  }, [pathname]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setSearchActive(false);
    inputRef.current?.blur();
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
    setQuery("");
  };

  const handleResultClick = (slug: string) => {
    setSearchActive(false);
    setQuery("");
    router.push(`/product/${slug}`);
  };

  const focusSearch = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => inputRef.current?.focus(), 120);
  };

  const trimmed = query.trim();
  const showResults = searchActive && trimmed.length >= 2 && results.length > 0;
  const showEmpty =
    searchActive && trimmed.length >= 2 && !searching && results.length === 0 && debouncedQuery === query;
  const showBrowse = searchActive && trimmed.length === 0 && navCats.length > 0;

  const active = navCats[hoverIdx] ?? navCats[0];
  const closeMenu = () => setMenuOpen(false);

  /* ---------------------------- Bottom nav (mobile) ---------------------------- */
  const bottomItems: {
    key: string;
    label: string;
    icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
    href?: string;
    onClick?: () => void;
    badge?: number;
    isActive?: boolean;
  }[] = [
    { key: "home", label: "Home", icon: Home, href: "/", isActive: pathname === "/" },
    {
      key: "shop",
      label: "Shop",
      icon: Store,
      onClick: () => setShopOpen(true),
      isActive: !!(pathname?.startsWith("/category") || pathname?.startsWith("/products")),
    },
    { key: "search", label: "Search", icon: Search, onClick: focusSearch },
    { key: "bag", label: "Bag", icon: ShoppingBag, href: "/cart", badge: cart.length, isActive: pathname === "/cart" },
    {
      key: "account",
      label: session ? "Account" : "Sign in",
      icon: User,
      href: session ? "/dashboard" : "/login",
      isActive: !!(pathname?.startsWith("/dashboard") || pathname === "/login"),
    },
  ];

  return (
    <>
      {cryptoModalOpen && <CryptoBuyModal onClose={() => setCryptoModalOpen(false)} />}

      {/* Row 1 — static; scrolls away so the sticky header stays slim */}
      <AnnouncementBar />

      <header className="sticky top-12 z-50 w-full border-b  border-[#2B2823] bg-[#09090B]/95 backdrop-blur-md">
        {/* ── Row 2: brand · menu · search · actions ── */}
        <div className="container mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-x-6 lg:px-8 lg:py-5">
          {/* Mobile hamburger */}
          <Button
            variant="ghost"
            size="icon"
            className="order-1 h-11 w-11 text-[#FAFAFA] hover:bg-transparent hover:text-[#DFBE7A] lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Menu className="h-6 w-6" />
          </Button>

          <Wordmark className="order-2 flex-1 text-center lg:flex-none lg:text-left" />

          {/* Desktop hamburger */}
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="hidden h-12 items-center gap-3 border border-[#2B2823] px-4 text-xs font-medium uppercase tracking-[0.18em] text-[#FAFAFA] transition-colors hover:border-[#C8A45D] hover:text-[#DFBE7A] focus-visible:border-[#C8A45D] focus-visible:outline-none lg:order-3 lg:flex"
          >
            <Menu size={18} />
            Menu
          </button>

          {/* Actions */}
          <div className="order-3 flex items-center justify-end gap-2 lg:order-5 lg:gap-3">
            {/* Mobile: concierge shortcut keeps the header balanced */}
            <Link
              href="/contact"
              aria-label="Concierge"
              className="flex h-11 w-11 items-center justify-center text-[#FAFAFA] transition-colors hover:text-[#DFBE7A] lg:hidden"
            >
              <Phone size={20} />
            </Link>

            {/* Desktop auth + bag */}
            {session ? (
              <Link href="/dashboard" aria-label="Your account" className="group hidden items-center lg:flex">
                <Avatar className="h-9 w-9 border border-[#2B2823] transition-colors group-hover:border-[#C8A45D]">
                  <AvatarImage src={session?.user?.image ?? ""} />
                  <AvatarFallback className="bg-[#141417] text-xs text-[#C8A45D]">
                    {getInitials(session?.user?.name)}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Button asChild variant="outline" className={`${outlineBtnClass} h-12 rounded-none px-5`}>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild className={`${primaryBtnClass} h-12 rounded-none px-5`}>
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}

            <Link
              href="/cart"
              aria-label={`Shopping bag${cart.length ? `, ${cart.length} items` : ""}`}
              className="relative hidden p-2 text-[#FAFAFA] transition-colors hover:text-[#DFBE7A] lg:block"
            >
              <ShoppingBag size={24} />
              {cart.length > 0 && (
                <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#C8A45D] text-[10px] font-bold text-[#09090B]">
                  {cart.length}
                </span>
              )}
            </Link>
          </div>

          {/* Full-width search */}
          <form
            ref={searchRef}
            onSubmit={handleSearch}
            role="search"
            className="relative order-4 w-full lg:w-auto lg:flex-1"
          >
            <label htmlFor="site-search" className="sr-only">
              Search the collection
            </label>
            <input
              id="site-search"
              ref={inputRef}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchActive(true)}
              placeholder="Search watches, bags, designers..."
              autoComplete="off"
              className="h-12 w-full border border-[#2B2823] bg-[#141417] pl-5 pr-14 text-base text-[#FAFAFA] placeholder:text-[#FAFAFA] transition-colors focus:border-[#C8A45D] focus:outline-none focus:ring-1 focus:ring-[#C8A45D]/30 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center bg-[#C8A45D] text-[#09090B] transition-colors hover:bg-[#DFBE7A]"
            >
              {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
            </button>

            {/* Results / browse dropdown */}
            {(showResults || showEmpty || showBrowse) && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70dvh] overflow-y-auto border border-[#2B2823] bg-[#09090B] shadow-2xl shadow-black/60">
                {showResults && (
                  <>
                    <p className="border-b border-[#2B2823] px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#FAFAFA]/50">
                      Quick results
                    </p>
                    {results.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleResultClick(product.slug)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#C8A45D]/10"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden border border-[#2B2823] bg-[#141417]">
                          {product.images?.[0]?.url ? (
                            <Image
                              src={product.images[0].url}
                              alt=""
                              width={48}
                              height={48}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Gem size={14} className="text-[#C8A45D]" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#FAFAFA]">{product.name}</p>
                          <p className="truncate text-[11px] text-[#FAFAFA]/50">
                            {product.category?.title ?? ""}
                          </p>
                        </div>
                        <span className="shrink-0 font-serif text-sm text-[#C8A45D]">
                          ${(product.salePrice ?? product.price ?? 0).toFixed(2)}
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleSearch()}
                      className="w-full border-t border-[#2B2823] px-4 py-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#C8A45D] transition-colors hover:bg-[#C8A45D]/10 hover:text-[#DFBE7A]"
                    >
                      View all results for &ldquo;{query}&rdquo;
                    </button>
                  </>
                )}

                {showEmpty && (
                  <p className="p-5 text-center text-sm text-[#FAFAFA]/60">
                    No pieces found for &ldquo;<span className="text-[#FAFAFA]">{query}</span>&rdquo;
                  </p>
                )}

                {showBrowse && (
                  <>
                    <p className="border-b border-[#2B2823] px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#FAFAFA]/50">
                      Browse
                    </p>
                    {navCats.map((c) => (
                      <Link
                        key={c.slug}
                        href={catHref(c)}
                        onClick={() => setSearchActive(false)}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#C8A45D]/10"
                      >
                        <CategoryThumb c={c} size={40} />
                        <span className="flex-1 text-xs font-medium uppercase tracking-[0.16em] text-[#FAFAFA]">
                          {c.title}
                        </span>
                        <ChevronRight size={16} className="text-[#C8A45D]" />
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )}
          </form>
        </div>

        {/* ── Row 3 (desktop): key links + hover photo preview ── */}
        <div
          className="relative hidden border-t border-[#2B2823] lg:block"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <nav aria-label="Primary" className="container mx-auto flex h-12 max-w-7xl items-center justify-center gap-1 px-8">
            {navCats.map((c, i) => {
              const isOpen = panelOpen && hoverIdx === i;
              return (
                <Link
                  key={c.slug}
                  href={catHref(c)}
                  onMouseEnter={() => openCat(i)}
                  onFocus={() => openCat(i)}
                  aria-expanded={isOpen}
                  className={`relative px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] transition-colors focus-visible:outline-none ${
                    isOpen ? "text-[#DFBE7A]" : "text-[#FAFAFA] hover:text-[#DFBE7A] focus-visible:text-[#DFBE7A]"
                  }`}
                >
                  {c.title}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-5 bottom-1 h-px origin-left bg-[#C8A45D] transition-transform duration-300 ${
                      isOpen ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </Link>
              );
            })}
            <Link
              href="/products"
              onMouseEnter={() => setPanelOpen(false)}
              onFocus={() => setPanelOpen(false)}
              className="px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#FAFAFA] transition-colors hover:text-[#DFBE7A] focus-visible:text-[#DFBE7A] focus-visible:outline-none"
            >
              All Pieces
            </Link>
            <Link
              href="/authentication"
              onMouseEnter={() => setPanelOpen(false)}
              onFocus={() => setPanelOpen(false)}
              className="px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#C8A45D] transition-colors hover:text-[#DFBE7A] focus-visible:text-[#DFBE7A] focus-visible:outline-none"
            >
              Authentication
            </Link>
          </nav>

          {/* Photo preview panel */}
          <div
            aria-hidden={!panelOpen}
            className={`absolute inset-x-0 top-full z-40 border-b border-[#2B2823] bg-[#09090B] shadow-2xl shadow-black/70 transition-all duration-300 ease-out ${
              panelOpen
                ? "visible translate-y-0 opacity-100"
                : "pointer-events-none invisible -translate-y-2 opacity-0"
            }`}
          >
            {active && (
              <div className="mx-auto grid max-w-7xl grid-cols-12 items-center gap-12 px-8 py-10">
                <div className="col-span-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#C8A45D]">
                    The Collection
                  </p>
                  <h3 className="mt-4 font-serif text-4xl font-normal leading-tight tracking-tight text-[#FAFAFA]">
                    {active.title}
                  </h3>
                  {active.description && (
                    <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[#FAFAFA]/65">
                      {active.description}
                    </p>
                  )}
                  <Link
                    href={catHref(active)}
                    onClick={() => setPanelOpen(false)}
                    className="mt-8 inline-flex items-center gap-3 border-b border-[#C8A45D]/50 pb-2 text-xs font-medium uppercase tracking-[0.22em] text-[#FAFAFA] transition-all duration-300 hover:gap-5 hover:border-[#DFBE7A] hover:text-[#DFBE7A]"
                  >
                    Shop {active.title}
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>

                <Link
                  href={catHref(active)}
                  onClick={() => setPanelOpen(false)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="group relative col-span-7 block aspect-[16/7] overflow-hidden border border-[#2B2823] bg-[#141417]"
                >
                  {active.imageUrl ? (
                    <Image
                      key={active.slug}
                      src={active.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 700px, 58vw"
                      className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Gem size={36} className="text-[#C8A45D]/30" />
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/50 via-transparent to-transparent"
                  />
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Hamburger drawer (all other links) ── */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="w-[320px] border-r border-[#2B2823] bg-[#09090B] p-0 text-[#FAFAFA] sm:w-[360px]"
        >
          <SheetHeader className="border-b border-[#2B2823] p-6 text-left">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Wordmark />
          </SheetHeader>

          <nav className="flex max-h-[calc(100dvh-90px)] flex-col gap-1 overflow-y-auto p-4 pb-10">
            <DrawerLink href="/" icon={Home} onNavigate={closeMenu}>Home</DrawerLink>

            <DrawerHeading>Collections</DrawerHeading>
            {navCats.map((c) => (
              <Link
                key={c.slug}
                href={catHref(c)}
                onClick={closeMenu}
                className="flex min-h-14 items-center gap-3 rounded-md p-2 transition-colors hover:bg-[#C8A45D]/10"
              >
                <CategoryThumb c={c} size={44} />
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#FAFAFA]/90">
                  {c.title}
                </span>
              </Link>
            ))}
            <DrawerLink href="/products" icon={Gem} onNavigate={closeMenu}>All Pieces</DrawerLink>

            <DrawerHeading>Authentication</DrawerHeading>
            {authenticationLinks.map((l) => (
              <DrawerLink key={l.title} href={l.href} icon={l.icon} onNavigate={closeMenu}>
                {l.title}
              </DrawerLink>
            ))}

            <DrawerHeading>Concierge</DrawerHeading>
            {conciergeLinks.map((l) => (
              <DrawerLink key={l.title} href={l.href} icon={l.icon} onNavigate={closeMenu}>
                {l.title}
              </DrawerLink>
            ))}

            <DrawerHeading>More</DrawerHeading>
            <button
              onClick={() => {
                setCryptoModalOpen(true);
                closeMenu();
              }}
              className="flex min-h-12 w-full items-center gap-3 rounded-md p-3 text-left text-xs font-medium uppercase tracking-[0.16em] text-[#FAFAFA]/85 transition-colors hover:bg-[#C8A45D]/10 hover:text-[#DFBE7A]"
            >
              <Bitcoin size={16} className="text-[#C8A45D]" />
              Pay with Crypto
            </button>
            <DrawerLink href="/blogs" icon={BookOpen} onNavigate={closeMenu}>Journal</DrawerLink>

            {!session && (
              <div className="mt-6 flex flex-col gap-2 border-t border-[#2B2823] pt-5">
                <Button asChild variant="outline" className={`${outlineBtnClass} h-12 rounded-none`}>
                  <Link href="/login" onClick={closeMenu}>Login</Link>
                </Button>
                <Button asChild className={`${primaryBtnClass} h-12 rounded-none`}>
                  <Link href="/register" onClick={closeMenu}>Register</Link>
                </Button>
              </div>
            )}
          </nav>
        </SheetContent>
      </Sheet>

      {/* ── "Shop" bottom sheet (opened from the mobile bottom bar) ── */}
      <Sheet open={shopOpen} onOpenChange={setShopOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] overflow-y-auto border-t border-[#2B2823] bg-[#09090B] p-0 pb-[env(safe-area-inset-bottom)] text-[#FAFAFA]"
        >
          <SheetHeader className="border-b border-[#2B2823] p-5 text-left">
            <SheetTitle className="font-serif text-lg font-normal uppercase tracking-[0.18em] text-[#FAFAFA]">
              Shop the <span className="text-[#C8A45D]">collections</span>
            </SheetTitle>
          </SheetHeader>
          <ul className="divide-y divide-[#2B2823]">
            {navCats.map((c) => (
              <li key={c.slug}>
                <Link
                  href={catHref(c)}
                  onClick={() => setShopOpen(false)}
                  className="flex min-h-[72px] items-center gap-4 px-5 py-3 transition-colors hover:bg-[#C8A45D]/10"
                >
                  <CategoryThumb c={c} size={56} />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg text-[#FAFAFA]">{c.title}</p>
                    {c.description && (
                      <p className="line-clamp-1 text-xs font-light text-[#FAFAFA]/55">{c.description}</p>
                    )}
                  </div>
                  <ChevronRight size={18} className="shrink-0 text-[#C8A45D]" />
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/products"
                onClick={() => setShopOpen(false)}
                className="flex min-h-14 items-center justify-between px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#C8A45D]"
              >
                View all pieces
                <ChevronRight size={18} />
              </Link>
            </li>
          </ul>
        </SheetContent>
      </Sheet>

      {/* ── Floating bottom navigation (mobile / tablet only) ──
          Sibling of <header> on purpose: the header's backdrop-filter would
          otherwise become the containing block for position: fixed. */}
      {/* ── Floating bottom navigation (mobile / tablet only) ──
    Sibling of <header> on purpose: the header's backdrop-filter would
    otherwise become the containing block for position: fixed. */}
<nav
  aria-label="Quick navigation"
  className={`fixed inset-x-0 bottom-0 z-40 px-4 transition-all duration-300 ease-out lg:hidden ${
    searchActive
      ? "pointer-events-none translate-y-[140%] opacity-0"
      : "translate-y-0 opacity-100"
  }`}
  style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
>
  <div className="relative mx-auto max-w-md">
    {/* Ambient gold glow beneath the dock */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-10 -bottom-2 h-6 rounded-full bg-[#DFBE7A] blur-2xl"
    />

    {/* The floating pill */}
    <div
      className="relative overflow-hidden rounded-full border border-[#2B2823]
                 bg-[#DFBE7A] backdrop-blur-xl
                 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.05),0_0_0_1px_rgba(200,164,93,0.06)]"
    >
      {/* Gold hairline highlight along the top edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#C8A45D]/60 to-transparent"
      />

      <ul className="grid grid-cols-5">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = !!item.isActive;

          const inner = (
            <span className="relative flex flex-col items-center justify-center gap-1">
              {/* Icon capsule */}
              <span
                className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
                  isActive
                    ? "bg-[#C8A45D]/15 text-[#09090B] shadow-[inset_0_0_0_1px_rgba(200,164,93,0.3)]"
                    : "text-[#09090B] group-hover:text-[#DFBE7A] group-focus-visible:text-[#DFBE7A]"
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2 : 1.6} />
                {!!item.badge && item.badge > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C8A45D] px-1 text-[9px] font-bold leading-none text-[#09090B] ring-2 ring-[#0B0B0E]">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>

              {/* Label */}
              <span
                className={`text-[9px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                  isActive ? "text-[#09090B]" : "text-[#09090B] group-hover:text-[#DFBE7A] group-focus-visible:text-[#DFBE7A]"
                }`}
              >
                {item.label}
              </span>
            </span>
          );

          const cls =
            "group flex h-16 w-full items-center justify-center transition-transform duration-200 " +
            "active:scale-90 focus-visible:outline-none focus-visible:bg-[#C8A45D]/10";

          return (
            <li key={item.key}>
              {item.href ? (
                <Link
                  href={item.href}
                  className={cls}
                  aria-current={isActive ? "page" : undefined}
                >
                  {inner}
                </Link>
              ) : (
                <button type="button" onClick={item.onClick} className={cls}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </div>
</nav>
    </>
  );
}