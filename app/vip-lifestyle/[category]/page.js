import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { lifestyleCategories } from "../../content";
import { getContent } from "../../cms/store";
import { Hero, PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
import { CategoryOffers } from "../category-offers";
import { lifestyleEditorial } from "../categories";

async function findCategory(id) {
  const lifestyle = await getContent("vip-lifestyle");
  return lifestyle.showcaseCards.find((card) => card.id === id);
}

export async function generateMetadata({ params }) {
  const category = await findCategory((await params).category);
  if (!category) return {};
  return {
    title: `${category.name} | VIP Lifestyle`,
    description: category.description || `Explore ${category.name} with VIPCIRCLE.`,
  };
}

export default async function LifestyleCategoryPage({ params }) {
  await connection();
  const category = await findCategory((await params).category);
  if (!category) notFound();

  const editorial = Object.hasOwn(lifestyleEditorial, category.id) ? lifestyleEditorial[category.id] : null;
  const preview = category.packages.length === 0 && Boolean(editorial);
  const packages = preview
    ? editorial.previewPackages.map(([name, description, file]) => ({ name, description, image: file && `/media/${file}` }))
    : category.packages;
  const vendors = (category.vendors || "").trim();
  const defaultVendors = lifestyleCategories.find(([, id]) => id === category.id)?.[2].join("\n");
  const providers = preview && (!vendors || vendors === defaultVendors)
    ? editorial.previewProviders
    : [...new Set([
      ...vendors.split(/\r?\n/),
      ...packages.map(({ provider }) => provider || ""),
    ].map((name) => name.trim()).filter(Boolean))];

  return <PublicPage>
    <div className="lifestyle-category-page">
      <Hero variant="vip-lifestyle" label="VIP Lifestyle" image={category.photo}
        heading={category.name} description={category.description}>
        <a href="#lifestyle-packages" className="button button-primary">Explore packages</a>
      </Hero>
      <div className="wide lifestyle-category-content">
        <Link className="lifestyle-back" href="/vip-lifestyle#lifestyle-showcase">
          <StayIcon name="left" /> All VIP Lifestyle categories
        </Link>
        <CategoryOffers providers={providers} packages={packages} preview={preview} photo={category.photo} />
      </div>
    </div>
  </PublicPage>;
}
