/**
 * Implementação do mapa com Leaflet + OpenStreetMap. Mostra um círculo de ~250 m
 * (área aproximada), nunca um marcador no ponto exato.
 */
"use client";

import "leaflet/dist/leaflet.css";
import { Circle, MapContainer, TileLayer } from "react-leaflet";

/** Mapa Leaflet/OpenStreetMap. Mostra um círculo (área aproximada), nunca um marcador exato. */
export default function PropertyMapLeaflet({ lat, lng, color }: { lat: number; lng: number; color: string }) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={15}
      scrollWheelZoom={false}
      className="h-full w-full"
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={[lat, lng]}
        radius={250}
        pathOptions={{ color, fillColor: color, fillOpacity: 0.2 }}
      />
    </MapContainer>
  );
}
