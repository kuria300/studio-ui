"use client";
import { openCookieSettings } from "@/lib/consent";
import { cn } from "@/lib/utils";

export default function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={cn("text-left", className)}>
      Cookie settings
    </button>
  );
}
