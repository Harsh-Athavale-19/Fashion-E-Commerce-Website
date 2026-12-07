"use client";

import { CATEGORY_LABEL, PRODUCT_TYPE_LABEL, STOREFRONTS } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { firstImage } from "@/lib/image";
import { getProduct } from "@/server-actions/product/getProduct";
import { useCartStore } from "@/store/cart-store";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiMinus,
  FiPlus,
  FiRefreshCw,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import { IoBagAddOutline } from "react-icons/io5";
import BreadCrumb from "../ui/BreadCrumb";
import Button from "../ui/Button";
import WishlistButton from "../wishlist/WishlistButton";

interface ProductPageComponentProps {
  product: NonNullable<Awaited<ReturnType<typeof getProduct>>>;
}

const MAX_QTY = 10;
const LOW_STOCK = 5;

export default function ProductPageComponent({ product }: ProductPageComponentProps) {
  const { addToCart } = useCartStore();

  const images = product.images.length
    ? product.images
    : [{ id: "placeholder", imageUrl: firstImage(null) }];
  const [imageIndex, setImageIndex] = useState(0);
  const selectedImage = images[imageIndex].imageUrl;

  // Stock is per size + color (a Medium Black can sell out while Large Black has plenty).
  const variants = product.variants;
  const stockOf = (size: string, colorName?: string | null) =>
    variants.find((v) => v.size === size && v.color === colorName)?.stock ?? 0;
  const sizeHasStock = (size: string) =>
    variants.some((v) => v.size === size && v.stock > 0);

  // Start on something that can actually be bought.
  const firstInStock = variants.find((v) => v.stock > 0);

  const [selectedSize, setSelectedSize] = useState<string>(
    firstInStock?.size ?? product.sizes[0]?.size ?? "",
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors.find((c) => c.name === firstInStock?.color) ??
      product.colors[0] ??
      null,
  );
  const [quantity, setQuantity] = useState(1);

  const availableStock = stockOf(selectedSize, selectedColor?.name);
  const isOutOfStock = availableStock <= 0;
  const maxQty = Math.max(1, Math.min(availableStock, MAX_QTY));

  const goTo = (i: number) => setImageIndex((i + images.length) % images.length);

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setQuantity(1);
    // If the current color isn't available in this size, move to one that is.
    if (stockOf(size, selectedColor?.name) <= 0) {
      const alternative = product.colors.find((c) => stockOf(size, c.name) > 0);
      if (alternative) setSelectedColor(alternative);
    }
  };

  const handleAddToCart = () => {
    if (!selectedColor || !selectedSize) {
      return toast.error("Please select a size and color.");
    }
    if (isOutOfStock) {
      return toast.error("This size and color is out of stock.");
    }

    addToCart({
      cartKey: `${product.id}-${selectedSize}-${selectedColor.id}`,
      productId: product.id,
      name: product.name,
      image: firstImage(product.images),
      price: product.price,
      quantity,
      size: selectedSize,
      color: selectedColor.name,
    });

    toast.success("Product added to cart.");
  };

  const front = STOREFRONTS[product.category];

  return (
    <section className="py-10">
      <BreadCrumb
        items={[
          { label: "Home", href: "/" },
          { label: front.title, href: `/${front.slug}` },
          { label: product.name },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
        {/* Gallery */}
        <div className="flex min-w-0 flex-col-reverse gap-4 md:flex-row md:items-start">
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto md:flex-col md:overflow-visible">
              {images.map((image, i) => (
                <button
                  key={image.id}
                  onClick={() => setImageIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === imageIndex}
                  className={`relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition md:h-28 md:w-22 ${i === imageIndex ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  <Image
                    src={image.imageUrl}
                    alt=""
                    fill
                    sizes="90px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="group relative aspect-4/5 w-full min-w-0 overflow-hidden rounded-2xl bg-surface md:w-auto md:flex-1">
            <Image
              src={selectedImage}
              alt={`${product.name} (image ${imageIndex + 1})`}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={() => goTo(imageIndex - 1)}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 shadow transition hover:bg-white"
                >
                  <FiChevronLeft size={20} />
                </button>
                <button
                  onClick={() => goTo(imageIndex + 1)}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 shadow transition hover:bg-white"
                >
                  <FiChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            {CATEGORY_LABEL[product.category]} · {PRODUCT_TYPE_LABEL[product.productType]}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-primary sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-3xl font-bold">{formatINR(product.price)}</p>
            <p className="text-sm text-muted-foreground">Inclusive of all taxes</p>
          </div>

          <p
            className={`mt-3 inline-flex items-center gap-2 text-sm font-medium ${isOutOfStock ? "text-destructive" : availableStock <= LOW_STOCK ? "text-warning" : "text-green-700"}`}
          >
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${isOutOfStock ? "bg-destructive" : availableStock <= LOW_STOCK ? "bg-warning" : "bg-success"}`}
            />
            {isOutOfStock
              ? "Out of stock"
              : availableStock <= LOW_STOCK
                ? `Only ${availableStock} left`
                : "In stock"}
          </p>

          {/* Sizes */}
          <div className="mt-8">
            <p className="mb-3 text-sm font-semibold">
              Size: <span className="font-normal text-muted-foreground">{selectedSize}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => (
                <button
                  key={size.id}
                  onClick={() => handleSelectSize(size.size)}
                  disabled={!sizeHasStock(size.size)}
                  title={sizeHasStock(size.size) ? undefined : "Out of stock"}
                  aria-pressed={selectedSize === size.size}
                  className={`flex h-11 min-w-12 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${selectedSize === size.size ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white hover:border-primary"}`}
                >
                  {size.size}
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="mt-7">
            <p className="mb-3 text-sm font-semibold">
              Color: <span className="font-normal text-muted-foreground">{selectedColor?.name}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((color) => {
                const inStock = stockOf(selectedSize, color.name) > 0;
                return (
                  <button
                    key={color.name}
                    title={inStock ? color.name : `${color.name} (out of stock in ${selectedSize})`}
                    aria-label={color.name}
                    aria-pressed={selectedColor?.id === color.id}
                    onClick={() => {
                      setSelectedColor(color);
                      setQuantity(1);
                    }}
                    disabled={!inStock}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-30 ${selectedColor?.id === color.id ? "border-primary ring-2 ring-primary ring-offset-2" : "border-border"}`}
                  >
                    <span
                      className="h-8 w-8 rounded-full border border-black/10"
                      style={{ backgroundColor: color.value }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-lg border border-border bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                className="px-4 transition hover:bg-surface disabled:opacity-40"
              >
                <FiMinus />
              </button>
              <span className="min-w-8 text-center font-semibold" aria-live="polite">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                aria-label="Increase quantity"
                disabled={quantity >= maxQty || isOutOfStock}
                className="px-4 transition hover:bg-surface disabled:opacity-40"
              >
                <FiPlus />
              </button>
            </div>

            <Button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex-1 sm:flex-none"
              paddingX="px-10"
              leftIcon={<IoBagAddOutline size={20} />}
            >
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </Button>

            <WishlistButton
              variant="full"
              item={{
                productId: product.id,
                name: product.name,
                image: firstImage(product.images),
                price: product.price,
                type: product.productType,
              }}
            />
          </div>

          {/* Reassurance */}
          <ul className="mt-8 grid gap-3 rounded-xl bg-surface p-4 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <FiTruck aria-hidden className="shrink-0 text-gold" /> Free delivery in Mumbai
            </li>
            <li className="flex items-center gap-2">
              <FiRefreshCw aria-hidden className="shrink-0 text-gold" /> 7-day easy returns
            </li>
            <li className="flex items-center gap-2">
              <FiShield aria-hidden className="shrink-0 text-gold" /> Secure payments
            </li>
          </ul>

          {/* Info accordions */}
          <div className="mt-6 divide-y divide-border border-y border-border">
            <Accordion title="Description" defaultOpen>
              <p className="whitespace-pre-line leading-7 text-muted-foreground">
                {product.description}
              </p>
            </Accordion>
            <Accordion title="Delivery & Shipping">
              <p className="leading-7 text-muted-foreground">
                Delivery is free in Mumbai. In nearby areas it is free on orders above
                ₹500; otherwise the shipping charge is shown at checkout before you pay.
              </p>
            </Accordion>
            <Accordion title="Returns & Exchange">
              <p className="leading-7 text-muted-foreground">
                Not the right fit? Return or exchange unused items within 7 days of
                delivery.{" "}
                <Link href="/returns" className="font-medium text-accent hover:underline">
                  Read our returns policy
                </Link>
                .
              </p>
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group py-4" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <FiChevronDown className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}
