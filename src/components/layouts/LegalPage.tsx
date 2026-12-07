import FrontendLayout from "./FrontendLayout";

interface LegalPageProps {
  title: string;
  intro?: string;
  sections: { heading: string; body: string }[];
}

/** Simple readable layout for Terms / Privacy / Cookies. */
export default function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <FrontendLayout>
      <article className="mx-auto max-w-3xl py-12">
        <h1 className="text-4xl font-semibold text-primary">{title}</h1>
        {intro && <p className="mt-4 text-lg leading-8 text-muted-foreground">{intro}</p>}
        <div className="mt-8 space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-2xl font-semibold">{s.heading}</h2>
              <p className="mt-2 leading-7 text-muted-foreground">{s.body}</p>
            </section>
          ))}
        </div>
      </article>
    </FrontendLayout>
  );
}
