"use client";

import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import { statusLabels } from "@/lib/labels";
import type { PublicReport } from "@/lib/reports";

const KOSOVO_CENTER: [number, number] = [42.6, 20.9];
const KOSOVO_BOUNDS: [[number, number], [number, number]] = [
  [41.8, 19.9],
  [43.3, 21.9],
];

const statusColors: Record<string, string> = {
  submitted: "#64748b",
  assigned: "#7c3aed",
  accepted: "#1d4ed8",
  in_progress: "#ea580c",
  resolved: "#16a34a",
};
function formatDate(iso: string): string {
  const date = new Date(iso);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getFullYear()}`;
}

export default function MapView({ reports }: { reports: PublicReport[] }) {
  return (
    <MapContainer
      center={KOSOVO_CENTER}
      zoom={8}
      minZoom={7}
      maxBounds={KOSOVO_BOUNDS}
      style={{ height: 520, width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {reports.map((r) => {
        const color = statusColors[r.status] ?? "#64748b";
        return (
          <CircleMarker
            key={r.id}
            center={[r.lat, r.lng]}
            radius={9}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.8 }}
          >
            <Popup>
              <strong>{r.categoryName}</strong>
              <br />
              <span className={`badge badge-${r.status}`}>
                {statusLabels[r.status] ?? r.status}
              </span>
              <br />
              {formatDate(r.createdAt)}
              <p>
                {r.description.length > 140
                  ? `${r.description.slice(0, 140)}...`
                  : r.description}
              </p>
              {r.photoPath && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/uploads/${r.photoPath}`}
                  alt="Foto e problemit"
                  width={160}
                />
              )}
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
