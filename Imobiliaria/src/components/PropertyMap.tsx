/**
 * Mapa da página do imóvel. Carrega o Leaflet só no navegador (ele usa window).
 * Recebe coordenadas já aproximadas por approximateLocation().
 */
"use client";

import dynamic from "next/dynamic";

// Leaflet usa `window`: carrega só no navegador.
const LeafletMap = dynamic(() => import("@/components/PropertyMapLeaflet"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-line" />,
});

/** Recebe coordenadas já aproximadas (ver lib/geo.ts). */
export function PropertyMap({ lat, lng, color }: { lat: number; lng: number; color: string }) {
  return (
    <div data-testid="property-map" className="h-72 overflow-hidden rounded-card border border-line">
      <LeafletMap lat={lat} lng={lng} color={color} />
    </div>
  );
}
