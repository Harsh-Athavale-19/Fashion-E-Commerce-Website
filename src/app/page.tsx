import BestSellers from "@/components/home/BestSellers";
import GenderBanners from "@/components/home/GenderBanners";
import HeroSlider from "@/components/home/HeroSlider";
import LatestCollections from "@/components/home/LatestCollections";
import Lookbook from "@/components/home/Lookbook";
import PromoBanner from "@/components/home/PromoBanner";
import ShopByCategory from "@/components/home/ShopByCategory";
import TrustStrip from "@/components/home/TrustStrip";
import FrontendLayout from "@/components/layouts/FrontendLayout";

// Products come from the database, so render on every request (not at build time).
export const dynamic = "force-dynamic";

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export default function Home() {
  return (
    <FrontendLayout bleed>
      <HeroSlider />
      <ShopByCategory />
      <GenderBanners />
      <div className={wrap}>
        <BestSellers />
      </div>
      <PromoBanner
        image="/images/banner/ethnic.webp"
        eyebrow="Festive Season"
        title="Celebrate in Ethnic Wear"
        text="Kurtas, kurta sets and festive picks for him and her."
        cta="Shop Ethnic Wear"
        href="/shop?productType=ETHNIC_WEAR"
      />
      <div className={wrap}>
        <LatestCollections />
      </div>
      <PromoBanner
        image="/images/banner/sale.webp"
        eyebrow="Just Landed"
        title="Fresh Styles, Every Week"
        text="Shirts, denim and dresses in our newest colours."
        cta="Shop New Arrivals"
        href="/shop?sort=newest"
      />
      <Lookbook />
      <TrustStrip />
    </FrontendLayout>
  );
}
