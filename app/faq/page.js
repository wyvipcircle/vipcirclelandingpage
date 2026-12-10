import { connection } from "next/server";
import { faqGroups } from "../content";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { FAQCategories } from "./categories";
import { Hero, PublicPage } from "../site";

export const metadata = { title: "FAQ", description: "Answers about VIPCIRCLE, partnership, fees and commissions." };

export default async function FAQPage() {
  await connection();
  const faq = await getContent("faq");
  const groups = applyFaqContent(faqGroups, faq);
  return (
    <PublicPage>
      <Hero variant="faq" image={faq.heroImage} heading={<>{faq.heroTitle} <span className="faq-title-accent"><em>{faq.heroAccent}.</em></span></>}
        description={faq.heroDescription}>
        <a href="#faq-categories" className="button button-primary">Browse questions</a>
      </Hero>
      <FAQCategories groups={groups} />
    </PublicPage>
  );
}
