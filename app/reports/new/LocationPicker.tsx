"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

export type Position = { lat: number; lng: number };
export type MapFocus = Position & { zoom: number };
export type SimilarMarker = {
  id: number;
  lat: number;
  lng: number;
  meters: number;
};

const PRISHTINA: [number, number] = [42.6629, 21.1655];
const KOSOVO_BOUNDS: [[number, number], [number, number]] = [
  [41.8, 19.9],
  [43.3, 21.9],
];

function ClickHandler({ onPick }: { onPick: (position: Position) => void }) {
  useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

function FlyTo({ target }: { target: MapFocus | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], target.zoom);
    }
  }, [target, map]);
  return null;
}

type LocationPickerProps = {
  value: Position | null;
  focus: MapFocus | null;
  similar: SimilarMarker[];
  onChange: (position: Position) => void;
};

export default function LocationPicker({
  value,
  focus,
  similar,
  onChange,
}: LocationPickerProps) {
  return (
    <MapContainer
      center={PRISHTINA}
      zoom={13}
      minZoom={7}
      maxBounds={KOSOVO_BOUNDS}
      style={{ height: 320, width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={onChange} />
      <FlyTo target={focus} />
      {similar.map((s) => (
        <CircleMarker
          key={s.id}
          center={[s.lat, s.lng]}
          radius={9}
          pathOptions={{
            color: "#ea580c",
            fillColor: "#ea580c",
            fillOpacity: 0.7,
          }}
        >
          <Popup>
            Raport i ngjashëm nr. {s.id}, {s.meters} m larg
          </Popup>
        </CircleMarker>
      ))}
      {value && <CircleMarker center={[value.lat, value.lng]} radius={10} />}
    </MapContainer>
  );
}
