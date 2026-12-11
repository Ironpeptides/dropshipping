"use client";

import { Loader2, Lock, Mail } from "lucide-react";
import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { LoginProps } from "@/types/types";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "../ui/button";
import { FaGoogle } from "react-icons/fa";
import TextInput from "../FormInputs/TextInput";
import PasswordInput from "../FormInputs/PasswordInput";
import SubmitButton from "../FormInputs/SubmitButton";
import Logo from "../global/Logo";
import CustomCarousel from "../frontend/custom-carousel";

export default function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [passErr, setPassErr] = useState("");
  const router = useRouter();
  const params = useSearchParams();

  // Support both ?returnUrl= (existing links) and ?redirect= (modal)
  const redirectTo =
    params.get("redirect") ||
    params.get("returnUrl") ||
    params.get("callbackUrl") ||
    "/dashboard";

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<LoginProps>();

  async function onSubmit(data: LoginProps) {
    try {
      setLoading(true);
      setPassErr("");

      const result = await signIn("credentials", {
        ...data,
        redirect: false, // handle redirect manually so we control destination
      });

      if (result?.error) {
        setLoading(false);
        toast.error("Access denied", {
          description: "Please verify your credentials or confirm your email.",
        });
        setPassErr("Incorrect credentials or unverified account — please review and try again.");
      } else {
        reset();
        toast.success("Welcome back to Sashifit");
        router.push(redirectTo);
      }
    } catch (error) {
      setLoading(false);
      console.error("Login error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full lg:grid min-h-screen lg:grid-cols-2 relative bg-[#09090B] text-[#FAF9F6] overflow-hidden">

      {/* ── Ambient décor (matches home layout) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10%] top-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/8 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-[#C8A45D]/5 blur-[120px]"
      />
      {/* Gold hairline — top edge, as on the homepage */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-[9998] h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(200,164,93,0.6) 30%, rgba(223,190,122,0.6) 70%, transparent 100%)",
        }}
      />

      {/* ── Left — form ── */}
      <div className="relative z-10 flex items-center justify-center px-6 py-16 sm:px-10">
        <div className="w-full max-w-[400px] space-y-8">

          {/* Logo */}
          <div className="flex justify-center lg:justify-start">
            <Logo />
          </div>

          {/* Heading */}
          <div className="space-y-3 text-center lg:text-left">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D]">
              Members Area
            </p>
            <h1 className="font-serif text-4xl font-medium tracking-tight text-[#FAF9F6]">
              Welcome Back
            </h1>
            <p className="text-sm leading-relaxed text-[#FAF9F6]/50">
              Sign in to access your private collection, orders and
              concierge services.
            </p>
            <div className="pt-2 lg:pt-3">
              <div
                aria-hidden="true"
                className="h-px w-16 mx-auto lg:mx-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(200,164,93,0.8), transparent)",
                }}
              />
            </div>
          </div>

          {/* Credentials form */}
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <TextInput
              register={register}
              errors={errors}
              label="Email Address"
              name="email"
              icon={Mail}
              placeholder="you@example.com"
            />
            <PasswordInput
              register={register}
              errors={errors}
              label="Password"
              name="password"
              icon={Lock}
              placeholder="••••••••"
              forgotPasswordLink="/forgot-password"
            />
            {passErr && (
              <div className="flex items-start gap-2 border border-red-900/50 bg-red-950/20 px-3 py-2.5">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-red-500" />
                <p className="text-red-400/90 text-xs leading-relaxed">
                  {passErr}
                </p>
              </div>
            )}
            <SubmitButton
              title="Sign In"
              loadingTitle="Signing in…"
              loading={loading}
              className="w-full"
              loaderIcon={Loader2}
              showIcon={false}
            />
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-[#C8A45D]/15" />
            <span className="uppercase text-[10px] tracking-[0.3em] text-[#FAF9F6]/40">
              or
            </span>
            <div className="h-px flex-1 bg-[#C8A45D]/15" />
          </div>

          {/* Google OAuth — passes redirectTo as callbackUrl so NextAuth
              restores the destination after the OAuth round-trip           */}
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 border-[#C8A45D]/30 bg-transparent text-[#FAF9F6]/80 hover:bg-[#C8A45D]/10 hover:border-[#C8A45D]/50 hover:text-[#FAF9F6] transition-colors"
            onClick={() => signIn("google", { callbackUrl: redirectTo })}
          >
            <FaGoogle className="h-4 w-4 text-[#DFBE7A]" />
            Continue with Google
          </Button>

          {/* Register link */}
          <p className="text-center text-sm text-[#FAF9F6]/50">
            New to Sashifit?{" "}
            <Link
              href="/register"
              className="font-medium text-[#C8A45D] hover:text-[#DFBE7A] transition-colors"
            >
              Create an account
            </Link>
          </p>

          {/* Quiet reassurance line */}
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#FAF9F6]/30">
            Secure · Private · Insured Delivery
          </p>
        </div>
      </div>

      {/* ── Right — carousel (hidden on mobile) ── */}
      <div className="hidden lg:block relative border-l border-[#C8A45D]/15">
        <CustomCarousel />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/60 via-transparent to-[#09090B]/30"
        />
      </div>
    </div>
  );
}