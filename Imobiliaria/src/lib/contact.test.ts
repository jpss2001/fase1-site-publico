/**
 * Testes do link de WhatsApp (formatos de telefone brasileiros, DDD 55, mensagem).
 */
import { describe, expect, test } from "vitest";
import { whatsappLink } from "./contact";

describe("whatsappLink", () => {
  test("número brasileiro formatado ganha o 55", () => {
    expect(whatsappLink("(19) 99999-0000")).toBe("https://wa.me/5519999990000");
  });

  test("número que já tem +55 não duplica", () => {
    expect(whatsappLink("+55 19 99999-0000")).toBe("https://wa.me/5519999990000");
    expect(whatsappLink("5519999990000")).toBe("https://wa.me/5519999990000");
  });

  test("DDD 55 (RS) sem código do país recebe o 55", () => {
    expect(whatsappLink("(55) 99999-0000")).toBe("https://wa.me/5555999990000");
  });

  test("vazio, nulo ou sem dígitos suficientes → null", () => {
    expect(whatsappLink(null)).toBeNull();
    expect(whatsappLink("")).toBeNull();
    expect(whatsappLink("   ")).toBeNull();
    expect(whatsappLink("sem número")).toBeNull();
  });

  test("mensagem vai URL-encoded em ?text=", () => {
    expect(whatsappLink("19999990000", "Olá! Tenho interesse: Casa & quintal")).toBe(
      "https://wa.me/5519999990000?text=Ol%C3%A1!%20Tenho%20interesse%3A%20Casa%20%26%20quintal",
    );
  });
});
