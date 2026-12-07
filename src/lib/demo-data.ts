/**
 * Sample data for the public admin demo (/admin-demo).
 * Nothing here touches the database, auth or Stripe.
 */
import {
  Category,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductType,
  type Size,
} from "@/generated/prisma/enums";
import type { getAdminOrder } from "@/server-actions/order/getAdminOrder";
import type { getAllOrders } from "@/server-actions/order/getAllOrders";

const NAVY = { name: "Navy", value: "#1E3A8A" };
const WHITE = { name: "White", value: "#FFFFFF" };
const BLACK = { name: "Black", value: "#000000" };
const GRAY = { name: "Gray", value: "#6B7280" };
const GREEN = { name: "Green", value: "#15803D" };
const BROWN = { name: "Brown", value: "#8B5E3C" };

const SIZES: Size[] = ["S", "M", "L", "XL"] as Size[];
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

type Seed = {
  id: string;
  name: string;
  description: string;
  category: Category;
  productType: ProductType;
  price: number; // rupees, GST-inclusive
  image: string;
  colors: { name: string; value: string }[];
  bestSeller?: boolean;
  archived?: boolean;
  soldOut?: boolean;
};

const SEEDS: Seed[] = [
  { id: "demo-oxford-shirt", name: "Classic Oxford Shirt", description: "Soft cotton oxford with a relaxed collar.", category: Category.MEN, productType: ProductType.SHIRTS, price: 1799, image: "/images/cat/men-shirts.webp", colors: [NAVY, WHITE], bestSeller: true },
  { id: "demo-denim-jacket", name: "Washed Denim Jacket", description: "Mid-weight denim jacket, easy to layer.", category: Category.MEN, productType: ProductType.JACKETS, price: 3499, image: "/images/cat/men-jackets.webp", colors: [NAVY, BLACK] },
  { id: "demo-cotton-tee", name: "Essential Cotton Tee", description: "Everyday crew-neck tee in combed cotton.", category: Category.MEN, productType: ProductType.T_SHIRTS, price: 799, image: "/images/cat/men-tshirts.webp", colors: [WHITE, BLACK, GRAY], bestSeller: true },
  { id: "demo-slim-jeans", name: "Slim Fit Jeans", description: "Stretch denim, slim through the leg.", category: Category.MEN, productType: ProductType.JEANS, price: 2199, image: "/images/cat/men-jeans.webp", colors: [NAVY, BLACK] },
  { id: "demo-chino", name: "Tapered Chino Trousers", description: "Smart-casual chinos with a tapered fit.", category: Category.MEN, productType: ProductType.TROUSERS, price: 1899, image: "/images/cat/men-trousers.webp", colors: [BROWN, GRAY], soldOut: true },
  { id: "demo-midi-dress", name: "Floral Midi Dress", description: "Lightweight midi dress with a flowing skirt.", category: Category.WOMEN, productType: ProductType.DRESSES, price: 2499, image: "/images/cat/women-dresses.webp", colors: [GREEN, WHITE], bestSeller: true },
  { id: "demo-coord-set", name: "Linen Co-ord Set", description: "Breathable linen top and trouser set.", category: Category.WOMEN, productType: ProductType.CO_ORD_SETS, price: 3299, image: "/images/cat/women-coord.webp", colors: [WHITE, BROWN] },
  { id: "demo-zip-hoodie", name: "Cropped Zip Hoodie", description: "Cosy fleece hoodie with a cropped cut.", category: Category.WOMEN, productType: ProductType.HOODIES, price: 1999, image: "/images/cat/women-hoodies.webp", colors: [GRAY, BLACK] },
  { id: "demo-kurta-set", name: "Embroidered Kurta Set", description: "Festive kurta set with hand-finished embroidery.", category: Category.WOMEN, productType: ProductType.ETHNIC_WEAR, price: 3999, image: "/images/cat/women-ethnic.webp", colors: [GREEN, NAVY] },
  { id: "demo-pleated-skirt", name: "Pleated Midi Skirt", description: "Fine pleats, elastic waist.", category: Category.WOMEN, productType: ProductType.SKIRTS, price: 1499, image: "/images/cat/women-skirts.webp", colors: [BLACK, BROWN], archived: true },
];

function variantsFor(seed: Seed, seedIndex: number) {
  return SIZES.flatMap((size, s) =>
    seed.colors.map((color, c) => ({
      id: `${seed.id}-${size}-${color.name}`,
      size,
      color: color.name,
      stock: seed.soldOut ? 0 : ((seedIndex * 7 + s * 3 + c * 5) % 12) + 2,
    })),
  );
}

export const demoProducts = SEEDS.map((seed, i) => ({
  id: seed.id,
  name: seed.name,
  category: seed.category,
  price: seed.price,
  totalStock: variantsFor(seed, i).reduce((sum, v) => sum + v.stock, 0),
  archivedAt: seed.archived ? daysAgo(12) : null,
  images: [{ imageUrl: seed.image }],
}));

export function getDemoProductForEdit(productId: string) {
  const seed = SEEDS.find((p) => p.id === productId);
  if (!seed) return null;
  return {
    id: seed.id,
    name: seed.name,
    description: seed.description,
    price: seed.price,
    hsnCode: seed.category === Category.MEN ? "6205" : "6204",
    category: seed.category,
    productType: seed.productType,
    bestSeller: !!seed.bestSeller,
    archived: !!seed.archived,
    images: [{ id: `${seed.id}-img-1`, imageUrl: seed.image }],
    sizes: SIZES,
    colors: seed.colors,
  };
}

export function getDemoProductStock(productId: string) {
  const index = SEEDS.findIndex((p) => p.id === productId);
  if (index === -1) return null;
  const seed = SEEDS[index];
  return {
    id: seed.id,
    name: seed.name,
    sizes: SIZES.map((size) => ({ size })),
    colors: seed.colors,
    variants: variantsFor(seed, index),
  };
}

// ---------------- orders ----------------

type OrderSeed = {
  id: number;
  customer: string;
  city: string;
  state: string;
  postalCode: string;
  shipping: number;
  daysAgo: number;
  status: OrderStatus;
  method: PaymentMethod;
  items: { productId: string; size: Size; color: string; quantity: number }[];
};

const ORDER_SEEDS: OrderSeed[] = [
  { id: 1008, customer: "Aarav Mehta", city: "Mumbai", state: "Maharashtra", postalCode: "400050", shipping: 0, daysAgo: 0, status: OrderStatus.PENDING, method: PaymentMethod.CASH_ON_DELIVERY, items: [{ productId: "demo-oxford-shirt", size: "M" as Size, color: "Navy", quantity: 1 }, { productId: "demo-cotton-tee", size: "M" as Size, color: "White", quantity: 2 }] },
  { id: 1007, customer: "Priya Sharma", city: "Pune", state: "Maharashtra", postalCode: "411001", shipping: 80, daysAgo: 1, status: OrderStatus.PROCESSING, method: PaymentMethod.STRIPE, items: [{ productId: "demo-midi-dress", size: "S" as Size, color: "Green", quantity: 1 }] },
  { id: 1006, customer: "Rohan Desai", city: "Mumbai", state: "Maharashtra", postalCode: "400053", shipping: 0, daysAgo: 2, status: OrderStatus.SHIPPED, method: PaymentMethod.STRIPE, items: [{ productId: "demo-denim-jacket", size: "L" as Size, color: "Navy", quantity: 1 }] },
  { id: 1005, customer: "Sneha Kulkarni", city: "Bengaluru", state: "Karnataka", postalCode: "560001", shipping: 120, daysAgo: 4, status: OrderStatus.DELIVERED, method: PaymentMethod.STRIPE, items: [{ productId: "demo-coord-set", size: "M" as Size, color: "White", quantity: 1 }, { productId: "demo-zip-hoodie", size: "M" as Size, color: "Gray", quantity: 1 }] },
  { id: 1004, customer: "Imran Shaikh", city: "Mumbai", state: "Maharashtra", postalCode: "400070", shipping: 0, daysAgo: 6, status: OrderStatus.DELIVERED, method: PaymentMethod.CASH_ON_DELIVERY, items: [{ productId: "demo-slim-jeans", size: "XL" as Size, color: "Black", quantity: 1 }] },
  { id: 1003, customer: "Neha Verma", city: "New Delhi", state: "Delhi", postalCode: "110001", shipping: 120, daysAgo: 8, status: OrderStatus.CANCELLED, method: PaymentMethod.CASH_ON_DELIVERY, items: [{ productId: "demo-kurta-set", size: "S" as Size, color: "Green", quantity: 1 }] },
  { id: 1002, customer: "Karan Malhotra", city: "Mumbai", state: "Maharashtra", postalCode: "400001", shipping: 0, daysAgo: 11, status: OrderStatus.DELIVERED, method: PaymentMethod.STRIPE, items: [{ productId: "demo-cotton-tee", size: "L" as Size, color: "Black", quantity: 3 }] },
  { id: 1001, customer: "Ananya Iyer", city: "Chennai", state: "Tamil Nadu", postalCode: "600001", shipping: 120, daysAgo: 14, status: OrderStatus.DELIVERED, method: PaymentMethod.STRIPE, items: [{ productId: "demo-oxford-shirt", size: "S" as Size, color: "White", quantity: 1 }] },
];

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, ".");

function buildOrder(seed: OrderSeed) {
  const items = seed.items.map((item, i) => {
    const product = SEEDS.find((p) => p.id === item.productId)!;
    return {
      id: `${seed.id}-${i}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      quantity: item.quantity,
      size: item.size as string,
      color: item.color,
      price: product.price,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = subtotal + seed.shipping;
  // GST is already inside the price (5% up to Rs 2,625 per item, 18% above).
  const tax = Math.round(
    items.reduce((sum, i) => {
      const rate = i.price <= 2625 ? 0.05 : 0.18;
      return sum + (i.price * i.quantity) - (i.price * i.quantity) / (1 + rate);
    }, 0),
  );

  const paymentStatus =
    seed.method === PaymentMethod.STRIPE
      ? PaymentStatus.PAID
      : seed.status === OrderStatus.DELIVERED
        ? PaymentStatus.PAID
        : PaymentStatus.PENDING;

  const [firstName, ...rest] = seed.customer.split(" ");

  return {
    id: seed.id,
    orderNumber: `FW-${seed.id}`,
    createdAt: daysAgo(seed.daysAgo),
    status: seed.status,
    paymentMethod: seed.method,
    paymentStatus,
    subtotal,
    shipping: seed.shipping,
    tax,
    taxIncluded: true,
    total,
    totalItems: items.length,
    customer: {
      name: seed.customer,
      email: `${slug(seed.customer)}@example.com`,
      phone: "+91 90000 00000",
    },
    address: {
      firstName,
      lastName: rest.join(" "),
      street: "12, Sample Street, Demo Nagar",
      city: seed.city,
      state: seed.state,
      postalCode: seed.postalCode,
      country: "India",
      phone: "+91 90000 00000",
    },
    items,
  };
}

const ORDERS = ORDER_SEEDS.map(buildOrder);

type OrderRow = Awaited<ReturnType<typeof getAllOrders>>[number];
type AdminOrder = NonNullable<Awaited<ReturnType<typeof getAdminOrder>>>;

export const demoOrders: OrderRow[] = ORDERS.map((o) => ({
  id: o.id,
  orderNumber: o.orderNumber,
  customer: o.customer.name,
  totalItems: o.totalItems,
  total: o.total,
  paymentMethod: o.paymentMethod,
  paymentStatus: o.paymentStatus,
  status: o.status,
  createdAt: o.createdAt,
}));

export function getDemoOrder(orderId: number): AdminOrder | null {
  return ORDERS.find((o) => o.id === orderId) ?? null;
}

export const demoStats = {
  totalUsers: 128,
  totalProducts: demoProducts.filter((p) => !p.archivedAt).length,
  totalOrders: ORDERS.length,
};
