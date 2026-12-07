import SectionHeader from "../ui/SectionHeader";
import CategoryRow from "./CategoryRow";

export default function ShopByCategory() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader
        title="Shop by Category"
        subTitle="Find exactly what you are looking for."
      />
      <div className="space-y-10">
        <CategoryRow category="MEN" />
        <CategoryRow category="WOMEN" />
      </div>
    </section>
  );
}
