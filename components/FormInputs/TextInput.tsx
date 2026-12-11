"use client";
import { cn } from "@/lib/utils";
import React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { CircleHelp, Mail } from "lucide-react";
type TextInputProps = {
  register: any;
  errors: any;
  label: string;
  type?: string;
  name: string;
  toolTipText?: string;
  unit?: string;
  placeholder?: string;
  icon?: any;
  isRequired?: boolean;
};
export default function TextInput({
  register,
  errors,
  label,
  type = "text",
  name,
  toolTipText,
  unit,
  icon,
  placeholder,
  isRequired = true,
}: TextInputProps) {
  const Icon = icon;
  return (
    <div>
      <div className="flex space-x-2 items-center">
        <label
          htmlFor={name}
          className="block text-[11px] font-medium uppercase tracking-[0.2em] leading-6 text-[#FAF9F6]/60"
        >
          {label}
        </label>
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
            type={type}
            {...register(`${name}`, { required: isRequired })}
            className={cn(
              "block w-full rounded-none border-0 bg-[#131316] py-2.5 text-[#FAF9F6] shadow-sm ring-1 ring-inset ring-[#C8A45D]/15 placeholder:text-[#FAF9F6]/25 focus:ring-1 focus:ring-inset focus:ring-[#C8A45D] sm:text-sm sm:leading-6 text-sm transition-shadow duration-300",
              (errors[`${name}`] && "ring-red-900/60 focus:ring-red-800") ||
                (icon && "pl-9")
            )}
            placeholder={placeholder || label}
          />
          {unit && (
            <p className="bg-[#1a1a1e] py-2.5 px-3 absolute inset-y-0 right-0 my-0 flex items-center text-[11px] uppercase tracking-[0.15em] text-[#C8A45D]/80 border-l border-[#C8A45D]/15">
              {unit}
            </p>
          )}
        </div>
        {errors[`${name}`] && (
          <span className="mt-1 block text-[11px] uppercase tracking-[0.1em] text-red-400/90">
            {label} is required
          </span>
        )}
      </div>
    </div>
  );
}