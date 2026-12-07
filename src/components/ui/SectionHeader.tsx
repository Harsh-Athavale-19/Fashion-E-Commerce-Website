interface SectionHeaderProps {
  title: string;
  subTitle?: string;
}

/** Serif title flanked by thin gold lines, like the reference design. */
export default function SectionHeader({ title, subTitle }: SectionHeaderProps) {
  return (
    <div className="mx-auto max-w-2xl py-8 text-center">
      <div className="flex items-center justify-center gap-4">
        <span aria-hidden className="h-px w-10 bg-gold sm:w-20" />
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h2>
        <span aria-hidden className="h-px w-10 bg-gold sm:w-20" />
      </div>
      {subTitle && (
        <p className="mt-4 px-6 text-base leading-7 text-muted-foreground">
          {subTitle}
        </p>
      )}
    </div>
  );
}
