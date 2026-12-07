import { prisma } from "@/database/db";
import { firstImage } from "@/lib/image";
import { getCurrentUser } from "../auth/getCurrentUser";

export async function getOrder(orderNumber: string) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return null;
    }

    const order = await prisma.order.findUnique({
      where: {
        orderNumber: orderNumber,
        userId: currentUser.id,
      },
      include: {
        address: true,
        items: {
          include: {
            product: {
              include: {
                images: {
                  take: 1,
                  orderBy: [{ position: "asc" }, { createdAt: "asc" }],
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      return null;
    }

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,

      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,

      subtotal: Number(order.subtotal),
      shipping: Number(order.shipping),
      tax: Number(order.tax),
      taxIncluded: order.taxIncluded,
      total: Number(order.total),

      address: {
        firstName: order.address.firstName,
        lastName: order.address.lastName,
        phone: order.address.phone,
        street: order.address.street,
        city: order.address.city,
        state: order.address.state,
        postalCode: order.address.postalCode,
        country: order.address.country,
      },

      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.productName || item.product.name,
        image: item.imageUrl ?? firstImage(item.product.images),
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: Number(item.price),
      })),
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}
