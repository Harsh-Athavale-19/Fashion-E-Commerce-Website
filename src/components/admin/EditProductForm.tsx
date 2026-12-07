"use client";

import { DEMO_MESSAGE, useAdminMode } from "@/components/admin/AdminMode";
import type { Category, ProductType } from "@/generated/prisma/enums";
import { priceGstHint } from "@/lib/gst";
import { PRODUCT_TYPE_LABEL } from "@/lib/catalog";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  availableColors,
  availableSizes,
  categories,
  typesFor,
} from "@/lib/product-options";
import { MAX_IMAGES } from "@/lib/validations/product";
import type { getProductForEdit } from "@/server-actions/product/getProductForEdit";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiArrowLeft, FiArrowRight, FiX } from "react-icons/fi";
import { LuPlus } from "react-icons/lu";

type EditableProduct = NonNullable<Awaited<ReturnType<typeof getProductForEdit>>>;

type FormValues = {
  name: string;
  description: string;
  price: number;
  hsnCode: string;
  category: string;
  productType: string;
};

const tileButton =
  "flex h-8 w-8 items-center justify-center rounded-full bg-background shadow transition hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40";

export default function EditProductForm({ product }: { product: EditableProduct }) {
  const router = useRouter();
  const { demo } = useAdminMode();
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: product.name,
      description: product.description,
      price: product.price,
      hsnCode: product.hsnCode,
      category: product.category,
      productType: product.productType,
    },
  });

  const priceHint = priceGstHint(Number(watch("price")));

  const [bestSeller, setBestSeller] = useState(product.bestSeller);
  const [sizes, setSizes] = useState<string[]>(product.sizes);
  const [colors, setColors] = useState<string[]>(product.colors.map((c) => c.name));

  // Existing images (in display order; first = main) and newly chosen files.
  const [keptImages, setKeptImages] = useState(product.images);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  // Preview URLs for new files; revoked when no longer needed (no memory leak).
  const previews = useMemo(() => newFiles.map((f) => URL.createObjectURL(f)), [newFiles]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  // Colors offered = the standard list + any custom color this product already has.
  const colorOptions = useMemo(
    () => [
      ...availableColors,
      ...product.colors.filter((c) => !availableColors.some((a) => a.name === c.name)),
    ],
    [product.colors],
  );

  const totalImages = keptImages.length + newFiles.length;
  const currentSizes: string[] = product.sizes;
  const removedSizes = currentSizes.filter((s) => !sizes.includes(s));
  const removedColors = product.colors.filter((c) => !colors.includes(c.name)).map((c) => c.name);
  const addedCombos =
    sizes.filter((s) => !currentSizes.includes(s)).length > 0 ||
    colors.filter((c) => !product.colors.some((p) => p.name === c)).length > 0;

  const moveImage = (index: number, direction: -1 | 1) => {
    setKeptImages((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setNewFiles((prev) => [...prev, ...files].slice(0, MAX_IMAGES - keptImages.length));
  };

  const toggle = (list: string[], setList: (v: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const handleSave = async (data: FormValues) => {
    if (demo) return toast(DEMO_MESSAGE);

    if (totalImages === 0) return toast.error("A product needs at least one image.");
    if (sizes.length === 0) return toast.error("Please select at least one size.");
    if (colors.length === 0) return toast.error("Please select at least one color.");

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", String(data.price));
    formData.append("hsnCode", data.hsnCode ?? "");
    formData.append("category", data.category);
    formData.append("productType", data.productType);
    formData.append("bestSeller", String(bestSeller));
    sizes.forEach((size) => formData.append("sizes", size));
    colorOptions
      .filter((c) => colors.includes(c.name))
      .forEach((c) => formData.append("colors", JSON.stringify(c)));
    keptImages.forEach((image) => formData.append("keepImageIds", image.id));
    newFiles.forEach((file) => formData.append("newImages", file));

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) return toast.error(result.message);

      if (result.addedVariants > 0) {
        toast.success("Saved. Set the stock for the new sizes/colors now.", { duration: 6000 });
        router.push(`/admin/products/${product.id}/stock`);
      } else {
        toast.success(result.message);
        router.push("/admin/products");
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <form onSubmit={handleSubmit(handleSave)} className="mx-auto max-w-5xl space-y-8">
      <div>
        <h2 className="text-3xl font-semibold">Edit Product</h2>
        <p className="mt-2 text-muted-foreground">
          Stock is edited separately, per size and color, on the Stock page.
        </p>
        {product.archived && (
          <p className="mt-4 rounded-lg bg-yellow-100 px-4 py-3 text-sm text-yellow-800">
            This product is archived: it is hidden from the store. Restore it from the
            products list to sell it again.
          </p>
        )}
      </div>

      {/* Images */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Product Images</h2>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {keptImages.map((image, index) => (
            <div
              key={image.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-border"
            >
              <Image fill src={image.imageUrl} alt={`Product image ${index + 1}`} className="object-cover" />
              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Main
                </span>
              )}
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => setKeptImages((prev) => prev.filter((i) => i.id !== image.id))}
                className={`${tileButton} absolute right-2 top-2 hover:bg-destructive`}
              >
                <FiX />
              </button>
              <div className="absolute bottom-2 left-2 flex gap-2">
                <button type="button" aria-label="Move earlier" disabled={index === 0} onClick={() => moveImage(index, -1)} className={tileButton}>
                  <FiArrowLeft />
                </button>
                <button type="button" aria-label="Move later" disabled={index === keptImages.length - 1} onClick={() => moveImage(index, 1)} className={tileButton}>
                  <FiArrowRight />
                </button>
              </div>
            </div>
          ))}

          {newFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="relative aspect-square overflow-hidden rounded-xl border border-dashed border-primary"
            >
              <Image fill unoptimized src={previews[index]} alt="New image" className="object-cover" />
              <span className="absolute left-2 top-2 rounded-full bg-surface px-3 py-1 text-xs font-medium">
                New
              </span>
              <button
                type="button"
                aria-label="Remove new image"
                onClick={() => setNewFiles((prev) => prev.filter((_, i) => i !== index))}
                className={`${tileButton} absolute right-2 top-2 hover:bg-destructive`}
              >
                <FiX />
              </button>
            </div>
          ))}

          {totalImages < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border transition hover:border-primary hover:bg-surface"
            >
              <LuPlus size={30} className="text-muted-foreground" />
              <span className="mt-3 text-sm text-muted-foreground">Add Image</span>
            </button>
          )}
        </div>

        <input hidden ref={inputRef} multiple type="file" accept="image/*" onChange={handleFiles} />
        <p className="mt-4 text-sm text-muted-foreground">
          {totalImages} of {MAX_IMAGES} images. The first image is the main one; use the arrows to
          reorder. New images are added at the end.
        </p>
      </section>

      {/* Information */}
      <section className="space-y-5 rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-2 text-lg font-semibold">Product Information</h2>
        <Input label="Product Name" {...register("name")} />
        <Input variant="textarea" label="Product Description" {...register("description")} />
        <div className="grid gap-5 md:grid-cols-3">
          <Input label="Price in ₹ (GST included)" {...register("price")} />
          <Input
            label="HSN code (optional)"
            {...register("hsnCode")}
            placeholder="6109"
            inputMode="numeric"
            maxLength={8}
          />
        </div>
        {priceHint && (
          <p
            className={`-mt-2 text-sm ${priceHint.isError ? "text-destructive" : "text-muted-foreground"}`}
          >
            {priceHint.text}
          </p>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium">Category</label>
            <select
              {...register("category", {
                onChange: (e) => {
                  const list = typesFor(e.target.value as Category);
                  if (!list.includes(getValues("productType") as ProductType)) {
                    setValue("productType", list[0]);
                  }
                },
              })}
              className="h-12 w-full rounded-lg border border-border bg-background px-4 outline-none transition focus:border-primary"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Product Type</label>
            <select
              {...register("productType")}
              className="h-12 w-full rounded-lg border border-border bg-background px-4 outline-none transition focus:border-primary"
            >
              {typesFor(watch("category") as Category).map((t) => (
                <option key={t} value={t}>{PRODUCT_TYPE_LABEL[t]}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Sizes */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Available Sizes</h2>
        <div className="flex flex-wrap gap-3">
          {availableSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => toggle(sizes, setSizes, size)}
              className={`h-11 w-16 rounded-lg border font-medium transition ${sizes.includes(size) ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:bg-primary/5"}`}
            >
              {size}
            </button>
          ))}
        </div>
      </section>

      {/* Colors */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Available Colors</h2>
        <div className="flex flex-wrap gap-4">
          {colorOptions.map((color) => (
            <button
              key={color.name}
              type="button"
              onClick={() => toggle(colors, setColors, color.name)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition ${colors.includes(color.name) ? "border-primary bg-primary/5" : "border-border hover:border-primary"}`}
            >
              <span className="h-6 w-6 rounded-full border border-border" style={{ backgroundColor: color.value }} />
              <span className="font-medium">{color.name}</span>
            </button>
          ))}
        </div>

        {(removedSizes.length > 0 || removedColors.length > 0) && (
          <p className="mt-5 rounded-lg bg-yellow-100 px-4 py-3 text-sm text-yellow-800">
            You are removing {[...removedSizes.map((s) => `size ${s}`), ...removedColors.map((c) => `color ${c}`)].join(", ")}.
            Its stock rows will be deleted. This is refused if customers have already ordered it
            (set its stock to 0 on the Stock page instead).
          </p>
        )}
        {addedCombos && (
          <p className="mt-5 rounded-lg bg-surface px-4 py-3 text-sm text-muted-foreground">
            New size/color combinations start with 0 stock. You will be taken to the Stock page after saving.
          </p>
        )}
      </section>

      {/* Options */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Product Options</h2>
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={bestSeller}
            className="h-5 w-5 accent-primary"
            onChange={(e) => setBestSeller(e.target.checked)}
          />
          <span>Mark as Best Seller</span>
        </label>
      </section>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
