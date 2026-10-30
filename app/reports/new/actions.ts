"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createReport } from "@/lib/reports";
import { parseCoordinates } from "@/lib/validation";
import { deletePhoto, savePhoto } from "@/lib/uploads";
export type ReportState = { error?: string };

export async function submitReport(
  _prevState: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const user = await requireRole(["citizen"]);

  const categoryId = Number(formData.get("categoryId"));
  const description = String(formData.get("description") ?? "").trim();
  const coords = parseCoordinates(
    String(formData.get("lat") ?? ""),
    String(formData.get("lng") ?? ""),
  );

  if (!Number.isInteger(categoryId) || categoryId < 1) {
    return { error: "Zgjidhni një kategori." };
  }
  if (description.length < 10 || description.length > 1000) {
    return { error: "Përshkrimi duhet të ketë 10 deri në 1000 shenja." };
  }
  if (!coords) {
    return {
      error: "Lokacioni nuk është i vlefshëm (duhet të jetë në Kosovë).",
    };
  }
  let photoPath: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const saved = await savePhoto(photo);
    if ("error" in saved) {
      return { error: saved.error };
    }
    photoPath = saved.filename;
  }

  try {
    await createReport({
      userId: user.id,
      categoryId,
      description,
      lat: coords.lat,
      lng: coords.lng,
      photoPath,
    });
  } catch (err) {
    if (photoPath) {
      await deletePhoto(photoPath);
    }
    if ((err as { code?: string }).code === "23503") {
      return { error: "Kategoria e zgjedhur nuk ekziston." };
    }
    throw err;
  }

  redirect("/reports");
}
