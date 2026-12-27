export const SILHOUETTES = ["HOODIE", "TEE", "SHOE", "COAT", "PANTS", "BEANIE"] as const;
export type Silhouette = (typeof SILHOUETTES)[number];

export type Role = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  position: number;
  productCount: number;
}

export interface Color {
  id: string;
  name: string;
  hex: string;
}

export interface ProductListItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  badgeDark: boolean;
  silhouette: Silhouette;
  category: { slug: string; name: string };
  colors: Color[];
  image: { url: string; alt: string } | null;
}

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export interface Variant {
  id: string;
  colorId: string;
  size: string;
  sku: string;
  stock: number;
}

export interface DetailImage {
  id: string;
  url: string;
  alt: string;
  colorId: string | null;
  position: number;
}

export interface ProductDetails {
  fabric?: string;
  specs?: [string, string][];
  fit?: string;
  sustainability?: string;
  shipping?: string;
}

export interface SizeGuideRow {
  size: string;
  chest: string;
  length: string;
  sleeve: string;
}

export interface SizeGuide {
  unit: string;
  rows: SizeGuideRow[];
}

export interface ProductDetail {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  badgeDark: boolean;
  silhouette: Silhouette;
  details: ProductDetails | null;
  category: { id: string; slug: string; name: string };
  colors: Color[];
  images: DetailImage[];
  variants: Variant[];
  sizes: string[];
  sizeGuide: SizeGuide | null;
  related: ProductListItem[];
}

export interface CartItem {
  id: string;
  quantity: number;
  variant: { id: string; size: string; sku: string; stock: number };
  color: { name: string; hex: string };
  product: ProductListItem;
  lineTotal: number;
}

export interface Cart {
  items: CartItem[];
  count: number;
  subtotal: number;
}

export type ProductSort = "latest" | "price_asc" | "price_desc";

export interface ProductQuery {
  category?: string;
  q?: string;
  onSale?: boolean;
  minPrice?: number;
  maxPrice?: number;
  colour?: string;
  size?: string;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export interface AdminProductListItem extends ProductListItem {
  isActive: boolean;
  totalStock: number;
}

export interface AdminProductDetail extends Omit<ProductDetail, "sizeGuide" | "related"> {
  isActive: boolean;
  totalStock: number;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod = "MPESA" | "CARD";
export type DeliveryOptionId = "STANDARD" | "NEXT_DAY";
export type OrderStatus =
  "PENDING_PAYMENT" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "EXPIRED" | "NEEDS_REVIEW";

export interface DeliveryOptionInfo {
  id: DeliveryOptionId;
  label: string;
  description: string;
  fee: number | null;
  freeFrom: number | null;
}

export interface CheckoutOptions {
  currency: "KES";
  paymentsAvailable: boolean;
  paymentMethods: PaymentMethod[];
  reservationMinutes: number;
  counties: string[];
  delivery: { freeDeliveryThreshold: number; options: DeliveryOptionInfo[] };
}

export interface OrderItem {
  productName: string;
  productSlug: string;
  colorName: string;
  size: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  number: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  deliveryOption: DeliveryOptionId;
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: "KES";
  shipping: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2: string | null;
    town: string;
    county: string;
    notes: string | null;
  };
  items: OrderItem[];
  itemCount: number;
  reservedUntil: string;
  createdAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
}

export interface AdminOrder extends Order {
  id: string;
  userId: string;
  email: string;
  paymentReference: string;
  emails: {
    confirmationSentAt: string | null;
    adminAlertSentAt: string | null;
    shippedSentAt: string | null;
  };
}

export type PaymentStart =
  | { method: "CARD"; authorizationUrl: string }
  | { method: "MPESA"; status: string; displayText: string };

export interface CheckoutResult {
  order: Order;
  payment: PaymentStart;
}
