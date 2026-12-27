"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import DataTable, { type Column } from "@/components/admin/DataTable";
import {
  adminButton,
  adminDangerButton,
  adminGhostButton,
  adminInput,
} from "@/components/admin/controls";
import Sheet from "@/components/UI/Sheet";
import { FormAlert, FormField } from "@/components/UI/FormField";
import { categorySchema, type CategoryFormValues } from "@/lib/adminSchemas";
import { applyApiErrors } from "@/lib/formErrors";
import type { Category } from "@/lib/types";
import { zodResolver } from "@/lib/zodResolver";
import {
  useAdminCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "@/store/services/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";

export default function CategoriesAdmin() {
  const { data, isLoading, error } = useAdminCategoriesQuery();
  const [deleteCategory, { isLoading: deleting }] = useDeleteCategoryMutation();
  const [editing, setEditing] = useState<Category | "new" | null>(null);

  async function onDelete(category: Category) {
    if (!window.confirm(`Delete the ${category.name} category?`)) return;
    try {
      await deleteCategory(category.id).unwrap();
      toast.success(`Deleted ${category.name}`);
    } catch (err) {
      toast.error(
        getApiErrorCode(err) === "CATEGORY_IN_USE"
          ? `${category.name} still has products. Move or delete them first.`
          : getApiErrorMessage(err, "Could not delete the category."),
      );
    }
  }

  const columns: Column<Category>[] = [
    {
      key: "position",
      header: "Order",
      cell: (c) => c.position,
      sortValue: (c) => c.position,
      className: "w-20 tabular-nums",
    },
    {
      key: "name",
      header: "Name",
      cell: (c) => <span className="font-medium">{c.name}</span>,
      sortValue: (c) => c.name,
    },
    {
      key: "slug",
      header: "Slug",
      cell: (c) => <code className="text-[12.5px] text-muted">{c.slug}</code>,
    },
    {
      key: "count",
      header: "Products",
      cell: (c) => c.productCount,
      sortValue: (c) => c.productCount,
      className: "tabular-nums",
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setEditing(c)}
            className={adminGhostButton}
            aria-label={`Edit ${c.name}`}
          >
            <Pencil aria-hidden className="size-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(c)}
            disabled={deleting}
            className={adminDangerButton}
            aria-label={`Delete ${c.name}`}
          >
            <Trash2 aria-hidden className="size-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={data}
        rowKey={(c) => c.id}
        isLoading={isLoading}
        error={error ? getApiErrorMessage(error, "Could not load categories.") : null}
        empty="No categories yet."
        minWidth="min-w-[560px]"
        toolbar={
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={`${adminButton} ml-auto`}
          >
            <Plus aria-hidden className="size-4" /> New category
          </button>
        }
      />
      <Sheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        side="center"
        title={editing === "new" ? "New category" : "Edit category"}
      >
        {editing !== null && (
          <CategoryForm
            key={editing === "new" ? "new" : editing.id}
            category={editing === "new" ? null : editing}
            onDone={() => setEditing(null)}
          />
        )}
      </Sheet>
    </>
  );
}

const FIELDS = ["slug", "name", "position"] as const;

function CategoryForm({ category, onDone }: { category: Category | null; onDone: () => void }) {
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<
    CategoryFormValues,
    unknown,
    { slug: string; name: string; position: number | undefined }
  >({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      slug: category?.slug ?? "",
      name: category?.name ?? "",
      position: category ? String(category.position) : "",
    },
  });

  async function onSubmit(values: { slug: string; name: string; position: number | undefined }) {
    setFormError(null);
    try {
      if (category) await updateCategory({ id: category.id, ...values }).unwrap();
      else await createCategory(values).unwrap();
      toast.success(category ? `Saved ${values.name}` : `Created ${values.name}`);
      onDone();
    } catch (error) {
      if (getApiErrorCode(error) === "CONFLICT") {
        setError("slug", { type: "server", message: "Another category already uses this slug" });
        return;
      }
      setFormError(applyApiErrors(error, setError, FIELDS, "Could not save the category."));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 pt-2">
      <FormField id="cat-name" label="Name" error={errors.name}>
        {(aria) => <input {...aria} className={adminInput} {...register("name")} />}
      </FormField>
      <FormField
        id="cat-slug"
        label="Slug"
        hint="Used in links, e.g. /shop?category=hoodies"
        error={errors.slug}
      >
        {(aria) => <input {...aria} className={adminInput} {...register("slug")} />}
      </FormField>
      <FormField
        id="cat-position"
        label="Order"
        hint="Lower numbers come first. Leave empty for the end."
        error={errors.position}
      >
        {(aria) => (
          <input {...aria} inputMode="numeric" className={adminInput} {...register("position")} />
        )}
      </FormField>
      {formError && <FormAlert>{formError}</FormAlert>}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onDone} className={adminGhostButton}>
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className={adminButton}>
          {isSubmitting ? "Saving…" : category ? "Save category" : "Create category"}
        </button>
      </div>
    </form>
  );
}
