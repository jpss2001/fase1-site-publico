/**
 * Localização aproximada para o mapa público: arredonda a 3 casas decimais (~100 m),
 * para nunca expor a posição exata do imóvel.
 */
export function approximateLocation(lat: number, lng: number): { lat: number; lng: number } {
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { lat: round(lat), lng: round(lng) };
}
