import { connection } from "next/server";
import { faqGroups } from "../content";
import { applyFaqContent } from "../cms/fields";
import { getContent } from "../cms/store";
import { FAQ } from "../interactions";
import { Hero, PublicPage } from "../site";

export const metadata = { title: "FAQ", description: "Answers about VIPCIRCLE, partnership, fees and commissions." };

export default async function FAQPage() {
  await connection();
  const faq = await getContent("faq");
  const groups = applyFaqContent(faqGroups, faq);
  return (
    <PublicPage>
      <Hero variant="faq" image={faq.heroImage} heading={<>{faq.heroTitle} <span className="faq-title-accent"><em>{faq.heroAccent}</em>.</span></>}
        description={faq.heroDescription} />
      <div className="faq-groups">
        {groups.map(({ title, items }, index) => (
          <section className="faq-group" key={title} aria-labelledby={`faq-group-${index}`}>
            <h2 id={`faq-group-${index}`}>{title}</h2>
            <FAQ items={items} />
          </section>
        ))}
      </div>
    </PublicPage>
  );
}
