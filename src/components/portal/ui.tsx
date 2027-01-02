"use client";

import { useId } from "react";

export const inputClass =
  "mt-1.5 w-full border border-ink/40 bg-paper px-3 py-2 text-[15px] focus:border-navy disabled:opacity-60";

export function Field({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[13.5px] text-ink/80">{label}</label>
      <input {...input} id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={inputClass} />
      {hint && <div id={`${id}-hint`} className="mt-1 text-[12.5px] text-ink/70">{hint}</div>}
    </div>
  );
}

export function Area({ label, ...area }: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block text-[13.5px] text-ink/80">
      {label}
      <textarea {...area} className={`${inputClass} min-h-32`} />
    </label>
  );
}

export function Button({
  quiet = false,
  className = "",
  ...rest
}: { quiet?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const skin = quiet
    ? "border-ink/40 text-ink hover:border-navy hover:text-navy"
    : "border-navy bg-navy text-cream hover:bg-ink";
  return (
    <button
      type="button"
      {...rest}
      className={`cursor-pointer border px-5 py-2 text-[14.5px] transition-colors duration-150 disabled:cursor-default disabled:opacity-50 ${skin} ${className}`}
    />
  );
}

/** One line of outcome. Errors interrupt a screen reader; good news waits its turn. */
export function Say({ error, ok }: { error?: string; ok?: string }) {
  return (
    <>
      <div role="alert">
        {error && <div className="mt-4 border-l-2 border-[#a3341f] bg-[#a3341f]/8 px-4 py-2.5 text-[14.5px] text-[#7d2413]">{error}</div>}
      </div>
      <div role="status">
        {ok && <div className="mt-4 border-l-2 border-navy bg-navy/8 px-4 py-2.5 text-[14.5px] text-navy">{ok}</div>}
      </div>
    </>
  );
}

export function Tag({ children, strong = false }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <span className={`inline-block whitespace-nowrap border px-2 py-0.5 text-[12.5px] ${strong ? "border-navy bg-navy text-cream" : "border-ink/35 text-ink/85"}`}>
      {children}
    </span>
  );
}
