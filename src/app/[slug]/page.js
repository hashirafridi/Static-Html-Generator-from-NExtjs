import { notFound } from "next/navigation";
import CityHero from "../../components/CityHero";
import CityModelsAndPrices from "../../components/CityModelsAndPrices";
import CityConditionChoice from "../../components/CityConditionChoice";
import CityRebuildWorks from "../../components/CityRebuildWorks";
import CityCostGuide from "../../components/CityCostGuide";
import CityCompatibility from "../../components/CityCompatibility";
import CityDeliveryFitting from "../../components/CityDeliveryFitting";
import CityBeforeReplace from "../../components/CityBeforeReplace";
import CityCompareQuotes from "../../components/CityCompareQuotes";
import CityGuides from "../../components/CityGuides";
import CityRequestQuote from "../../components/CityRequestQuote";
import CityFaq from "../../components/CityFaq";
import {
  cityPageMetadata,
  listCitySlugs,
  parseCityBySlug,
} from "../../lib/parseCityMd";

export function generateStaticParams() {
  return listCitySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = parseCityBySlug(slug);
  if (!data) return {};
  return cityPageMetadata(data);
}

export default async function CityPage({ params }) {
  const { slug } = await params;
  const data = parseCityBySlug(slug);

  if (!data) {
    notFound();
  }

  return (
    <main>
      <CityHero data={data} />
      <CityModelsAndPrices
        modelsSection={data.modelsSection}
        pricesSection={data.pricesSection}
      />
      <CityConditionChoice section={data.conditionSection} />
      <CityRebuildWorks section={data.rebuildSection} />
      <CityCostGuide section={data.costSection} />
      <CityCompatibility section={data.compatibilitySection} />
      <CityDeliveryFitting
        section={data.deliverySection}
        cityImage={data.cityImage}
      />
      <CityBeforeReplace section={data.beforeReplaceSection} />
      <CityCompareQuotes
        section={data.compareQuotesSection}
        cityImage={data.cityImage}
        carImage={
          data.modelsSection?.cards?.find((card) => card.image)?.image || null
        }
      />
      <CityGuides section={data.guidesSection} cityImage={data.cityImage} />
      <CityRequestQuote
        section={data.requestQuoteSection}
        cityImage={data.cityImage}
      />
      <CityFaq section={data.faqSection} />
    </main>
  );
}
