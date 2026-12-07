import FrontendLayout from "../../layouts/FrontendLayout";

/** Shown while the saved cart is loading from the browser. */
export default function CartSkeleton() {
  return (
    <FrontendLayout>
      <section
        aria-busy="true"
        aria-label="Loading your cart"
        className="mx-auto max-w-6xl animate-pulse py-12"
      >
        <div className="h-6 w-40 rounded bg-surface" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-6">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-5 rounded-2xl border border-border p-5">
                <div className="h-44 w-36 rounded-xl bg-surface" />
                <div className="flex-1 space-y-4">
                  <div className="h-6 w-2/3 rounded bg-surface" />
                  <div className="h-4 w-1/3 rounded bg-surface" />
                  <div className="h-8 w-24 rounded bg-surface" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-80 rounded-2xl border border-border bg-surface" />
        </div>
      </section>
    </FrontendLayout>
  );
}
