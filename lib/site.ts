import { FREE_DELIVERY_THRESHOLD } from "@/lib/constants";
import { ksh } from "@/lib/money";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001").replace(
  /\/$/,
  "",
);
export const SITE_NAME = "Studio";
export const SITE_TAGLINE = "Heavyweight basics and quiet footwear";
export const SITE_DESCRIPTION =
  "Heavy cotton hoodies, clean tees, tailored outerwear and minimalist sneakers. Prices in KSh.";
export const CURRENCY = "KES";

export const absoluteUrl = (path = "/") => new URL(path, `${SITE_URL}/`).toString();

export const POLICIES = {
  freeDeliveryRule: `Standard delivery is free on orders of ${ksh(FREE_DELIVERY_THRESHOLD)} or more; below that, the fee is shown at checkout.`,
  standardDeliveryTime: "Standard delivery takes 2–3 business days.",
  nextDayDelivery: `Next-day delivery costs ${ksh(2000)} on any order.`,
  returns: "Returns are free within 30 days.",
  returnDays: 30,
} as const;

export const BUSINESS = {
  legalName: "",
  postalAddress: "",
  contactEmail: "",
  dataProtectionOfficer: "",
  odpcRegistration: "",
} as const;

export const businessDetailsMissing = () => Object.values(BUSINESS).some((value) => value === "");
