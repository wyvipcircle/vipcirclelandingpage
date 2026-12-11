import { connection } from "next/server";
import { worlds } from "./content";
import { Hero, PublicPage } from "./site";

export async function UpcomingWorld({ icon, image }) {
  await connection();
  const world = worlds.find((item) => item.icon === icon);

  return (
    <PublicPage>
      <Hero variant="coming-soon" current={world.href} label="Coming soon" image={image}
        heading={<>VIP <em>{world.name}</em></>} description={world.text}>
        <a href="/about-us#vision" className="button button-primary">Explore Our Circle</a>
      </Hero>
    </PublicPage>
  );
}
