import { prisma } from "@/database/db";
import { PaymentMethod, PaymentStatus } from "@/generated/prisma/enums";
import { OrderError } from "@/lib/errors";
import { stripe } from "@/lib/stripe";
import {
  cartItemsSchema,
  shippingAddressSchema,
} from "@/lib/validations/order";
import { createOrder } from "@/server-actions/order/createOrder";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";

function isUniqueViolation(error: unknown) {
  return (error as { code?: string } | null)?.code === "P2002";
}

/** Money was taken but we cannot fulfil the order -> give it back automatically. */
async function refundSession(session: Stripe.Checkout.Session, reason: string) {
  console.error(`[stripe-webhook] Refunding session ${session.id}: ${reason}`);

  const paymentIntent =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

  if (!paymentIntent) {
    console.error(`[stripe-webhook] No payment_intent on ${session.id}; refund manually.`);
    return;
  }

  await stripe.refunds.create(
    { payment_intent: paymentIntent, metadata: { reason: reason.slice(0, 400) } },
    { idempotencyKey: `refund_${session.id}` }, // safe if Stripe retries the event
  );
}

async function fulfilSession(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") return; // wait for async_payment_succeeded
  if (session.metadata?.appName !== "Fashion") return; // not our event

  // Already fulfilled? (Stripe retries / sends duplicates)
  const existing = await prisma.order.findUnique({
    where: { stripeSessionId: session.id },
    select: { id: true },
  });
  if (existing) return;

  const { draftId, userId } = session.metadata;
  const draft = draftId
    ? await prisma.checkoutDraft.findUnique({ where: { id: draftId } })
    : null;

  if (!draft || draft.userId !== userId) {
    await refundSession(session, "Checkout draft missing");
    return;
  }

  try {
    await createOrder({
      userId: draft.userId,
      paymentMethod: PaymentMethod.STRIPE,
      paymentStatus: PaymentStatus.PAID,
      stripeSessionId: session.id,
      paymentIntentId:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : (session.payment_intent?.id ?? null),
      shippingAddress: shippingAddressSchema.parse(draft.shippingAddress),
      cartItems: cartItemsSchema.parse(draft.cartItems),
    });
  } catch (error) {
    if (isUniqueViolation(error)) return; // another delivery of this event won the race
    if (error instanceof OrderError) {
      // Permanent business failure (sold out, product deleted...). Retrying can't fix it.
      await refundSession(session, error.message);
      await prisma.checkoutDraft.deleteMany({ where: { id: draft.id } });
      return;
    }
    throw error; // unexpected/transient (DB down...) -> 500 so Stripe retries
  }

  await prisma.checkoutDraft.deleteMany({ where: { id: draft.id } });
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Invalid Signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await fulfilSession(event.data.object);
        break;

      case "checkout.session.expired": {
        const draftId = event.data.object.metadata?.draftId;
        if (draftId) await prisma.checkoutDraft.deleteMany({ where: { id: draftId } });
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Webhook Error" }, { status: 500 });
  }
}
