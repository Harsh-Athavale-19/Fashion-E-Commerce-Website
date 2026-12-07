import FrontendLayout from "@/components/layouts/FrontendLayout";
import ButtonLink from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <FrontendLayout>
      <div className="mx-auto max-w-xl py-24 text-center">
        <p className="font-heading text-7xl font-semibold text-gold">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-primary">
          This page is out of style
        </h1>
        <p className="mt-3 text-muted-foreground">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Go Home</ButtonLink>
          <ButtonLink href="/shop" variant="outline">
            Browse Shop
          </ButtonLink>
        </div>
      </div>
    </FrontendLayout>
  );
}
