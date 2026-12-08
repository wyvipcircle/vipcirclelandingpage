import { getVideo } from "../../cms/store";

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const body = await getVideo(id);
    if (!body) return new Response(null, { status: 404 });

    const headers = {
      "Content-Type": "video/mp4",
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    };
    const range = request.headers.get("range");
    if (!range) {
      return new Response(body, { headers: { ...headers, "Content-Length": String(body.length) } });
    }

    const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
    const first = match?.[1];
    const last = match?.[2];
    const start = first ? Number(first) : Math.max(0, body.length - Number(last));
    const end = first && last ? Math.min(Number(last), body.length - 1) : body.length - 1;
    if ((!first && !last) || !Number.isFinite(start) || start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${body.length}` } });
    }

    return new Response(body.subarray(start, end + 1), {
      status: 206,
      headers: { ...headers, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${body.length}` },
    });
  } catch (error) {
    console.error("VIPCIRCLE CMS could not serve video", error.code || error.name);
    return new Response(null, { status: 503 });
  }
}
