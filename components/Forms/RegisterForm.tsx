"use client";
import { Headset, Loader2, Lock, Mail, User, Warehouse } from "lucide-react";
import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { UserProps } from "@/types/types";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import TextInput from "../FormInputs/TextInput";
import PasswordInput from "../FormInputs/PasswordInput";
import SubmitButton from "../FormInputs/SubmitButton";
import { createUser } from "@/actions/users";
import CustomCarousel from "../frontend/custom-carousel";

import { signIn } from "next-auth/react";
import { FaGithub, FaGoogle } from "react-icons/fa";
import Logo from "../global/Logo";
import FormSelectInput from "../FormInputs/FormSelectInput";
import countries from "@/utils/countries";
import { generateSlug } from "@/lib/generateSlug";

export type OrgData = {
  name: string;
  slug?: string; // now optional
  timezone: string | undefined;
  currency: string | undefined;
  country: string;
};

export default function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const initialCountryCode = "MX";
  const initialCountry = countries.find(
    (item) => item.code === initialCountryCode
  );
  const [selectedCountry, setSelectedCountry] = useState<any>(initialCountry);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<UserProps>();
  const router = useRouter();

  async function onSubmit(data: UserProps) {
    setLoading(true);
    data.name = `${data.firstName} ${data.lastName}`;
    data.role = "buyer";
    data.image =
      "https://utfs.io/f/59b606d1-9148-4f50-ae1c-e9d02322e834-2558r.png";

    const country = countries.find(
      (country) => country.value === selectedCountry?.value
    );

    const trimmedOrgName = data.orgName?.trim();

    const orgData: OrgData = {
      name: trimmedOrgName || "Sashifit",
      // Only pass a slug when the user actually named an org — this signals
      // "match/create by this name". Leave it undefined otherwise and let
      // the backend generate a guaranteed-unique slug.
      ...(trimmedOrgName ? { slug: generateSlug(trimmedOrgName) } : {}),
      timezone: country?.timezone,
      currency: country?.value,
      country: `${country?.label}-${country?.code}`,
    };

    try {
      const res = await createUser(data, orgData);
      if (res.status === 409) {
        setLoading(false);
        setEmailErr(res.error);
      } else if (res.status === 200) {
        setLoading(false);
        toast.success("Your account has been created", {
          description: "Please check your email to verify your account.",
        });
        router.push(`/verify/${res.data?.id}?email=${res.data?.email}`);
      } else {
        setLoading(false);
        toast.error("Something went wrong");
      }
    } catch (error) {
      setLoading(false);
      console.error("Network Error:", error);
      toast.error("It seems something is wrong, try again");
    }
  }

  return (
    <div className="w-full lg:grid lg:grid-cols-2 relative min-h-screen bg-[#09090B] text-[#FAF9F6] overflow-hidden">

      {/* ── Ambient décor (matches home layout & login) ── */}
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
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-[9998] h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(200,164,93,0.6) 30%, rgba(223,190,122,0.6) 70%, transparent 100%)",
        }}
      />

      {/* ── Left — form ── */}
      <div className="relative z-10 flex items-center justify-center py-16 px-6 sm:px-10">
        <div className="w-full max-w-md space-y-8">

          {/* Logo */}
          <div className="flex justify-center lg:justify-start">
            <Logo />
          </div>

          {/* Heading */}
          <div className="space-y-3 text-center lg:text-left">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A45D]">
              Join Sashifit
            </p>
            <h1 className="font-serif text-4xl font-medium tracking-tight text-[#FAF9F6]">
              Create Your Account
            </h1>
            <p className="text-sm leading-relaxed text-[#FAF9F6]/50">
              Become a member for priority access to new arrivals, private
              offers and concierge support.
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

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>

            {/* Company (optional) */}
            <TextInput
              register={register}
              errors={errors}
              label="Company (optional)"
              name="orgName"
              icon={Warehouse}
              placeholder="For business accounts"
              isRequired={false}
            />

            {/* First + Last name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                register={register}
                errors={errors}
                label="First Name"
                name="firstName"
                icon={User}
                placeholder="First name"
              />
              <TextInput
                register={register}
                errors={errors}
                label="Last Name"
                name="lastName"
                icon={User}
                placeholder="Last name"
              />
            </div>

            {/* Email + Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                type="email"
                register={register}
                errors={errors}
                label="Email Address"
                name="email"
                icon={Mail}
                placeholder="you@example.com"
                isRequired={true}
              />
              <TextInput
                register={register}
                errors={errors}
                label="Phone"
                name="phone"
                icon={Headset}
                placeholder="+1 234 567 890"
              />
            </div>

            {/* Country */}
            <FormSelectInput
              label="Country"
              options={countries}
              option={selectedCountry}
              setOption={setSelectedCountry}
            />

            {/* Password */}
            <PasswordInput
              register={register}
              errors={errors}
              label="Password"
              name="password"
              icon={Lock}
              placeholder="Create a strong password"
              type="password"
            />

            {/* Email conflict error */}
            {emailErr && (
              <div className="flex items-start gap-2 border border-red-900/50 bg-red-950/20 px-3 py-2.5">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-red-500" />
                <p className="text-red-400/90 text-xs leading-relaxed">
                  {emailErr}
                </p>
              </div>
            )}

            <SubmitButton
              title="Create Account"
              loadingTitle="Creating your account…"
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

          {/* OAuth buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              type="button"
              className="flex items-center justify-center gap-2 border border-[#C8A45D]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#FAF9F6]/80 hover:bg-[#C8A45D]/10 hover:border-[#C8A45D]/50 hover:text-[#FAF9F6] transition-colors"
            >
              <FaGoogle className="w-4 h-4 text-[#DFBE7A]" />
              Google
            </button>
            {/* <button
              onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
              type="button"
              className="flex items-center justify-center gap-2 border border-[#C8A45D]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#FAF9F6]/80 hover:bg-[#C8A45D]/10 hover:border-[#C8A45D]/50 hover:text-[#FAF9F6] transition-colors"
            >
              <FaGithub className="w-4 h-4 text-[#FAF9F6]/70" />
              GitHub
            </button> */}
          </div>

          {/* Login link */}
          <p className="text-center text-sm text-[#FAF9F6]/50">
            Already a member?{" "}
            <Link
              href="/login"
              className="font-medium text-[#C8A45D] hover:text-[#DFBE7A] transition-colors"
            >
              Sign in
            </Link>
          </p>

          {/* Quiet reassurance line */}
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#FAF9F6]/30">
            Discreet Billing · Secure Checkout · Insured Delivery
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