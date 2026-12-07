"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({className,...props}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border bg-card text-fg shadow-sm", className)} {...props} />;
}
export function CardHeader({className,...props}: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn("p-5 pb-2", className)} {...props} />; }
export function CardTitle({className,...props}: React.HTMLAttributes<HTMLHeadingElement>) { return <h3 className={cn("text-base font-semibold", className)} {...props} />; }
export function CardContent({className,...props}: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn("p-5 pt-2", className)} {...props} />; }
export function Button({className, variant="default", size="md", ...props}: React.ButtonHTMLAttributes<HTMLButtonElement> & {variant?: "default"|"outline"|"ghost"|"danger"; size?: "md"|"sm"}) {
  const v = {default:"bg-brand-600 text-white hover:bg-brand-700", outline:"border bg-transparent hover:bg-brand-50 dark:hover:bg-brand-900/30", ghost:"hover:bg-brand-50 dark:hover:bg-brand-900/30", danger:"bg-red-600 text-white hover:bg-red-700"}[variant];
  const s = size==="sm"?"h-8 px-3 text-xs":"h-10 px-4 text-sm";
  return <button className={cn("inline-flex items-center justify-center rounded-xl font-medium transition disabled:opacity-50", v, s, className)} {...props} />;
}
export function Input({className,...props}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("h-10 w-full rounded-xl border bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-brand-400", className)} {...props} />;
}
export function Badge({className, tone="default", ...props}: React.HTMLAttributes<HTMLSpanElement> & {tone?: "default"|"green"|"red"|"amber"|"purple"}) {
  const t = {default:"bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200", green:"bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200", red:"bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200", amber:"bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200", purple:"bg-brand-100 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200"}[tone];
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", t, className)} {...props} />;
}
export function Select({className,...props}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn("h-10 rounded-xl border bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-brand-400", className)} {...props} />;
}
