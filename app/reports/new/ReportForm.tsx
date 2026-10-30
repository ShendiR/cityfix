"use client";

import { useActionState } from "react";
import type { Category } from "@/lib/categories";
import { submitReport, type ReportState } from "./actions";

const initialState: ReportState = {};

export default function ReportForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(
    submitReport,
    initialState,
  );

  return (
    <form action={formAction}>
      <label htmlFor="categoryId">Kategoria</label>
      <select id="categoryId" name="categoryId" required defaultValue="">
        <option value="" disabled>
          Zgjidhni kategorinë
        </option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <label htmlFor="description">Përshkrimi</label>
      <textarea id="description" name="description" rows={4} required />

      <label htmlFor="lat">Latitude</label>
      <input id="lat" name="lat" type="text" defaultValue="42.6629" required />

      <label htmlFor="lng">Longitude</label>
      <input id="lng" name="lng" type="text" defaultValue="21.1655" required />
      <label htmlFor="photo">Foto (opsionale, maksimumi 5 MB)</label>
      <input
        id="photo"
        name="photo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
      />
      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>
        Dërgo raportin
      </button>
    </form>
  );
}
