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
import QuoteBrandSync from "../../components/QuoteBrandSync";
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
      <QuoteBrandSync brand={data.brand} />
      <CityHero data={data} />
      <CityModelsAndPrices
        modelsSection={data.modelsSection}
        pricesSection={data.pricesSection}
        brand={data.brand}
      />
      <CityConditionChoice section={data.conditionSection} brand={data.brand} />
      <CityRebuildWorks section={data.rebuildSection} />
      <CityCostGuide section={data.costSection} brand={data.brand} />
      <CityCompatibility section={data.compatibilitySection} brand={data.brand} />
      <CityDeliveryFitting
        section={data.deliverySection}
        cityImage={data.cityImage}
        city={data.city}
        brand={data.brand}
      />
      <CityBeforeReplace section={data.beforeReplaceSection} />
      <CityCompareQuotes
        section={data.compareQuotesSection}
        cityImage={data.cityImage}
        city={data.city}
        brand={data.brand}
      />
      <CityGuides
        section={data.guidesSection}
        cityImage={data.cityImage}
        brand={data.brand}
      />
      <CityRequestQuote
        section={data.requestQuoteSection}
        cityImage={data.cityImage}
        brand={data.brand}
      />
      <CityFaq section={data.faqSection} />
    </main>
  );
}
