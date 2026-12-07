import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function fmtDate(v?: string | null) { if (!v) return "—"; const d = new Date(v); return isNaN(d.getTime()) ? v : d.toLocaleString(); }
