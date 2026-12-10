import { gatheringGuestPhoto } from "../../vip-community/gathering-guests";

export async function GET(_request, { params }) {
  try {
    const photo = await gatheringGuestPhoto((await params).id);
    return photo ? new Response(photo, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    }) : new Response(null, { status: 404 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
