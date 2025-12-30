import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  small?: boolean;
};

export default function Button({
  variant = "primary",
  small = false,
  className = "",
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition " +
    "focus:outline-none focus:ring-4 focus:ring-slate-300/40 disabled:opacity-50 disabled:cursor-not-allowed";

  const size = small ? "px-3 py-1.5 text-sm" : "px-4 py-2 text-sm";

  const styles =
    variant === "primary"
      ? "bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
      : variant === "secondary"
      ? "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-sm"
      : variant === "danger"
      ? "bg-rose-600 text-white hover:bg-rose-700 shadow-sm"
      : "bg-transparent text-slate-700 hover:text-slate-900 hover:bg-slate-100";

  return <button className={`${base} ${size} ${styles} ${className}`} {...rest} />;
}
