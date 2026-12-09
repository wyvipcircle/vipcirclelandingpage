import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getContent } from "../../cms/store";
import { Hero, PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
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

  const providers = [...new Set((category.vendors || "").split(/\r?\n/).map((name) => name.trim()).filter(Boolean))];
  const preview = Object.hasOwn(lifestyleEditorial, category.id) ? lifestyleEditorial[category.id].preview : null;
  const packages = category.packages.length > 0 ? category.packages : (preview ? [{ name: preview[0], description: preview[1] }] : []);
  const hasPreview = category.packages.length === 0 && Boolean(preview);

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
        <div className="lifestyle-category-directory">
          <section id="lifestyle-packages" aria-labelledby="lifestyle-packages-title">
            <h2 id="lifestyle-packages-title">Packages</h2>
            {hasPreview && <p className="lifestyle-directory-note">A package concept for preview. Details and availability will be shared once confirmed.</p>}
            {packages.length === 0 && <p className="lifestyle-directory-note">Packages will appear here once published.</p>}
            <div className="lifestyle-package-list">
              {packages.map(({ name, provider, description, rate, url }, index) => <article className="lifestyle-package" key={index}>
                {provider && <p className="eyebrow">{provider}</p>}
                <h3>{name}</h3>
                {description && <p>{description}</p>}
                {(rate || url) && <div className="lifestyle-package-actions">
                  {rate && <p>{rate}</p>}
                  {url && <a className="button button-primary" href={url}>View package <StayIcon name="external" /></a>}
                </div>}
              </article>)}
            </div>
          </section>
          <section aria-labelledby="lifestyle-providers-title">
            <h2 id="lifestyle-providers-title">Local providers</h2>
            {providers.length > 0 ? <ul className="lifestyle-provider-list">
              {providers.map((provider) => <li key={provider}>{provider}</li>)}
            </ul> : <p className="lifestyle-directory-note">Providers will appear here once published.</p>}
          </section>
        </div>
      </div>
    </div>
  </PublicPage>;
}
