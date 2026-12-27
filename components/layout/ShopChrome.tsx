"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

const OWN_LAYOUT = ["/login", "/register", "/admin"];

export const hasOwnLayout = (path: string) =>
  OWN_LAYOUT.some((p) => path === p || path.startsWith(`${p}/`));

export default function ShopChrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  return hasOwnLayout(path) ? null : children;
}
