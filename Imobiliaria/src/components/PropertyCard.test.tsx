/**
 * Testes do card de imóvel: imagem padrão sem foto, preço formatado, link, foco
 * visível e características zeradas ocultas.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { PropertyCard } from "./PropertyCard";
import type { PropertyCard as Card } from "@/lib/data/properties";

const base: Card = {
  slug: "apartamento-2-quartos-no-cambui-1",
  title: "Apartamento 2 quartos no Cambuí",
  type: "apartamento",
  status: "pronto",
  price: 450000,
  city: "Campinas",
  neighborhood: "Cambuí",
  bedrooms: 2,
  bathrooms: 1,
  parking_spots: 1,
  area_m2: 68,
  coverUrl: "http://localhost/foto.jpg",
  coverCredit: null,
};

const nbsp = (s: string | null) => (s ?? "").replace(/ | /g, " ");

describe("PropertyCard", () => {
  test("sem foto usa a imagem padrão", () => {
    render(<PropertyCard property={{ ...base, coverUrl: null }} />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "/placeholder-imovel.svg");
  });

  test("com foto usa a capa", () => {
    render(<PropertyCard property={base} />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "http://localhost/foto.jpg");
  });

  test("mostra preço formatado, título e link para o imóvel", () => {
    render(<PropertyCard property={base} />);
    expect(nbsp(screen.getByTestId("property-price").textContent)).toBe("R$ 450.000,00");
    const link = screen.getByRole("link", { name: /Apartamento 2 quartos no Cambuí/ });
    expect(link).toHaveAttribute("href", "/imoveis/apartamento-2-quartos-no-cambui-1");
    expect(screen.getByText("Cambuí, Campinas")).toBeInTheDocument();
  });

  test("link do card tem foco visível para teclado (WCAG 2.4.7)", () => {
    // Revisão final: o link esticado tinha `focus:outline-none` e nenhum estilo substituto.
    render(<PropertyCard property={base} />);
    const link = screen.getByRole("link");
    expect(link.className).not.toMatch(/(^|\s)focus:outline-none/);
    expect(link.className).toMatch(/focus-visible:/);
  });

  test("terreno não mostra quartos/banheiros/vagas zerados", () => {
    render(
      <PropertyCard
        property={{ ...base, title: "Terreno no Cambuí", type: "terreno", bedrooms: 0, bathrooms: 0, parking_spots: 0, area_m2: 300 }}
      />,
    );
    expect(screen.queryByText(/quarto/)).toBeNull();
    expect(screen.getByText("300 m²")).toBeInTheDocument();
  });
});
