/**
 * Testes da localização aproximada do mapa (privacidade do endereço).
 */
import { expect, test } from "vitest";
import { approximateLocation } from "./geo";

test("arredonda para 3 casas (~100 m)", () => {
  expect(approximateLocation(-22.905612, -47.060841)).toEqual({ lat: -22.906, lng: -47.061 });
});

test("nunca devolve a coordenada exata", () => {
  const exact = { lat: -23.501537, lng: -47.452611 };
  const approx = approximateLocation(exact.lat, exact.lng);
  expect(approx).not.toEqual(exact);
  expect(Math.abs(approx.lat - exact.lat)).toBeLessThanOrEqual(0.0005);
});
