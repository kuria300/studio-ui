import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { absoluteUrl } from "@/lib/site";

const PRIVATE_PATHS = [
  "/admin",
  "/account",
  "/checkout",
  "/login",
  "/register",
  "/wishlist",
  "/staff-only",
  "/api/",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  if (process.env.SITE_INDEXABLE !== "true") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
