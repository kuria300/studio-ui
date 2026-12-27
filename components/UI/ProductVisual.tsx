"use client";
import { useState } from "react";
import Image from "next/image";
import Silhouette, { tintFor } from "@/components/UI/Silhouette";
import type { Silhouette as SilhouetteKind } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductVisualProps {
  image: { url: string; alt: string } | null;
  silhouette: SilhouetteKind;
  hex: string;
  label: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  zoom?: boolean;
}

const isRemote = (url: string) => /^https?:\/\//i.test(url);

export default function ProductVisual({
  image,
  silhouette,
  hex,
  label,
  sizes,
  priority,
  className,
  zoom,
}: ProductVisualProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const photo = image && image.url !== failedUrl ? image : null;

  return (
    <div
      data-product-visual
      className={cn("relative size-full overflow-hidden", className)}
      style={photo ? { background: "#ececea" } : { background: tintFor(hex) }}
    >
      {photo ? (
        <Image
          src={photo.url}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={isRemote(photo.url)}
          onError={() => setFailedUrl(photo.url)}
          className={cn("object-cover", zoom && "scale-[1.9] object-[50%_35%]")}
        />
      ) : (
        <div role="img" aria-label={label} className="absolute inset-0 grid place-items-center">
          <Silhouette
            kind={silhouette}
            hex={hex}
            className={cn(
              "w-[72%] transition-transform duration-500",
              zoom && "w-[150%] translate-y-[8%]",
            )}
          />
        </div>
      )}
    </div>
  );
}
