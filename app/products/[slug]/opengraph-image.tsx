import { ImageResponse } from "next/og";
import { Glyph } from "@/app/opengraph-image";
import { getProduct } from "@/lib/catalog";
import { ksh } from "@/lib/money";

export const alt = "Studio product";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProductOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  const swatches = product?.colors.slice(0, 6) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f3f3f3",
          color: "#141414",
        }}
      >
        <Glyph />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#737373" }}>{product?.category.name ?? "Studio"}</div>
          <div style={{ marginTop: 12, fontSize: 84, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.04 }}>
            {product?.name ?? "Heavyweight basics and quiet footwear"}
          </div>
          {product && (
            <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ fontSize: 44, fontWeight: 700 }}>{ksh(product.price)}</div>
              {product.compareAtPrice !== null && product.compareAtPrice > product.price && (
                <div style={{ fontSize: 34, color: "#9a9a9a", textDecoration: "line-through" }}>
                  {ksh(product.compareAtPrice)}
                </div>
              )}
              <div style={{ display: "flex", gap: 10, marginLeft: 16 }}>
                {swatches.map((c) => (
                  <div
                    key={c.id}
                    style={{ width: 34, height: 34, borderRadius: 17, background: c.hex, border: "2px solid #ffffff" }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    ),
    size,
  );
}
