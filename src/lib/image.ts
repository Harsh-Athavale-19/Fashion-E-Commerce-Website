export const PLACEHOLDER_IMAGE = "/images/placeholder.svg";

/** First image url of a product, or a placeholder when it has none. */
export function firstImage(images?: { imageUrl: string }[] | null) {
  return images?.[0]?.imageUrl ?? PLACEHOLDER_IMAGE;
}
