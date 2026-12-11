"use client";
import { cn } from "@/lib/utils";
import React, { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { CircleHelp, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
type TextInputProps = {
  register: any;
  errors: any;
  label: string;
  type?: string;
  name: string;
  toolTipText?: string;
  placeholder?: string;
  forgotPasswordLink?: string;
  icon?: any;
};
export default function PasswordInput({
  register,
  errors,
  label,
  type = "text",
  name,
  toolTipText,
  icon,
  placeholder,
  forgotPasswordLink,
}: TextInputProps) {
  const Icon = icon;
  const [passType, setPassType] = useState(type);
  return (
    <div>
      <div className="flex space-x-2 items-center">
        <div className="flex items-center justify-between w-full">
          <label
            htmlFor="password"
            className="block text-[11px] font-medium uppercase tracking-[0.2em] leading-6 text-[#FAF9F6]/60"
          >
            {label}
          </label>
          {forgotPasswordLink && (
            <div className="text-xs">
              <Link
                href={forgotPasswordLink}
                className="font-medium text-[#C8A45D]/80 hover:text-[#DFBE7A] transition-colors tracking-[0.05em]"
              >
                Forgot password?
              </Link>
            </div>
          )}
        </div>
        {toolTipText && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button">
                  <CircleHelp className="w-3.5 h-3.5 text-[#C8A45D]/70" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="border-[#C8A45D]/30 bg-[#131316] text-[#FAF9F6]">
                <p>{toolTipText}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      <div className="mt-2">
        <div className="relative">
          {icon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Icon className="text-[#C8A45D]/60 w-4 h-4" />
            </div>
          )}
          <input
            id={name}
            type={passType}
            {...register(name, {
              required: true,
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
            className={cn(
              "block w-full rounded-none border-0 bg-[#131316] py-2.5 text-[#FAF9F6] shadow-sm ring-1 ring-inset ring-[#C8A45D]/15 placeholder:text-[#FAF9F6]/25 focus:ring-1 focus:ring-inset focus:ring-[#C8A45D] sm:text-sm sm:leading-6 text-sm transition-shadow duration-300",
              (errors[name] && "ring-red-900/60 focus:ring-red-800 pl-9") ||
                (icon && "pl-9")
            )}
            placeholder={placeholder || label}
          />
          <button
            type="button"
            onClick={() =>
              setPassType((prev) => (prev === "password" ? "text" : "password"))
            }
            className="absolute inset-y-0 right-0 flex items-center px-3 text-[#FAF9F6]/40 hover:text-[#DFBE7A] transition-colors"
          >
            {passType === "password" ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors[name] && (
          <span className="mt-1 block text-[11px] uppercase tracking-[0.1em] text-red-400/90">
            {errors[name].message}
          </span>
        )}
      </div>
    </div>
  );
}