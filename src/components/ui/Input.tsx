import type { InputHTMLAttributes } from "react";

export default function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return (
    <input
      {...rest}
      className={
        "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 " +
        "placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 " +
        "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed " +
        className
      }
    />
  );
}
