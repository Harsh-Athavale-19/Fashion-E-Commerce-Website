import Image from "next/image";
import Link from "next/link";
import SectionHeader from "../ui/SectionHeader";

const looks = [1, 2, 3, 4, 5, 6];

export default function Lookbook() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader title="Style Inspiration" subTitle="Outfit ideas for every mood." />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {looks.map((n) => (
          <li key={n}>
            <Link
              href="/shop"
              aria-label={`Look ${n}: shop the collection`}
              className="group relative block aspect-square overflow-hidden rounded-xl"
            >
              <Image
                src={`/images/social/look-${n}.webp`}
                alt={`Style inspiration look ${n}`}
                fill
                sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
