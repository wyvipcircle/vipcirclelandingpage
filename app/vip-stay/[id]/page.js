import { notFound } from "next/navigation";
import { getContent } from "../../cms/store";
import { StayDetail } from "./stay-detail";

async function getStay(id) {
  const { showcaseCards } = await getContent("vip-stay");
  return showcaseCards.find((card) => card.id === id);
}

export async function generateMetadata({ params }) {
  const stay = await getStay((await params).id);
  return {
    title: stay ? `${stay.name} | VIP Stay` : "VIP Stay",
    description: stay ? `Explore ${stay.name}, plan your stay and add local experiences with VIPCIRCLE.` : undefined,
  };
}

export default async function DirectStayPage({ params, searchParams }) {
  const stay = await getStay((await params).id);
  if (!stay) notFound();
  return <StayDetail stay={stay} query={await searchParams} />;
}
