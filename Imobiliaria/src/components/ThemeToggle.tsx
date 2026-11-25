/**
 * Botão sol/lua do cabeçalho (Client Component): alterna entre modo claro e escuro.
 *
 * Como o modo é decidido:
 * 1. THEME_INIT_SCRIPT (src/lib/theme-mode.ts, no <head>, roda antes da pintura) põe ou tira a
 *    classe `dark` no <html>: escolha salva no localStorage ou, sem escolha, o modo do sistema.
 *    Assim a página nunca "pisca" no modo errado.
 * 2. Este botão troca a classe e salva a escolha. Enquanto o visitante não escolher, o site
 *    acompanha mudanças do sistema (ex.: celular que escurece à noite).
 * O estado do botão é lido da própria classe do <html> (useSyncExternalStore), então fica
 * sempre em sincronia com o que está na tela.
 */
"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-mode";

function savedChoice(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null; // storage bloqueado (modo privado restrito)
  }
}

function subscribe(onChange: () => void) {
  // Mudança da classe do <html> (este botão, outra aba via script, etc.)
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  // Mudança do modo do sistema, só enquanto o visitante não escolheu
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = (e: MediaQueryListEvent) => {
    if (!savedChoice()) document.documentElement.classList.toggle("dark", e.matches);
  };
  media.addEventListener("change", onSystem);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onSystem);
  };
}

const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle() {
  // No servidor o modo é desconhecido (null): o botão renderiza neutro e se ajusta ao hidratar.
  const dark = useSyncExternalStore(subscribe, isDark, () => null);

  function toggle() {
    const next = !isDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "escuro" : "claro");
    } catch {}
  }

  const label = dark ? "Ativar modo claro" : "Ativar modo escuro";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="press flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-page hover:text-brand-text"
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}
