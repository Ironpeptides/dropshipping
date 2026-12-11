import { cn } from "@/lib/utils";
import { Loader, Plus } from "lucide-react";
import React from "react";
type SubmitButtonProps = {
  title: string;
  loadingTitle?: string;
  className?: string;
  loaderIcon?: any;
  buttonIcon?: any;
  loading: boolean;
  showIcon?: boolean;
  size?: "default" | "sm" | "lg" | "icon" | null | undefined;
};
export default function SubmitButton({
  title,
  loadingTitle = "Saving Please wait...",
  loading,
  className,
  loaderIcon = Loader,
  buttonIcon = Plus,
  showIcon = true,
}: SubmitButtonProps) {
  const LoaderIcon = loaderIcon;
  const ButtonIcon = buttonIcon;
  return (
    <>
      {loading ? (
        <button
          type="button"
          disabled
          className={cn(
            "items-center flex justify-center rounded-none bg-[#C8A45D]/30 px-3 py-3 text-xs font-medium uppercase tracking-[0.2em] leading-6 text-[#FAF9F6]/60 border border-[#C8A45D]/30 cursor-not-allowed transition-colors",
            className
          )}
        >
          <LoaderIcon className="w-4 h-4 animate-spin mr-2 text-[#DFBE7A]" />
          {loadingTitle}
        </button>
      ) : (
        <button
          type="submit"
          className={cn(
            "group relative flex items-center justify-center overflow-hidden rounded-none bg-[#C8A45D] px-3 py-3 text-xs font-semibold uppercase tracking-[0.2em] leading-6 text-[#09090B] transition-all duration-300 hover:bg-[#DFBE7A] hover:shadow-[0_0_30px_rgba(200,164,93,0.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A45D]",
            className
          )}
        >
          {/* Sheen sweep on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
          />
          {showIcon && <ButtonIcon className="w-4 h-4 mr-2" />}
          {title}
        </button>
      )}
    </>
  );
}