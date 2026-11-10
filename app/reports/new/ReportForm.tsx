"use client";

import dynamic from "next/dynamic";
import { useActionState, useEffect, useState } from "react";
import type { Category } from "@/lib/categories";
import { statusLabels } from "@/lib/labels";
import { submitReport, type ReportState } from "./actions";
import type { MapFocus, Position } from "./LocationPicker";

const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => <p>Po ngarkohet harta...</p>,
});

type SearchResult = { label: string; lat: number; lng: number };
type SimilarItem = {
  id: number;
  description: string;
  status: string;
  meters: number;
  lat: number;
  lng: number;
};

const initialState: ReportState = {};

export default function ReportForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(
    submitReport,
    initialState,
  );
  const [categoryId, setCategoryId] = useState("");
  const [position, setPosition] = useState<Position | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [mapMessage, setMapMessage] = useState("");
  const [similar, setSimilar] = useState<SimilarItem[]>([]);

  useEffect(() => {
    if (!categoryId || !position) {
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/similar?category=${categoryId}&lat=${position.lat}&lng=${position.lng}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          setSimilar([]);
          return;
        }
        const data = await response.json();
        setSimilar(data.results);
      } catch {
        // kërkesa u ndërpre ose dështoi: sugjerimet janë opsionale
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [categoryId, position]);

  const visibleSimilar = categoryId && position ? similar : [];

  function locateMe() {
    setMapMessage("");
    if (!navigator.geolocation) {
      setMapMessage("Browser-i juaj nuk e mbështet vendndodhjen.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (result) => {
        const here = {
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        };
        setPosition(here);
        setFocus({ ...here, zoom: 17 });
      },
      () => setMapMessage("Nuk u lejua qasja te vendndodhja juaj."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function search() {
    setMapMessage("");
    setResults([]);
    if (query.trim().length < 3) {
      setMapMessage("Shkruani të paktën 3 shkronja.");
      return;
    }
    try {
      const response = await fetch(
        `/api/geocode?q=${encodeURIComponent(query.trim())}`,
      );
      const data = await response.json();
      if (!response.ok) {
        setMapMessage(data.error ?? "Kërkimi dështoi.");
        return;
      }
      if (data.results.length === 0) {
        setMapMessage(
          "Nuk u gjet asgjë. Provoni emrin e qytetit ose lagjes, ose klikoni në hartë.",
        );
        return;
      }
      setResults(data.results);
    } catch {
      setMapMessage("Kërkimi dështoi. Provoni përsëri.");
    }
  }

  return (
    <form action={formAction}>
      <label htmlFor="categoryId">Kategoria</label>
      <select
        id="categoryId"
        name="categoryId"
        required
        value={categoryId}
        onChange={(event) => setCategoryId(event.target.value)}
      >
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

      <label htmlFor="search">Vendndodhja</label>
      <div className="row">
        <input
          id="search"
          type="text"
          value={query}
          placeholder="Kërkoni qytet ose lagje"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              search();
            }
          }}
        />
        <button type="button" onClick={search}>
          Kërko
        </button>
        <button type="button" onClick={locateMe}>
          Përdor vendndodhjen time
        </button>
      </div>

      {results.length > 0 && (
        <ul className="results">
          {results.map((r, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => {
                  setFocus({ lat: r.lat, lng: r.lng, zoom: 15 });
                  setResults([]);
                }}
              >
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {mapMessage && <p id="map-message">{mapMessage}</p>}

      <LocationPicker
        value={position}
        focus={focus}
        similar={visibleSimilar}
        onChange={setPosition}
      />
      <input type="hidden" name="lat" value={position?.lat ?? ""} />
      <input type="hidden" name="lng" value={position?.lng ?? ""} />
      <p id="position-info">
        {position
          ? `Zgjedhur: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`
          : "Klikoni në hartë për të zgjedhur vendin e saktë."}
      </p>

      {visibleSimilar.length > 0 && (
        <div className="similar">
          <strong>Raporte të ngjashme afër (brenda 200 m):</strong>
          <ul>
            {visibleSimilar.map((s) => (
              <li key={s.id}>
                Nr. {s.id} · {s.meters} m larg ·{" "}
                <span className={`badge badge-${s.status}`}>
                  {statusLabels[s.status] ?? s.status}
                </span>
                <br />
                <span className="muted">{s.description}</span>
              </li>
            ))}
          </ul>
          <p className="muted">
            Nëse është i njëjti problem, nuk ka nevojë ta raportoni përsëri.
            Përndryshe, vazhdoni.
          </p>
        </div>
      )}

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
