import { variantKey } from "./variants";

interface Options {
  sizes: string[];
  colors: { name: string; value: string }[];
}

/** What an edit adds / removes / recolors, given what the product has now. */
export function diffProductOptions(current: Options, desired: Options) {
  const desiredColorNames = desired.colors.map((c) => c.name);

  return {
    removedSizes: current.sizes.filter((s) => !desired.sizes.includes(s)),
    addedSizes: desired.sizes.filter((s) => !current.sizes.includes(s)),
    removedColors: current.colors
      .filter((c) => !desiredColorNames.includes(c.name))
      .map((c) => c.name),
    addedColors: desired.colors.filter(
      (c) => !current.colors.some((p) => p.name === c.name),
    ),
    // same name, different hex value
    recoloredColors: desired.colors.filter((c) =>
      current.colors.some((p) => p.name === c.name && p.value !== c.value),
    ),
  };
}

/** Size+color combinations that should exist but don't have a variant yet. */
export function missingVariantCombos(
  existing: { size: string; color: string }[],
  sizes: string[],
  colorNames: string[],
) {
  const have = new Set(existing.map((v) => variantKey(v.size, v.color)));
  return sizes
    .flatMap((size) => colorNames.map((color) => ({ size, color })))
    .filter((combo) => !have.has(variantKey(combo.size, combo.color)));
}
