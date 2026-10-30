import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR, detectImageType } from "@/lib/uploads";

const FILENAME_PATTERN = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

export async function GET(
  _request: Request,
  ctx: RouteContext<"/uploads/[filename]">,
) {
  const { filename } = await ctx.params;
  if (!FILENAME_PATTERN.test(filename)) {
    return new Response("Nuk u gjet", { status: 404 });
  }

  try {
    const bytes = await readFile(path.join(UPLOAD_DIR, filename));
    const type = detectImageType(bytes);
    if (!type) {
      return new Response("Nuk u gjet", { status: 404 });
    }
    return new Response(bytes, {
      headers: {
        "Content-Type": type.mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Nuk u gjet", { status: 404 });
  }
}
