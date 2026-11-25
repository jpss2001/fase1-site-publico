/**
 * Preparação dos testes unitários (jsdom): matchers do jest-dom e limpeza do DOM.
 */
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Sem `globals: true`, o Testing Library não desmonta sozinho entre testes.
afterEach(() => cleanup());
