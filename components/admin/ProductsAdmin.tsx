"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import DataTable, { type Column } from "@/components/admin/DataTable";
import {
  Pager,
  Switch,
  adminButton,
  adminDangerButton,
  adminGhostButton,
  adminInput,
} from "@/components/admin/controls";
import ProductVisual from "@/components/UI/ProductVisual";
import { ksh } from "@/lib/money";
import type { AdminProductListItem } from "@/lib/types";
import {
  useAdminCategoriesQuery,
  useAdminProductsQuery,
  useDeleteProductMutation,
  useUpdateProductMutation,
} from "@/store/services/adminApi";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";

const PAGE_SIZE = 20;

export default function ProductsAdmin() {
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, error } = useAdminProductsQuery({
    q: q || undefined,
    category: category || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const { data: categories } = useAdminCategoriesQuery();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(text.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  async function toggleActive(p: AdminProductListItem, isActive: boolean) {
    try {
      await updateProduct({ id: p.id, isActive }).unwrap();
      toast.success(
        isActive ? `${p.name} is live in the shop` : `${p.name} is hidden from the shop`,
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not change visibility."));
    }
  }

  async function onDelete(p: AdminProductListItem) {
    if (!window.confirm(`Delete ${p.name}? Its colours, sizes and photos go with it.`)) return;
    try {
      await deleteProduct(p.id).unwrap();
      toast.success(`Deleted ${p.name}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not delete the product."));
    }
  }

  const columns: Column<AdminProductListItem>[] = [
    {
      key: "name",
      header: "Product",
      sortValue: (p) => p.name,
      cell: (p) => (
        <div className="flex items-center gap-3">
          <span className="size-11 shrink-0 overflow-hidden rounded-[12px]">
            <ProductVisual
              image={p.image}
              silhouette={p.silhouette}
              hex={p.colors[0]?.hex ?? "#c9c9c6"}
              label={p.name}
              sizes="44px"
            />
          </span>
          <span className="min-w-0">
            <Link
              href={`/admin/products/${p.id}`}
              className="block truncate font-medium hover:underline"
            >
              {p.name}
            </Link>
            <code className="text-[12px] text-dim">{p.slug}</code>
          </span>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortValue: (p) => p.category.name,
      cell: (p) => p.category.name,
    },
    {
      key: "price",
      header: "Price",
      sortValue: (p) => p.price,
      className: "tabular-nums",
      cell: (p) => (
        <span>
          {ksh(p.price)}
          {p.compareAtPrice !== null && <s className="ml-1.5 text-dim">{ksh(p.compareAtPrice)}</s>}
        </span>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      sortValue: (p) => p.totalStock,
      className: "tabular-nums",
      cell: (p) => (
        <span className={p.totalStock === 0 ? "font-medium text-sale" : undefined}>
          {p.totalStock}
        </span>
      ),
    },
    {
      key: "active",
      header: "In shop",
      sortValue: (p) => (p.isActive ? 1 : 0),
      cell: (p) => (
        <Switch
          checked={p.isActive}
          onChange={(next) => toggleActive(p, next)}
          label={`Show ${p.name} in the shop`}
        />
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <Link href={`/admin/products/${p.id}`} className={adminGhostButton}>
            <Pencil aria-hidden className="size-3.5" /> Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(p)}
            disabled={deleting}
            className={adminDangerButton}
            aria-label={`Delete ${p.name}`}
          >
            <Trash2 aria-hidden className="size-3.5" />
          </button>
        </div>
      ),
    },
  ];

  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <DataTable
      columns={columns}
      rows={data?.items}
      rowKey={(p) => p.id}
      isLoading={isLoading}
      error={error ? getApiErrorMessage(error, "Could not load products.") : null}
      empty={q || category ? "No products match." : "No products yet."}
      toolbar={
        <>
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dim"
            />
            <label htmlFor="admin-product-search" className="sr-only">
              Search products
            </label>
            <input
              id="admin-product-search"
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search by name"
              className={`${adminInput} pl-9`}
            />
          </div>
          <label htmlFor="admin-product-category" className="sr-only">
            Category
          </label>
          <select
            id="admin-product-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className={`${adminInput} w-auto`}
          >
            <option value="">All categories</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          {isFetching && !isLoading && <span className="text-[12.5px] text-dim">Updating…</span>}
          <Link href="/admin/products/new" className={`${adminButton} ml-auto`}>
            <Plus aria-hidden className="size-4" /> New product
          </Link>
        </>
      }
      footer={data && <Pager page={page} pages={pages} total={data.total} onPage={setPage} />}
    />
  );
}
