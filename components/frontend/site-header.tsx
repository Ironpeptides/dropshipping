"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Session } from "next-auth";
import {
  Menu, Search, ShoppingBag, X, Loader2, Watch, Shirt, Gem,
  ShieldCheck, Gavel, Truck, ReceiptText, Info, Mail, Phone, Bitcoin,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem,
  NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { getInitials } from "@/lib/generateInitials";
import { useStore } from "@/store";
import { quickSearchProducts } from "@/actions/products";
import { CryptoBuyModal } from "@/components/frontend/cryptoBuyModal";

/* -------------------------------------------------------------------------- */
/*  Design tokens (Sashifits dark luxury)                                      */
/*  obsidian #09090B · onyx #141417 · hairline #2B2823 · ivory #FAF9F6         */
/*  champagne #C8A45D · luminous gold #DFBE7A                                  */
/* -------------------------------------------------------------------------- */

const navLinkClass =
  "text-xs uppercase tracking-[0.16em] font-medium text-[#FAFAFA] hover:text-[#DFBE7A] transition-colors";

const navTriggerClass =
  "h-9 px-3 py-2 bg-transparent hover:bg-transparent focus:bg-transparent " +
  "data-[state=open]:bg-transparent data-[active]:bg-transparent " +
  "hover:text-[#DFBE7A] focus:text-[#DFBE7A] data-[state=open]:text-[#DFBE7A] " +
  navLinkClass;

const dropdownPanelClass =
  "bg-[#09090B] border border-[#2B2823] rounded-md shadow-2xl shadow-black/60";

const dropdownItemClass =
  "group flex items-start gap-3 p-3 rounded-md transition-colors hover:bg-[#C8A45D]/10";

const primaryBtnClass =
  "bg-[#C8A45D] text-[#09090B] hover:bg-[#DFBE7A] font-semibold uppercase tracking-[0.12em] text-xs";

const outlineBtnClass =
  "border border-[#2B2823] bg-transparent text-[#FAFAFA] hover:bg-transparent hover:border-[#C8A45D] hover:text-[#FAFAFA] uppercase tracking-[0.12em] text-xs";

/* -------------------------------------------------------------------------- */
/*  Navigation data                                                            */
/*  NOTE: category query params and /authentication are assumptions — point    */
/*  them at your real routes.                                                  */
/* -------------------------------------------------------------------------- */

const collectionLinks = [
  { icon: Watch,       title: "Watches",      description: "Swiss and independent horology", href: "/products?category=watches" },
  { icon: ShoppingBag, title: "Bags",         description: "Designer handbags and travel",   href: "/products?category=bags" },
  { icon: Shirt,       title: "Apparel",      description: "Runway and ready-to-wear",       href: "/products?category=apparel" },
  { icon: Gem,         title: "All Pieces",   description: "Browse the full catalog",        href: "/products" },
];

const authenticationLinks = [
  { icon: ShieldCheck, title: "Our Authentication", description: "How every piece is verified",   href: "/authentication" },
  { icon: Truck,       title: "Shipping & Insurance", description: "Insured worldwide delivery",  href: "/legal/shipping-policy" },
  { icon: ReceiptText, title: "Returns & Refunds",  description: "Our return conditions",         href: "/legal/refund-policy" },
  { icon: Gavel,       title: "Terms of Service",   description: "Terms of purchase",             href: "/legal/terms-of-service" },
];

const conciergeLinks = [
  { icon: Info,  title: "About Us",       description: "The house and its standards",   href: "/about-us" },
  { icon: Mail,  title: "Contact",        description: "Write to our concierge team",   href: "/contact" },
  { icon: Phone, title: "Client Support", description: "Orders, delivery and care",     href: "/contact" },
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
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
      aria-label="Sashifits home"
      className={`font-serif uppercase tracking-[0.18em] text-[#FAFAFA] text-xl lg:text-2xl leading-none ${className}`}
    >
      Sashi<span className="text-[#C8A45D]">fits</span>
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

/* -------------------------------------------------------------------------- */
/*  Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function SiteHeader({ session }: { session: Session | null }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<any[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const cart = useStore((state: any) => state.cart || []);
  const [cryptoModalOpen, setCryptoModalOpen] = React.useState(false);
  const debouncedQuery = useDebounce(query, 350);

  // Instant dropdown search
  React.useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setResults([]);
      setDropdownOpen(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    quickSearchProducts(debouncedQuery)
      .then((data) => {
        if (cancelled) return;
        setResults(data);
        setDropdownOpen(true);
      })
      .catch(() => {
        if (cancelled) return;
        setResults([]);
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  // Close dropdown on outside click
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Focus input when search opens
  React.useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [searchOpen]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setDropdownOpen(false);
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
    setQuery("");
  };

  const handleResultClick = (slug: string) => {
    setDropdownOpen(false);
    setSearchOpen(false);
    setQuery("");
    router.push(`/product/${slug}`);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setDropdownOpen(false);
  };

  const renderMenuGrid = (
    items: typeof collectionLinks,
    width: string,
    cols = "grid-cols-1",
  ) => (
    <div className={`${width} p-3 ${dropdownPanelClass}`}>
      <div className={`grid gap-1 ${cols}`}>
        {items.map((item) => (
          <Link key={item.title} href={item.href} className={dropdownItemClass}>
            <div className="p-2 rounded-md border border-[#2B2823] text-[#C8A45D] group-hover:border-[#C8A45D]/60 transition-colors">
              <item.icon size={18} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#FAFAFA] group-hover:text-[#DFBE7A] transition-colors">
                {item.title}
              </p>
              <p className="mt-1 text-[11px] text-[#FAFAFA]/50">{item.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full">
      {cryptoModalOpen && <CryptoBuyModal onClose={() => setCryptoModalOpen(false)} />}

      <AnnouncementBar />

      <div className="w-full border-b border-[#2B2823] bg-[#09090B]/90 backdrop-blur-md">
        <div className="container max-w-7xl mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: wordmark + desktop navigation */}
          <div className="flex items-center gap-4 lg:gap-10">
            <Wordmark />

            <NavigationMenu className="hidden lg:flex">
              <NavigationMenuList className="gap-0">
                <NavigationMenuItem>
                  <Link href="/" legacyBehavior passHref>
                    <NavigationMenuLink className={`h-9 px-3 py-2 ${navLinkClass}`}>
                      Home
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                {/* Collections */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className={navTriggerClass}>
                    Collections
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    {renderMenuGrid(collectionLinks, "w-[460px]", "grid-cols-2")}
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Authentication */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className={navTriggerClass}>
                    Authentication
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    {renderMenuGrid(authenticationLinks, "w-[400px]")}
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Concierge */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className={navTriggerClass}>
                    Concierge
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    {renderMenuGrid(conciergeLinks, "w-[380px]")}
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Crypto checkout help */}
                <NavigationMenuItem>
                  <button
                    onClick={() => setCryptoModalOpen(true)}
                    className={`h-9 px-3 py-2 flex items-center gap-1.5 ${navLinkClass}`}
                  >
                    <Bitcoin size={14} className="text-[#C8A45D]" />
                    Pay with Crypto
                  </button>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link href="/blogs" legacyBehavior passHref>
                    <NavigationMenuLink className={`h-9 px-3 py-2 ${navLinkClass}`}>
                      Journal
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Right: search, cart, auth, mobile trigger */}
          <div className="flex items-center gap-1 md:gap-3">
            {/* Search */}
            <div ref={searchRef} className="relative flex items-center">
              {searchOpen && (
                <div className="absolute right-12 lg:right-14 flex items-center">
                  <form onSubmit={handleSearch} className="flex items-center">
                    <div className="relative">
                      <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") closeSearch();
                        }}
                        placeholder="Search watches, bags, designers..."
                        className="w-[200px] md:w-[280px] lg:w-[350px] bg-[#141417] border border-[#2B2823] rounded-md pl-4 pr-10 py-2 text-sm text-[#FAFAFA] placeholder:text-[#FAFAFA]/40 focus:outline-none focus:border-[#C8A45D] focus:ring-1 focus:ring-[#C8A45D]/30 transition-all shadow-lg"
                        autoComplete="off"
                      />
                      {searching ? (
                        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#C8A45D] animate-spin" />
                      ) : (
                        <button
                          type="button"
                          onClick={closeSearch}
                          aria-label="Clear search"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FAFAFA]/50 hover:text-[#DFBE7A]"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>

                    {/* Quick results */}
                    {dropdownOpen && results.length > 0 && (
                      <div className="absolute top-full mt-2 left-0 right-0 bg-[#09090B] border border-[#2B2823] rounded-md shadow-2xl shadow-black/60 overflow-hidden z-50 max-h-[400px] overflow-y-auto">
                        <div className="px-4 py-2 border-b border-[#2B2823]">
                          <p className="text-[10px] text-[#FAFAFA]/50 uppercase tracking-[0.2em]">
                            Quick results
                          </p>
                        </div>
                        {results.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => handleResultClick(product.slug)}
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#C8A45D]/10 transition-colors text-left"
                          >
                            <div className="h-10 w-10 rounded-sm overflow-hidden bg-[#141417] border border-[#2B2823] flex-shrink-0">
                              {product.images?.[0]?.url ? (
                                <Image
                                  src={product.images[0].url}
                                  alt={product.name}
                                  width={40}
                                  height={40}
                                  className="object-cover w-full h-full"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Gem size={14} className="text-[#C8A45D]" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-[#FAFAFA] font-medium truncate">{product.name}</p>
                              <p className="text-[11px] text-[#FAFAFA]/50 truncate">
                                {product.category?.title ?? ""}
                              </p>
                            </div>
                            <span className="text-sm text-[#C8A45D] font-semibold flex-shrink-0">
                              ${(product.salePrice ?? product.price ?? 0).toFixed(2)}
                            </span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleSearch}
                          className="w-full px-4 py-2.5 text-xs text-[#C8A45D] hover:text-[#DFBE7A] hover:bg-[#C8A45D]/10 border-t border-[#2B2823] text-center font-medium uppercase tracking-[0.14em] transition-colors"
                        >
                          View all results for &ldquo;{query}&rdquo;
                        </button>
                      </div>
                    )}

                    {dropdownOpen && query.length >= 2 && results.length === 0 && !searching && (
                      <div className="absolute top-full mt-2 left-0 right-0 bg-[#09090B] border border-[#2B2823] rounded-md shadow-2xl shadow-black/60 p-4 text-center z-50">
                        <p className="text-sm text-[#FAFAFA]/60">
                          No pieces found for &ldquo;<span className="text-[#FAFAFA]">{query}</span>&rdquo;
                        </p>
                      </div>
                    )}
                  </form>
                </div>
              )}

              <Button
                variant="ghost"
                size="icon"
                className="text-[#FAFAFA] hover:bg-transparent hover:text-[#DFBE7A] relative z-10"
                onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))}
                aria-label={searchOpen ? "Close search" : "Open search"}
              >
                {searchOpen ? <X size={20} /> : <Search size={20} />}
              </Button>
            </div>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-2 text-[#FAFAFA] hover:text-[#DFBE7A] transition-colors"
              aria-label="Shopping bag"
            >
              <ShoppingBag size={22} />
              {cart.length > 0 && (
                <span className="absolute top-0.5 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#C8A45D] text-[10px] font-bold text-[#09090B]">
                  {cart.length}
                </span>
              )}
            </Link>

            {/* Auth */}
            {session ? (
              <Link href="/dashboard" className="flex items-center gap-3 group ml-1">
                <Avatar className="h-8 w-8 border border-[#2B2823] group-hover:border-[#C8A45D] transition-colors">
                  <AvatarImage src={session?.user?.image ?? ""} />
                  <AvatarFallback className="bg-[#141417] text-[#C8A45D] text-xs">
                    {getInitials(session?.user?.name)}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <div className="hidden md:flex items-center gap-2 ml-1">
                <Button asChild variant="outline" size="sm" className={outlineBtnClass}>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className={`${primaryBtnClass} rounded-md px-4`}>
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}

            {/* Mobile menu */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-[#FAFAFA] hover:bg-transparent hover:text-[#DFBE7A] ml-1"
                  aria-label="Open menu"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[320px] bg-[#09090B] border-l border-[#2B2823] p-0 text-[#FAFAFA]"
              >
                <SheetHeader className="p-6 border-b border-[#2B2823] text-left">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <Wordmark />
                </SheetHeader>

                <nav className="flex flex-col p-4 gap-1 text-xs uppercase tracking-[0.16em] font-medium overflow-y-auto max-h-[calc(100vh-90px)]">
                  {/* Mobile search */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSearch(e);
                      setOpen(false);
                    }}
                    className="flex gap-2 mb-4"
                  >
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search the collection..."
                      className="flex-1 bg-[#141417] border border-[#2B2823] rounded-md px-3 py-2 text-sm normal-case tracking-normal text-[#FAFAFA] placeholder:text-[#FAFAFA]/40 focus:outline-none focus:border-[#C8A45D]"
                    />
                    <Button type="submit" size="sm" className={`${primaryBtnClass} px-3`} aria-label="Search">
                      <Search size={14} />
                    </Button>
                  </form>

                  <MobileLink href="/" onNavigate={() => setOpen(false)}>Home</MobileLink>

                  <MobileHeading>Collections</MobileHeading>
                  {collectionLinks.map((l) => (
                    <MobileLink key={l.title} href={l.href} icon={l.icon} onNavigate={() => setOpen(false)}>
                      {l.title}
                    </MobileLink>
                  ))}

                  <MobileHeading>Authentication</MobileHeading>
                  {authenticationLinks.map((l) => (
                    <MobileLink key={l.title} href={l.href} icon={l.icon} onNavigate={() => setOpen(false)}>
                      {l.title}
                    </MobileLink>
                  ))}

                  <MobileHeading>Concierge</MobileHeading>
                  {conciergeLinks.map((l) => (
                    <MobileLink key={l.title} href={l.href} icon={l.icon} onNavigate={() => setOpen(false)}>
                      {l.title}
                    </MobileLink>
                  ))}

                  <MobileHeading>Payment</MobileHeading>
                  <button
                    onClick={() => {
                      setCryptoModalOpen(true);
                      setOpen(false);
                    }}
                    className="flex items-center gap-3 p-3 rounded-md w-full text-left text-[#FAFAFA] hover:bg-[#C8A45D]/10 hover:text-[#DFBE7A] transition-colors"
                  >
                    <Bitcoin size={16} className="text-[#C8A45D]" />
                    Pay with Crypto
                  </button>

                  <MobileLink href="/blogs" onNavigate={() => setOpen(false)}>Journal</MobileLink>

                  {!session && (
                    <div className="mt-6 flex flex-col gap-2 pt-4 border-t border-[#2B2823]">
                      <Button asChild variant="outline" className={`${outlineBtnClass} h-11`}>
                        <Link href="/login" onClick={() => setOpen(false)}>Login</Link>
                      </Button>
                      <Button asChild className={`${primaryBtnClass} h-11`}>
                        <Link href="/register" onClick={() => setOpen(false)}>Register</Link>
                      </Button>
                    </div>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mobile drawer primitives                                                   */
/* -------------------------------------------------------------------------- */

function MobileHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 pt-5 pb-2 text-[10px] tracking-[0.24em] text-[#C8A45D] border-b border-[#2B2823]/70 mb-1">
      {children}
    </div>
  );
}

function MobileLink({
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
      className="flex items-center gap-3 p-3 rounded-md text-[#FAFAFA]/85 hover:bg-[#C8A45D]/10 hover:text-[#DFBE7A] transition-colors"
    >
      {Icon && <Icon size={16} className="text-[#C8A45D]" />}
      {children}
    </Link>
  );
}