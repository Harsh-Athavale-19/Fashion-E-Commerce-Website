import Image from "next/image";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  text?: string;
  image: string;
}

/** Slim banner at the top of content pages (About, Contact, FAQ...). */
export default function PageHero({ eyebrow, title, text, image }: PageHeroProps) {
  return (
    <section className="relative h-56 w-full overflow-hidden bg-surface sm:h-72">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover object-right" />
      <div className="absolute inset-0 bg-linear-to-r from-background/85 via-background/40 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>
        )}
        <h1 className="mt-2 max-w-xl text-4xl font-semibold text-primary sm:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-lg text-foreground/80">{text}</p>}
      </div>
    </section>
  );
}
