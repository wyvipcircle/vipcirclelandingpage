"use client";

import { useState } from "react";
import { FAQ } from "../interactions";

export function FAQCategories({ groups }) {
  const [selected, setSelected] = useState(0);
  const { title, items } = groups[selected];

  return <div className="faq-groups" id="faq-categories">
    <nav className="faq-category-nav" aria-label="FAQ categories">
      <p>Browse by category</p>
      <ul>{groups.map(({ title: category }, index) => <li key={category}>
        <button type="button" aria-pressed={selected === index} aria-controls="faq-category-content" onClick={() => setSelected(index)}>
          {category}
        </button>
      </li>)}</ul>
    </nav>
    <label className="faq-category-picker">
      Browse by category
      <select value={selected} aria-controls="faq-category-content" onChange={(event) => setSelected(Number(event.target.value))}>
        {groups.map(({ title: category }, index) => <option key={category} value={index}>{category}</option>)}
      </select>
    </label>
    <section className="faq-group" id="faq-category-content" aria-labelledby="faq-category-title">
      <h2 id="faq-category-title">{title}</h2>
      <FAQ key={title} items={items} initiallyOpen={false} />
    </section>
  </div>;
}
