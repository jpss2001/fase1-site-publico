/**
 * Modo claro/escuro: chave do localStorage e o script inline que roda no <head> antes da
 * pintura (aplicado em src/app/layout.tsx). Fica num módulo comum (não "use client") para o
 * layout do servidor poder importar a string.
 *
 * Regra: escolha salva ("claro"/"escuro") vence; sem escolha, segue o sistema do visitante.
 */
export const THEME_STORAGE_KEY = "tema";

export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="escuro":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;
