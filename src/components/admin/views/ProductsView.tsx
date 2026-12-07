import { formatINR } from "@/lib/format";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import RestoreProductButton from "@/components/admin/RestoreProductButton";
import ButtonLink from "@/components/ui/ButtonLink";
import { firstImage } from "@/lib/image";
import Image from "next/image";
import Link from "next/link";
import { FiPlus } from "react-icons/fi";

type ProductRow = {
  id: string;
  name: string;
  category: string;
  price: unknown;
  totalStock: number;
  archivedAt: Date | null;
  images: { imageUrl: string }[];
};

export default function ProductsView({
  products,
  base,
}: {
  products: ProductRow[];
  base: string;
}) {
  return (
    <section>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-semibold">Products</h2>
          <p className="mt-2 text-muted-foreground">
            View product on your store.
          </p>
        </div>
        <ButtonLink href={`${base}/add-product`} leftIcon={<FiPlus />}>
          Add Product
        </ButtonLink>
      </div>

      {/* Table */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-background">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Product
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Category
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Price
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Stock
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {products?.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0 hover:bg-surface/50"
                >
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <Image
                        src={firstImage(product.images)}
                        alt={product.name}
                        width={60}
                        height={70}
                        className="rounded-lg object-cover"
                      />
                      <p className="font-medium">{product.name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5">{product.category}</td>
                  <td className="px-6 py-5 font-medium">
                    {formatINR(Number(product.price))}
                  </td>
                  <td className="px-6 py-5">{product.totalStock}</td>
                  <td className="px-6 py-5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${product.archivedAt ? "bg-gray-100 text-gray-600" : product.totalStock > 0 ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"} `}
                    >
                      {product.archivedAt
                        ? "Archived"
                        : product.totalStock > 0
                          ? "Active"
                          : "Out of Stock"}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`${base}/products/${product.id}/edit`}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-primary transition hover:bg-surface"
                      >
                        Edit
                      </Link>
                      <Link
                        href={`${base}/products/${product.id}/stock`}
                        className="rounded-lg px-3 py-2 text-sm font-medium text-primary transition hover:bg-surface"
                      >
                        Stock
                      </Link>
                      {product.archivedAt ? (
                        <RestoreProductButton productId={product.id} />
                      ) : (
                        <DeleteProductButton productId={product.id} />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
