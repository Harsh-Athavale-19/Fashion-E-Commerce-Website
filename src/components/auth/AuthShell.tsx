import Image from "next/image";
import FrontendLayout from "../layouts/FrontendLayout";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/** Sign-in / sign-up layout: photo on the left (desktop), form on the right. */
export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <FrontendLayout>
      <section className="py-10 sm:py-14">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-white shadow-sm lg:grid-cols-2">
          <div className="relative hidden min-h-150 lg:block">
            <Image
              src="/images/pages/auth.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 512px, 0px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-primary/80 via-transparent to-transparent" />
            <p className="absolute inset-x-8 bottom-8 font-heading text-3xl leading-tight text-white">
              Style that feels like you.
            </p>
          </div>

          <div className="flex items-center px-6 py-10 sm:px-12">
            <div className="w-full">
              <h1 className="text-3xl font-semibold text-primary sm:text-4xl">{title}</h1>
              <p className="mt-3 text-muted-foreground">{subtitle}</p>
              <div className="mt-8">{children}</div>
              <p className="mt-8 text-center text-sm text-muted-foreground">{footer}</p>
            </div>
          </div>
        </div>
      </section>
    </FrontendLayout>
  );
}
