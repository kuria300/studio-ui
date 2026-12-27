import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)}>
      <path d="M5 20 9.5 4H12L7.5 20Z" fill="currentColor" />
      <path d="M10.5 20 15 4h2.5L13 20Z" fill="currentColor" opacity=".55" />
      <path d="M16 20 20.5 4H23l-4.5 16Z" fill="currentColor" opacity=".25" />
    </svg>
  );
}

export default function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label="Studio home"
      className={cn("press inline-flex items-center gap-1.5 rounded-full", className)}
    >
      <LogoGlyph />
      <span className="display text-[19px] tracking-[0.02em]">STUDIO</span>
    </Link>
  );
}
