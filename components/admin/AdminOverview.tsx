"use client";
import Link from "next/link";
import { useAdminAllProductsQuery, useAdminCategoriesQuery } from "@/store/services/adminApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export default function AdminOverview() {
  const products = useAdminAllProductsQuery();
  const categories = useAdminCategoriesQuery();

  if (products.error || categories.error) {
    return (
      <p role="alert" className="rounded-[28px] bg-white p-8 text-center text-sale">
        {getApiErrorMessage(products.error ?? categories.error, "Could not load the overview.")}
      </p>
    );
  }

  const list = products.data;
  const stats = [
    { label: "Products", value: list?.length, href: "/admin/products" },
    {
      label: "Live in the shop",
      value: list?.filter((p) => p.isActive).length,
      href: "/admin/products",
    },
    { label: "Hidden", value: list?.filter((p) => !p.isActive).length, href: "/admin/products" },
    {
      label: "Out of stock",
      value: list?.filter((p) => p.totalStock === 0).length,
      href: "/admin/products",
    },
    {
      label: "Units in stock",
      value: list?.reduce((sum, p) => sum + p.totalStock, 0),
      href: "/admin/products",
    },
    { label: "Categories", value: categories.data?.length, href: "/admin/categories" },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="press rounded-[28px] bg-white p-5 hover:shadow-[0_1px_0_rgba(0,0,0,.04)] sm:p-6"
          >
            <span className="display block text-[clamp(2rem,4vw,2.75rem)] tabular-nums">
              {s.value === undefined ? "–" : s.value.toLocaleString("en-KE")}
            </span>
            <span className="mt-1 block text-[14px] text-muted">{s.label}</span>
          </Link>
        ))}
      </div>
      {list && list.some((p) => p.totalStock > 0 && p.totalStock <= 10) && (
        <section className="rounded-[28px] bg-white p-5 sm:p-6">
          <h2 className="display text-[20px]">Running low</h2>
          <ul className="mt-3 divide-y divide-line">
            {list
              .filter((p) => p.totalStock > 0 && p.totalStock <= 10)
              .map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-[14px]">
                  <Link href={`/admin/products/${p.id}`} className="font-medium hover:underline">
                    {p.name}
                  </Link>
                  <span className="tabular-nums text-sale">{p.totalStock} left</span>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
