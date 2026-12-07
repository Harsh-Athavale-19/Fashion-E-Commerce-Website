"use client";

import { DEMO_MESSAGE, useAdminMode } from "@/components/admin/AdminMode";
import { priceGstHint } from "@/lib/gst";
import { PRODUCT_TYPE_LABEL } from "@/lib/catalog";
import Button from "@/components/ui/Button";
import VariantStockEditor from "@/components/admin/VariantStockEditor";
import Input from "@/components/ui/Input";
import type { Category, ProductType } from "@/generated/prisma/enums";
import {
  availableColors,
  availableSizes,
  categories,
  typesFor,
} from "@/lib/product-options";
import { variantKey } from "@/lib/variants";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiX } from "react-icons/fi";
import { LuPlus } from "react-icons/lu";

type ProductFormValues = {
  name: string;
  description: string;
  price: number;
  hsnCode: string;
  category: Category;
  productType: ProductType;
};

export default function AddProductPage() {
  const router = useRouter();
  const { demo } = useAdminMode();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { isSubmitting },
  } = useForm<ProductFormValues>({
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      hsnCode: "",
      category: "MEN",
      productType: "SHIRTS",
    },
  });

  const [images, setImages] = useState<File[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [bestSeller, setBestSeller] = useState<boolean>(false);
  // stock per size+color, keyed by variantKey(size, colorName)
  const [variantStock, setVariantStock] = useState<Record<string, number>>({});

  const priceHint = priceGstHint(Number(watch("price")));

  const inputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setImages((prev) => [...prev, ...files].slice(0, 4));
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  };

  const toggleColor = (color: string) => {
    setColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    );
  };

  const handleCreateProduct = async (data: ProductFormValues) => {
    if (demo) return toast(DEMO_MESSAGE);

    if (images.length === 0) {
      return toast.error("Please Upload At Least One Image.");
    }

    if (sizes.length === 0) {
      return toast.error("Please Select Atleast One Size.");
    }

    if (colors.length === 0) {
      return toast.error("Please Select Atleast One Color.");
    }

    const selectedColors = availableColors.filter((color) =>
      colors.includes(color.name),
    );

    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", data.price.toString());
    formData.append("hsnCode", data.hsnCode ?? "");
    formData.append("category", data.category);
    formData.append("productType", data.productType);
    formData.append("bestSeller", String(bestSeller));

    // one entry per size x color the admin selected (missing = 0)
    const variants = sizes.flatMap((size) =>
      selectedColors.map((color) => ({
        size,
        color: color.name,
        stock: variantStock[variantKey(size, color.name)] ?? 0,
      })),
    );
    formData.append("variants", JSON.stringify(variants));

    sizes.forEach((size) => {
      formData.append("sizes", size);
    });

    selectedColors.forEach((color) => {
      formData.append("colors", JSON.stringify(color));
    });

    images.forEach((image) => {
      formData.append("images", image);
    });

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        return toast.error(result.message);
      }

      toast.success(result.message);

      reset();
      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    }
  };
  return (
    <form
      onSubmit={handleSubmit(handleCreateProduct)}
      className="mx-auto max-w-5xl space-y-8"
    >
      {/* Header */}
      <div>
        <h2 className="text-3xl font-semibold">Add Product</h2>
        <p className="mt-2 text-muted-foreground">
          Create a new product for your store.
        </p>
      </div>

      {/* Images */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-2 text-lg font-semibold">Product Images</h2>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index}>
              {images[index] ? (
                <div className="relative aspect-square overflow-hidden rounded-xl border border-border">
                  <Image
                    fill
                    src={URL.createObjectURL(images[index])}
                    alt="selectedImage"
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-background shadow transition hover:bg-destructive hover:text-white"
                  >
                    <FiX />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex aspect-square w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border transition hover:border-primary hover:bg-surface"
                >
                  <LuPlus size={30} className="text-muted-foreground" />
                  <span className="mt-3 text-sm text-muted-foreground">
                    Upload Image
                  </span>
                </button>
              )}
            </div>
          ))}
        </div>

        <input
          hidden
          ref={inputRef}
          multiple
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        <p className="mt-4 text-sm text-muted-foreground">
          Upload between 1 and 4 product images
        </p>
      </section>

      {/* Product Information */}
      <section className="space-y-5 rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-2 text-lg font-semibold">Product Information</h2>

        <Input
          label="Product Name"
          {...register("name")}
          placeholder="Classic Black Hoodie"
        />
        <Input
          variant="textarea"
          label="Product Description"
          {...register("description")}
          placeholder="Write a detailed description ... "
        />
        <div className="grid gap-5 md:grid-cols-3">
          <Input
            label="Price in ₹ (GST included)"
            {...register("price")}
            placeholder="999"
          />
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
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Product Type
            </label>

            <select
              {...register("productType")}
              className="h-12 w-full rounded-lg border border-border bg-background px-4 outline-none transition focus:border-primary"
            >
              {typesFor(watch("category") as Category).map((productType) => (
                <option key={productType} value={productType}>
                  {PRODUCT_TYPE_LABEL[productType]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Product Sizes */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Available Sizes</h2>
        <div className="flex flex-wrap gap-3">
          {availableSizes.map((size) => {
            const selected = sizes.includes(size);
            return (
              <button
                onClick={() => toggleSize(size)}
                key={size}
                type="button"
                className={`h-11 w-16 rounded-lg border font-medium transition ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:bg-primary/5"}`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </section>

      {/* Product Colors */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Available Colors</h2>

        <div className="flex flex-wrap gap-4">
          {availableColors.map((color) => {
            const selected = colors.includes(color.name);
            return (
              <button
                onClick={() => toggleColor(color.name)}
                key={color.name}
                type="button"
                className={`flex items-center gap-3 rounded-xl  border px-4 py-3 transition ${selected ? "border-primary bg-primary/5" : "border-border hover:border-primary"} `}
              >
                <span
                  className="h-6 w-6 rounded-full border border-border"
                  style={{ backgroundColor: color.value }}
                />

                <span className="font-medium">{color.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Stock per size + color */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Stock per Size &amp; Color</h2>

        {sizes.length === 0 || colors.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Select at least one size and one color above to enter stock.
          </p>
        ) : (
          <VariantStockEditor
            sizes={availableSizes.filter((s) => sizes.includes(s))}
            colors={availableColors.filter((c) => colors.includes(c.name))}
            values={variantStock}
            onChange={(key, value) =>
              setVariantStock((prev) => ({ ...prev, [key]: value }))
            }
          />
        )}
      </section>

      {/* Product Options  */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="mb-5 text-lg font-semibold">Product Options</h2>

        <div className="space-y-4">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={bestSeller}
              className="h-5 w-5 accent-primary"
              onChange={(e) => setBestSeller(e.target.checked)}
            />
            <span>Mark as Best Seller</span>
          </label>
        </div>
      </section>

      <div className="flex justify-end">
        <Button disabled={isSubmitting}>
          {isSubmitting ? "Saving Product" : "Save Product"}{" "}
        </Button>
      </div>
    </form>
  );
}
