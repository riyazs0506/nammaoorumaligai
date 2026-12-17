import Seo from '../../components/seo/Seo.jsx'
import LivingHarvestHero from '../../components/hero/LivingHarvestHero.jsx'
import SoilToKitchen from '../../components/storytelling/SoilToKitchen.jsx'
import {
  BoxTeaser, BrandStory, CategoriesSection, CollectionSpotlights, CombosSection, ErodeGolden,
  FaqSection, FeaturedAndBestsellers, Highlights, JournalSection, Newsletter, Testimonials, HOME_FAQS,
} from '../../components/home/HomeSections.jsx'
import { faqLd, organizationLd, websiteLd } from '../../utils/structuredData.js'

export default function Home() {
  return (
    <>
      <Seo
        title="Namma Ooru Maligai | Traditional Groceries, Millets, Cold-Pressed Oils & Erode Turmeric"
        description="Shop traditional Tamil Nadu groceries online — dal, pulses, millets, cold-pressed oils, Erode turmeric, Nattu Sakkarai, Karupatti and Mannukattina Paruppu. From Our Soil to Your Kitchen."
        path="/"
        jsonLd={[organizationLd(), websiteLd(), faqLd(HOME_FAQS)]}
      />
      <LivingHarvestHero />
      <Highlights />
      <CategoriesSection />
      <FeaturedAndBestsellers />
      <SoilToKitchen />
      <ErodeGolden />
      <CollectionSpotlights />
      <BoxTeaser />
      <CombosSection />
      <BrandStory />
      <Testimonials />
      <JournalSection />
      <FaqSection />
      <Newsletter />
    </>
  )
}
