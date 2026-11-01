"use client";

import dynamic from "next/dynamic";
import type { PublicReport } from "@/lib/reports";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <p>Po ngarkohet harta...</p>,
});

export default function MapLoader({ reports }: { reports: PublicReport[] }) {
  return <MapView reports={reports} />;
}
