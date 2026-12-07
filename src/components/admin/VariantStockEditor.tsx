"use client";

import { variantKey } from "@/lib/variants";
import { useState } from "react";

interface VariantStockEditorProps {
  sizes: string[];
  colors: { name: string; value: string }[];
  /** stock per `variantKey(size, color)` */
  values: Record<string, number>;
  onChange: (key: string, value: number) => void;
  /** If given, cells whose key is not in this set are shown as unavailable. */
  existingKeys?: Set<string>;
}

const toStock = (raw: string) => Math.min(100000, Math.max(0, Math.floor(Number(raw) || 0)));

export default function VariantStockEditor({
  sizes,
  colors,
  values,
  onChange,
  existingKeys,
}: VariantStockEditorProps) {
  const [fillValue, setFillValue] = useState("0");

  const applyToAll = () => {
    const amount = toStock(fillValue);
    for (const size of sizes) {
      for (const color of colors) {
        const key = variantKey(size, color.name);
        if (!existingKeys || existingKeys.has(key)) onChange(key, amount);
      }
    }
  };

  const total = Object.entries(values).reduce(
    (sum, [key, stock]) => (!existingKeys || existingKeys.has(key) ? sum + stock : sum),
    0,
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Set every cell to</span>
        <input
          type="number"
          min={0}
          value={fillValue}
          onChange={(e) => setFillValue(e.target.value)}
          aria-label="Stock amount to apply to every cell"
          className="h-10 w-24 rounded-lg border border-border bg-background px-3 outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={applyToAll}
          className="h-10 rounded-lg border border-border px-4 text-sm font-medium transition hover:bg-surface"
        >
          Apply
        </button>
        <span className="ml-auto text-sm font-medium">Total: {total}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-max text-left">
          <thead>
            <tr className="border-b border-border">
              <th className="px-3 py-3 text-sm font-medium text-muted-foreground">Size</th>
              {colors.map((color) => (
                <th key={color.name} className="px-3 py-3 text-sm font-medium">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-border"
                      style={{ backgroundColor: color.value }}
                    />
                    {color.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizes.map((size) => (
              <tr key={size} className="border-b border-border last:border-0">
                <td className="px-3 py-3 font-semibold">{size}</td>
                {colors.map((color) => {
                  const key = variantKey(size, color.name);
                  const exists = !existingKeys || existingKeys.has(key);
                  return (
                    <td key={key} className="px-3 py-2">
                      {exists ? (
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={values[key] ?? 0}
                          onChange={(e) => onChange(key, toStock(e.target.value))}
                          aria-label={`Stock for ${size} ${color.name}`}
                          className="h-10 w-24 rounded-lg border border-border bg-background px-3 outline-none focus:border-primary"
                        />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
