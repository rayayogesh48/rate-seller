import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline";

const base =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-[650] leading-5 tracking-[-0.1px] " +
  "transition-[background-color,border-color,opacity,transform] duration-150 ease-out active:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary " +
  "disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100";

const variants: Record<Variant, string> = {
  primary: "border border-primary bg-primary text-white hover:enabled:bg-primary-hover hover:enabled:border-primary-hover",
  outline: "border border-outline bg-white text-ink hover:enabled:bg-[#F6F6F6]",
};

export function Button({
  variant = "primary",
  loading = false,
  className = "",
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {loading && (
        <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      {children}
    </button>
  );
}
