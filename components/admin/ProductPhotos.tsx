"use client";
import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ImageUp, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import {
  Panel,
  adminButton,
  adminDangerButton,
  adminGhostButton,
  adminInput,
} from "@/components/admin/controls";
import ProductVisual from "@/components/UI/ProductVisual";
import { FormField } from "@/components/UI/FormField";
import {
  imageSchema,
  photoDetailsSchema,
  photoEditSchema,
  type ImageFormValues,
  type PhotoDetailsValues,
  type PhotoEditValues,
} from "@/lib/adminSchemas";
import { applyApiErrors } from "@/lib/formErrors";
import { PHOTO_ACCEPT, photoProblem } from "@/lib/photoUpload";
import type { AdminProductDetail, Color, DetailImage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { zodResolver } from "@/lib/zodResolver";
import { getApiErrorMessage } from "@/store/api/getApiErrorMessage";
import {
  useAddImageMutation,
  useDeleteImageMutation,
  useReplaceImageFileMutation,
  useUpdateImageMutation,
  useUploadImageMutation,
} from "@/store/services/adminApi";

function ColorOptions({ colors }: { colors: Color[] }) {
  return (
    <>
      <option value="">All colours</option>
      {colors.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </>
  );
}

type Chosen = { file: File; preview: string };

function useChosenPhoto() {
  const [chosen, setChosen] = useState<Chosen | null>(null);
  useEffect(() => {
    if (!chosen) return;
    return () => URL.revokeObjectURL(chosen.preview);
  }, [chosen]);
  const choose = (file: File | null) =>
    setChosen(file ? { file, preview: URL.createObjectURL(file) } : null);
  return [chosen, choose] as const;
}

export default function ProductPhotos({ product }: { product: AdminProductDetail }) {
  return (
    <Panel
      title="Photos"
      description="Upload JPEG, PNG or WebP photos up to 5 MB; they are stored in the shop's bucket. Tie a photo to a colour to show it when that colour is picked."
    >
      {product.images.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {product.images.map((image) => (
            <PhotoCard key={image.id} product={product} image={image} />
          ))}
        </ul>
      ) : (
        <p className="rounded-[18px] bg-soft px-4 py-6 text-center text-[14px] text-muted">
          No photos. The shop draws the {product.silhouette.toLowerCase()} silhouette in each colour
          instead.
        </p>
      )}
      <UploadForm product={product} />
      <details className="mt-3 rounded-[18px] bg-soft px-3 py-2">
        <summary className="cursor-pointer py-1 text-[13px] text-muted">
          Add a photo by URL instead
        </summary>
        <UrlForm product={product} />
      </details>
    </Panel>
  );
}

function PhotoCard({ product, image }: { product: AdminProductDetail; image: DetailImage }) {
  const [editing, setEditing] = useState(false);
  const [replaceImageFile, { isLoading: replacing }] = useReplaceImageFileMutation();
  const [deleteImage, { isLoading: deleting }] = useDeleteImageMutation();
  const fileInput = useRef<HTMLInputElement>(null);
  const color = product.colors.find((c) => c.id === image.colorId);

  async function onReplace(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = photoProblem(file);
    if (problem) {
      toast.error(problem);
      return;
    }
    try {
      await replaceImageFile({ productId: product.id, imageId: image.id, file }).unwrap();
      toast.success("Photo replaced");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not replace the photo."));
    }
  }

  async function onRemove() {
    if (!window.confirm("Remove this photo?")) return;
    try {
      await deleteImage({ productId: product.id, imageId: image.id }).unwrap();
      toast.success("Photo removed");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not remove the photo."));
    }
  }

  return (
    <li className="rounded-[20px] bg-soft p-2">
      <div className="relative aspect-square overflow-hidden rounded-[14px]">
        <ProductVisual
          image={{ url: image.url, alt: image.alt }}
          silhouette={product.silhouette}
          hex={color?.hex ?? "#c9c9c6"}
          label={image.alt}
          sizes="200px"
        />
        {replacing && (
          <div className="absolute inset-0 grid place-items-center bg-white/70 text-[13px]">
            Uploading…
          </div>
        )}
      </div>
      {editing ? (
        <EditPhotoForm product={product} image={image} onDone={() => setEditing(false)} />
      ) : (
        <>
          <p className="mt-2 truncate px-1 text-[12.5px]" title={image.alt}>
            {image.alt}
          </p>
          <p className="truncate px-1 text-[12px] text-dim">{color?.name ?? "All colours"}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={adminGhostButton}
              aria-label={`Edit details of ${image.alt}`}
            >
              <Pencil aria-hidden className="size-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={replacing}
              className={adminGhostButton}
              aria-label={`Replace the file of ${image.alt}`}
            >
              <RefreshCw aria-hidden className="size-3.5" /> Replace
            </button>
            <button
              type="button"
              onClick={onRemove}
              disabled={deleting}
              className={adminDangerButton}
              aria-label={`Remove ${image.alt}`}
            >
              <Trash2 aria-hidden className="size-3.5" /> Remove
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept={PHOTO_ACCEPT}
            onChange={onReplace}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
          />
        </>
      )}
    </li>
  );
}

function EditPhotoForm({
  product,
  image,
  onDone,
}: {
  product: AdminProductDetail;
  image: DetailImage;
  onDone: () => void;
}) {
  const [updateImage] = useUpdateImageMutation();
  const id = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PhotoEditValues, unknown, { alt: string; colorId: string | null }>({
    resolver: zodResolver(photoEditSchema),
    defaultValues: { alt: image.alt, colorId: image.colorId ?? "" },
  });

  async function onSubmit(values: { alt: string; colorId: string | null }) {
    try {
      await updateImage({ productId: product.id, imageId: image.id, ...values }).unwrap();
      toast.success("Photo updated");
      onDone();
    } catch (error) {
      const message = applyApiErrors(
        error,
        setError,
        ["alt", "colorId"],
        "Could not update the photo.",
      );
      if (message) toast.error(message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-2 grid gap-2 px-1">
      <FormField id={`${id}-alt`} label="Alt text" error={errors.alt}>
        {(aria) => <input {...aria} className={adminInput} {...register("alt")} />}
      </FormField>
      <FormField id={`${id}-color`} label="Colour" error={errors.colorId}>
        {(aria) => (
          <select {...aria} className={adminInput} {...register("colorId")}>
            <ColorOptions colors={product.colors} />
          </select>
        )}
      </FormField>
      <div className="flex gap-1">
        <button type="submit" disabled={isSubmitting} className={adminButton}>
          Save
        </button>
        <button type="button" onClick={onDone} className={adminGhostButton}>
          <X aria-hidden className="size-3.5" /> Cancel
        </button>
      </div>
    </form>
  );
}

function UploadForm({ product }: { product: AdminProductDetail }) {
  const [uploadImage] = useUploadImageMutation();
  const [chosen, setChosen] = useChosenPhoto();
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [inputKey, setInputKey] = useState(0);
  const fileInputId = useId();
  const file = chosen?.file ?? null;
  const preview = chosen?.preview ?? null;
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<
    PhotoDetailsValues,
    unknown,
    { alt: string | undefined; colorId: string | undefined }
  >({
    resolver: zodResolver(photoDetailsSchema),
    defaultValues: { alt: "", colorId: "" },
  });

  function choose(next: File | undefined) {
    if (!next) return;
    const problem = photoProblem(next);
    setFileError(problem);
    setChosen(problem ? null : next);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    choose(event.dataTransfer.files[0]);
  }

  async function onSubmit(values: { alt: string | undefined; colorId: string | undefined }) {
    if (!file) {
      setFileError("Choose a photo to upload.");
      return;
    }
    try {
      await uploadImage({ productId: product.id, file, ...values }).unwrap();
      toast.success("Photo uploaded");
      setChosen(null);
      setInputKey((key) => key + 1);
      reset({ alt: "", colorId: values.colorId ?? "" });
    } catch (error) {
      const message = applyApiErrors(
        error,
        setError,
        ["alt", "colorId"],
        "Could not upload the photo.",
      );
      if (message) setFileError(message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-4 grid gap-3 rounded-[18px] bg-soft p-3 md:grid-cols-[1.2fr_1fr_0.8fr_auto] md:items-start"
    >
      <div>
        <label
          htmlFor={fileInputId}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex min-h-[88px] cursor-pointer items-center gap-3 rounded-[14px] border border-dashed border-line bg-white p-2 text-[13px] text-muted",
            dragging && "border-ink bg-soft",
            fileError && "border-sale",
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-[72px] rounded-[10px] object-cover" />
          ) : (
            <span className="grid size-[72px] place-items-center rounded-[10px] bg-soft">
              <ImageUp aria-hidden className="size-6" />
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate font-medium text-ink">
              {file ? file.name : "Choose or drop a photo"}
            </span>
            <span className="block">JPEG, PNG or WebP · up to 5 MB</span>
          </span>
        </label>
        <input
          key={inputKey}
          id={fileInputId}
          type="file"
          accept={PHOTO_ACCEPT}
          onChange={(event) => choose(event.target.files?.[0])}
          className="sr-only"
          aria-describedby={fileError ? `${fileInputId}-error` : undefined}
        />
        {fileError && (
          <p id={`${fileInputId}-error`} role="alert" className="mt-1 px-1 text-[12.5px] text-sale">
            {fileError}
          </p>
        )}
      </div>
      <FormField id="upload-alt" label="Alt text (optional)" error={errors.alt}>
        {(aria) => (
          <input {...aria} placeholder={product.name} className={adminInput} {...register("alt")} />
        )}
      </FormField>
      <FormField id="upload-color" label="Colour (optional)" error={errors.colorId}>
        {(aria) => (
          <select {...aria} className={adminInput} {...register("colorId")}>
            <ColorOptions colors={product.colors} />
          </select>
        )}
      </FormField>
      <button
        type="submit"
        disabled={isSubmitting || !file}
        className={`${adminButton} md:mt-[26px]`}
      >
        <ImageUp aria-hidden className="size-4" /> {isSubmitting ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}

type UrlOutput = { url: string; alt: string; colorId: string | undefined };

function UrlForm({ product }: { product: AdminProductDetail }) {
  const [addImage] = useAddImageMutation();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ImageFormValues, unknown, UrlOutput>({
    resolver: zodResolver(imageSchema),
    defaultValues: { url: "", alt: "", colorId: "" },
  });

  async function onSubmit(values: UrlOutput) {
    try {
      await addImage({ productId: product.id, ...values }).unwrap();
      toast.success("Photo added");
      reset({ url: "", alt: "", colorId: "" });
    } catch (error) {
      const message = applyApiErrors(
        error,
        setError,
        ["url", "alt", "colorId"],
        "Could not add the photo.",
      );
      if (message) toast.error(message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-3 py-2 md:grid-cols-[1.4fr_1fr_0.8fr_auto] md:items-start"
    >
      <FormField id="img-url" label="Image URL" error={errors.url}>
        {(aria) => (
          <input
            {...aria}
            placeholder="https://… or /img/hoodie-olive.jpg"
            className={adminInput}
            {...register("url")}
          />
        )}
      </FormField>
      <FormField id="img-alt" label="Alt text" error={errors.alt}>
        {(aria) => (
          <input
            {...aria}
            placeholder="Olive hoodie, front"
            className={adminInput}
            {...register("alt")}
          />
        )}
      </FormField>
      <FormField id="img-color" label="Colour (optional)" error={errors.colorId}>
        {(aria) => (
          <select {...aria} className={adminInput} {...register("colorId")}>
            <ColorOptions colors={product.colors} />
          </select>
        )}
      </FormField>
      <button type="submit" disabled={isSubmitting} className={`${adminButton} md:mt-[26px]`}>
        <Plus aria-hidden className="size-4" /> Add photo
      </button>
    </form>
  );
}
