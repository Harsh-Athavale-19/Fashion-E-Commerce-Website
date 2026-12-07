import FrontendLayout from "../layouts/FrontendLayout";
import { IoBagHandleOutline } from "react-icons/io5";
import ButtonLink from "../ui/ButtonLink";

export default function EmptyCart() {
  return (
    <FrontendLayout>
      <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-surface">
          <IoBagHandleOutline size={48} className="text-muted-foreground" />
        </div>
        <h1 className="mt-8 text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-3 max-w-md text-muted-foreground">
          You haven&apos;t added any product to your cart yet. Browse our latest
          collection and start shopping.
        </p>

        <ButtonLink href="/shop" className="mt-8">
          Continue Shopping
        </ButtonLink>
      </section>
    </FrontendLayout>
  );
}
