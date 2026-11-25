/**
 * Testes dos textos institucionais padrão e da troca de {nome}.
 */
import { describe, expect, test } from "vitest";
import { institutionalText } from "./default-texts";

describe("institutionalText", () => {
  test("usa o texto configurado na agência quando existe", () => {
    expect(institutionalText("about", { name: "X", about_text: "Somos a X." })).toBe("Somos a X.");
  });

  test("sem texto configurado usa o modelo com o nome da agência", () => {
    const t = institutionalText("privacy", { name: "Casa Nova Imóveis", privacy_text: null });
    expect(t).toContain("Casa Nova Imóveis");
    expect(t).toContain("LGPD");
    expect(t).not.toContain("{nome}");
  });

  test("texto só com espaços conta como vazio", () => {
    expect(institutionalText("terms", { name: "Y", terms_text: "   " })).toContain("Y");
  });

  test("{nome} também é substituído em texto configurado", () => {
    expect(institutionalText("about", { name: "Z", about_text: "A {nome} atende você." })).toBe("A Z atende você.");
  });
});
