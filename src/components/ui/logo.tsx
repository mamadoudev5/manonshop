import Link from "next/link";
import { cn } from "@/lib/utils";

/** Emblème : sac de courses avec un M. Dessiné en SVG, net à toutes les tailles. */
export function LogoMark({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="6 6 52 56" aria-hidden="true" className={cn("h-10 w-auto shrink-0", className)}>
      <defs>
        <linearGradient id="ms-bag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <path d="M23 25V19a9 9 0 0 1 18 0v6" fill="none" stroke={light ? "#ffffff" : "#0b1f4d"} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M13 24h38l3 28a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="url(#ms-bag)" />
      <path d="M21 50V32h4.2L32 42l6.8-10H43v18h-4.2V39.5L32 49l-6.8-9.5V50z" fill="#fff" />
    </svg>
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="ManonShop, accueil" className={cn("flex items-center gap-2.5", className)}>
      <LogoMark light={light} />
      <span className="text-2xl font-extrabold tracking-tight">
        <span className={light ? "text-white" : "text-navy"}>Manon</span>
        <span className={light ? "text-[#93b4ff]" : "text-brand"}>Shop</span>
      </span>
    </Link>
  );
}
