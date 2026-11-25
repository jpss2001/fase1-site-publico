import { describe, expect, test } from "vitest";
import { filtersToQuery, parseFilters } from "./filters";

describe("parseFilters", () => {
  test("número inválido é ignorado", () => {
    expect(parseFilters({ precoMin: "abc" }).precoMin).toBeUndefined();
  });

  test("tipo desconhecido é ignorado", () => {
    expect(parseFilters({ tipo: "xyz" }).tipo).toBeUndefined();
  });

  test("status desconhecido é ignorado; válido é aceito", () => {
    expect(parseFilters({ status: "vendido" }).status).toBeUndefined();
    expect(parseFilters({ status: "na_planta" }).status).toBe("na_planta");
  });

  test("página negativa vira 1 e fracionária é truncada", () => {
    expect(parseFilters({ pagina: "-3" }).pagina).toBe(1);
    expect(parseFilters({ pagina: "2.7" }).pagina).toBe(2);
    expect(parseFilters({}).pagina).toBe(1);
  });

  test("preço mínimo/máximo invertidos são trocados", () => {
    const f = parseFilters({ precoMin: "900000", precoMax: "100000" });
    expect(f.precoMin).toBe(100000);
    expect(f.precoMax).toBe(900000);
  });

  test("área mínima/máxima invertidas são trocadas", () => {
    const f = parseFilters({ areaMin: "200", areaMax: "50" });
    expect(f).toMatchObject({ areaMin: 50, areaMax: 200 });
  });

  test("parâmetro repetido usa o primeiro", () => {
    expect(parseFilters({ quartos: ["2", "3"] }).quartos).toBe(2);
  });

  test("valores negativos são ignorados", () => {
    expect(parseFilters({ quartos: "-1", precoMax: "-5" })).toMatchObject({
      quartos: undefined,
      precoMax: undefined,
    });
  });

  test("ordem desconhecida vira recentes", () => {
    expect(parseFilters({ ordem: "qualquer" }).ordem).toBe("recentes");
    expect(parseFilters({ ordem: "preco_asc" }).ordem).toBe("preco_asc");
  });

  test("cidade e bairro vazios ou só espaços são ignorados; texto é aparado", () => {
    expect(parseFilters({ cidade: "  ", bairro: "" })).toMatchObject({ cidade: undefined, bairro: undefined });
    expect(parseFilters({ cidade: " Campinas " }).cidade).toBe("Campinas");
  });
});

describe("filtersToQuery", () => {
  test("omite os valores padrão", () => {
    expect(filtersToQuery(parseFilters({ cidade: "Campinas", pagina: "1" }))).toBe("cidade=Campinas");
    expect(filtersToQuery(parseFilters({}))).toBe("");
  });

  test("inclui ordem e página quando diferentes do padrão", () => {
    expect(filtersToQuery(parseFilters({ ordem: "preco_desc", pagina: "3" }))).toBe("ordem=preco_desc&pagina=3");
  });

  test("ida e volta preserva os filtros", () => {
    const f = parseFilters({
      cidade: "Ribeirão Preto",
      bairro: "Jardim Botânico",
      tipo: "casa",
      status: "pronto",
      precoMin: "100000",
      precoMax: "900000",
      quartos: "3",
      banheiros: "2",
      vagas: "1",
      areaMin: "50",
      areaMax: "300",
      ordem: "area_desc",
      pagina: "4",
    });
    const back = parseFilters(Object.fromEntries(new URLSearchParams(filtersToQuery(f))));
    expect(back).toEqual(f);
  });
});
