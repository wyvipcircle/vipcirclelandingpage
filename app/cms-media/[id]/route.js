import { getMedia } from "../../cms/store";

export async function GET(_request, { params }) {
  const { id } = await params;
  try {
    const body = await getMedia(id);
    if (!body) return new Response(null, { status: 404 });
    return new Response(body, {
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(body.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    console.error("VIPCIRCLE CMS could not serve media", error.code || error.name);
    return new Response(null, { status: 503 });
  }
}
