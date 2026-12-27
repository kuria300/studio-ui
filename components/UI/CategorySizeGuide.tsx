"use client";
import { useState } from "react";
import Sheet from "@/components/UI/Sheet";
import SizeGuide from "@/components/UI/SizeGuide";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useGetSizeGuideQuery } from "@/store/services/catalogApi";
import { getApiErrorCode, getApiErrorMessage } from "@/store/api/getApiErrorMessage";

interface CategorySizeGuideProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  initialSlug?: string | null;
}

export default function CategorySizeGuide({
  open,
  onClose,
  categories,
  initialSlug,
}: CategorySizeGuideProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const slug = picked ?? initialSlug ?? categories[0]?.slug ?? "";
  const close = () => {
    setPicked(null);
    onClose();
  };
  const { data, error, isFetching } = useGetSizeGuideQuery(slug, { skip: !open || !slug });
  const current = categories.find((c) => c.slug === slug);

  return (
    <Sheet open={open} onClose={close} side="center" title="Size guide">
      <div className="no-scrollbar -mx-5 mb-4 flex gap-1.5 overflow-x-auto px-5">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setPicked(c.slug)}
            aria-pressed={c.slug === slug}
            className={cn(
              "press h-9 shrink-0 rounded-full px-4 text-[13.5px] font-medium",
              c.slug === slug ? "bg-ink text-white" : "bg-soft hover:bg-soft2",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      {isFetching ? (
        <p className="py-10 text-center text-[14px] text-muted">Loading the size guide…</p>
      ) : error ? (
        <p className="rounded-[20px] bg-soft px-5 py-8 text-center text-[14.5px] text-muted">
          {getApiErrorCode(error) === "SIZE_GUIDE_NOT_FOUND"
            ? `${current?.name ?? "This category"} has no size guide yet. Product pages list the sizes each piece comes in.`
            : getApiErrorMessage(error, "Could not load the size guide.")}
        </p>
      ) : data ? (
        <SizeGuide guide={data} />
      ) : null}
    </Sheet>
  );
}
