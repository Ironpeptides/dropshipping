"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { X, LogIn, UserPlus, ShoppingBag, Heart } from "lucide-react";
import { useStore } from "@/store/index"


// It reads `authRequired` from the store and shows itself automatically
// whenever an unauthenticated user tries to add to cart or wishlist.

const AuthRequiredModal = () => {
  const authRequired = useStore((state: any) => state.authRequired);
  const setAuthRequired = useStore((state: any) => state.setAuthRequired);
  const router = useRouter();

  if (!authRequired) return null;

  const close = () => setAuthRequired(false);

  const goTo = (path: string) => {
    close();
    router.push(path);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="relative w-full max-w-sm mx-4 bg-[#131316] border border-[#C8A45D]/25 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gold hairline — top edge */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(200,164,93,0.7) 30%, rgba(223,190,122,0.7) 70%, transparent 100%)",
          }}
        />

        {/* Close */}
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 p-1.5 text-[#FAF9F6]/40 hover:text-[#DFBE7A] transition-colors"
        >
          <X size={16} />
        </button>

        {/* Icon + copy */}
        <div className="flex flex-col items-center pt-10 pb-6 px-6">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 border border-[#C8A45D]/30 bg-[#C8A45D]/10 flex items-center justify-center">
              <ShoppingBag size={20} className="text-[#DFBE7A]" />
            </div>
            <div className="w-12 h-12 border border-red-500/25 bg-red-500/10 flex items-center justify-center">
              <Heart size={20} className="text-red-400" />
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D] mb-2">
            Members Only
          </p>
          <h2 className="font-serif text-xl text-[#FAF9F6] text-center mb-2">
            Sign In to Continue
          </h2>
          <div
            aria-hidden="true"
            className="h-px w-12 mb-3"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(200,164,93,0.8), transparent)",
            }}
          />
          <p className="text-sm text-[#FAF9F6]/45 text-center leading-relaxed">
            Your cart and wishlist are reserved for members. Sign in, or
            create an account in a moment.
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 space-y-3">
          <button
            onClick={() => goTo("/login")}
            className="group relative w-full flex items-center justify-center gap-2 py-3 bg-[#C8A45D] text-[#09090B] text-xs font-semibold uppercase tracking-[0.2em] overflow-hidden transition-all duration-300 hover:bg-[#DFBE7A] hover:shadow-[0_0_30px_rgba(200,164,93,0.25)] active:scale-[0.98]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
            <LogIn size={15} />
            Sign In
          </button>

          <button
            onClick={() => goTo("/register")}
            className="w-full flex items-center justify-center gap-2 py-3 border border-[#C8A45D]/40 text-[#FAF9F6]/80 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C8A45D]/10 hover:border-[#C8A45D]/60 hover:text-[#FAF9F6] transition-colors active:scale-[0.98]"
          >
            <UserPlus size={15} />
            Create an Account
          </button>

          <button
            onClick={close}
            className="w-full py-2 text-[10px] uppercase tracking-[0.2em] text-[#FAF9F6]/30 hover:text-[#FAF9F6]/55 transition-colors"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthRequiredModal;