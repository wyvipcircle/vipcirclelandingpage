import { faqGroups } from "../content";
import { FAQ } from "../interactions";
import { Hero } from "../site";

export const metadata = { title: "FAQ", description: "Answers about VIPCIRCLE, partnership, fees and commissions." };

export default function FAQPage() {
  return (
    <>
      <Hero variant="faq" image="faq-party.webp" heading={<>Questions, <span className="faq-title-accent"><em>answered</em>.</span></>}
        description="Clear answers about fees, commissions, and what a partnership involves." />
      <div className="faq-groups">
        {faqGroups.map(({ title, items }, index) => (
          <section className="faq-group" key={title} aria-labelledby={`faq-group-${index}`}>
            <h2 id={`faq-group-${index}`}>{title}</h2>
            <FAQ items={items} />
          </section>
        ))}
      </div>
    </>
  );
}
