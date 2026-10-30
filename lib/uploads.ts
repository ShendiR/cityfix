import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
export type ImageType = { ext: "jpg" | "png" | "webp"; mime: string };

export function detectImageType(bytes: Uint8Array): ImageType | null {
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (isJpeg) {
    return { ext: "jpg", mime: "image/jpeg" };
  }

  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  if (isPng) {
    return { ext: "png", mime: "image/png" };
  }

  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  if (isWebp) {
    return { ext: "webp", mime: "image/webp" };
  }

  return null;
}
export type SavePhotoResult = { filename: string } | { error: string };

export async function savePhoto(file: File): Promise<SavePhotoResult> {
  if (file.size > MAX_PHOTO_BYTES) {
    return { error: "Fotoja nuk mund të jetë më e madhe se 5 MB." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) {
    return { error: "Fotoja duhet të jetë JPEG, PNG ose WebP." };
  }

  const filename = `${randomUUID()}.${type.ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filename), bytes);
  return { filename };
}

export async function deletePhoto(filename: string): Promise<void> {
  await unlink(path.join(UPLOAD_DIR, path.basename(filename))).catch(() => {});
}
