"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

export type Position = { lat: number; lng: number };
export type MapFocus = Position & { zoom: number };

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
  onChange: (position: Position) => void;
};

export default function LocationPicker({
  value,
  focus,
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
      {value && <CircleMarker center={[value.lat, value.lng]} radius={10} />}
    </MapContainer>
  );
}
