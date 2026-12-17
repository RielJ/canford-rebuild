import { cx } from "@/lib/cx";

/*
 * Class recipes for DS 07 (Component library) and DS 08 (Variants & states).
 * Shared by .astro components and React islands so both render the same part.
 * Hover styles rely on Tailwind v4's `hover:` being gated by @media (hover: hover).
 */

export type ButtonVariant =
  | "primary" // canford-900 on limestone
  | "secondary" // outline on limestone
  | "inverse" // limestone button on ink or a photo
  | "outline-inverse" // outline on ink or a photo
  | "link" // text link on limestone
  | "link-inverse"; // text link on ink or a photo

export type ButtonSize = "sm" | "md" | "lg";

const BUTTON_BASE =
  "inline-flex shrink-0 items-center justify-center gap-2.5 rounded-xs font-medium whitespace-nowrap select-none transition-[background-color,border-color,color,scale] duration-(--duration-quick) ease-standard active:scale-(--motion-scale-press) disabled:pointer-events-none disabled:opacity-(--opacity-disabled) aria-disabled:pointer-events-none aria-disabled:opacity-(--opacity-disabled)";

const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: "h-btn-sm px-5 text-sm leading-5",
  md: "h-btn-md px-btn-x text-[15px] leading-5",
  lg: "h-btn-lg px-8 text-base leading-5",
};

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-action text-action-text hover:bg-action-hover active:bg-action-pressed",
  secondary:
    "border border-action text-action hover:bg-action-subtle active:bg-canford-100 active:border-canford-700",
  inverse: "bg-limestone-50 text-canford-900 hover:bg-limestone-100 active:bg-limestone-200",
  "outline-inverse":
    "border border-limestone-50/56 text-limestone-50 hover:border-limestone-50 hover:bg-limestone-50/6 active:bg-limestone-50/12",
  link: "",
  "link-inverse": "",
};

const LINK_BASE =
  "inline-flex items-center gap-2.5 font-medium underline decoration-1 underline-offset-[7px] transition-[color,text-decoration-thickness] duration-(--duration-quick) ease-standard hover:decoration-2";

export function buttonClass(opts: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  className?: string | undefined;
}): string {
  const { variant = "primary", size = "md", full = false, className } = opts;
  if (variant === "link" || variant === "link-inverse") {
    return cx(
      LINK_BASE,
      size === "sm" ? "text-sm" : "text-[15px]",
      variant === "link"
        ? "text-action decoration-action hover:text-action-hover"
        : "text-text-on-photo decoration-text-on-photo-tertiary hover:decoration-text-on-photo",
      className,
    );
  }
  return cx(BUTTON_BASE, BUTTON_SIZE[size], BUTTON_VARIANT[variant], full && "w-full", className);
}

/* ── Chips (DS 07 · 08 · Dark chip; DS 07 · Option chips) ──────────── */

export type ChipTone = "dark" | "light";

export function chipClass(opts: { tone?: ChipTone; className?: string | undefined }): string {
  const { tone = "dark", className } = opts;
  return cx(
    "relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm leading-5 whitespace-nowrap transition-[background-color,border-color,color] duration-(--duration-quick) ease-standard",
    tone === "dark"
      ? "border-control-border-on-dark text-text-on-photo hover:border-limestone-50/48 hover:bg-limestone-50/6 aria-pressed:border-limestone-50 aria-pressed:bg-limestone-50 aria-pressed:text-canford-950 aria-checked:border-limestone-50 aria-checked:bg-limestone-50 aria-checked:text-canford-950"
      : "border-border-strong text-text hover:border-border-control aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-action-text aria-checked:border-action aria-checked:bg-action aria-checked:text-action-text",
    className,
  );
}

/* ── Round arrow and prev / next (DS 07 · 08 controls on ink) ─────── */

export function roundButtonClass(opts: { size?: "sm" | "md"; className?: string | undefined }): string {
  const { size = "md", className } = opts;
  return cx(
    "inline-flex shrink-0 items-center justify-center rounded-full border border-control-border-on-dark text-text-on-photo transition-[background-color,border-color,color] duration-(--duration-quick) ease-standard hover:border-limestone-50 hover:bg-limestone-50 hover:text-canford-950 disabled:opacity-(--opacity-disabled)",
    size === "md" ? "size-11" : "size-10",
    className,
  );
}

/* ── Fields (DS 07 · Inputs; DS 08 · Fields and focus) ───────────── */

/**
 * DS 07 text field. `md` is the form height (52 px, --input-height); `compact` matches a md
 * button (48 px) for inline pairs such as the footer newsletter.
 */
export function fieldClass(opts: {
  tone?: "light" | "dark";
  size?: "md" | "compact";
  className?: string | undefined;
}): string {
  const { tone = "light", size = "md", className } = opts;
  return cx(
    size === "md" ? "h-input" : "h-btn-md",
    "w-full rounded-xs border px-4 text-base leading-6 transition-[border-color,box-shadow] duration-(--duration-quick) ease-standard placeholder:text-text-tertiary focus-visible:outline-none",
    tone === "light"
      ? "border-border-control bg-bg-raised text-text hover:border-ink-700 focus:border-canford-600 focus:shadow-[inset_0_0_0_1px_var(--color-canford-600)] aria-invalid:border-danger aria-invalid:shadow-[inset_0_0_0_1px_var(--color-danger)] read-only:border-dashed read-only:bg-bg-sunken"
      : "border-limestone-50/40 bg-transparent text-text-on-photo placeholder:text-canford-200 hover:border-limestone-50/64 focus:border-limestone-50 focus:shadow-[inset_0_0_0_1px_var(--color-limestone-50)] aria-invalid:border-flag-100",
    className,
  );
}

export const labelClass = "text-sm leading-5 font-medium text-text";
export const hintClass = "text-xs leading-xs text-text-secondary";
export const errorClass = "flex items-center gap-1.5 text-xs leading-xs text-danger";
