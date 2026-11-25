// Gera docs/documentacao-fase1.pdf a partir dos .md de docs/ (npm run docs:pdf).
//
// Como funciona: junta 01..05 + o README do projeto (apêndice) num único HTML,
// converte Markdown → HTML com `marked`, troca os links entre arquivos por links
// internos do PDF e imprime com o Chromium do Playwright (o mesmo dos testes E2E).
// O Markdown continua sendo a fonte: edite os .md e rode o comando de novo.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { chromium } from "@playwright/test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "docs");
const OUT = join(docs, "documentacao-fase1.pdf");

const SECTIONS = [
  { file: "docs/01-requisitos.md", id: "doc-01" },
  { file: "docs/02-casos-de-uso.md", id: "doc-02" },
  { file: "docs/03-arquitetura.md", id: "doc-03" },
  { file: "docs/04-testes-e-historico.md", id: "doc-04" },
  { file: "docs/05-guia-de-manutencao.md", id: "doc-05" },
  { file: "README.md", id: "doc-readme", appendix: true },
];

// Mesmo slug do GitHub: minúsculas, remove pontuação, espaço → hífen (acentos ficam).
const slug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");

// Link para outro arquivo .md → âncora dentro do PDF.
const FILE_TO_ID = {
  "01-requisitos.md": "doc-01",
  "02-casos-de-uso.md": "doc-02",
  "03-arquitetura.md": "doc-03",
  "04-testes-e-historico.md": "doc-04",
  "05-guia-de-manutencao.md": "doc-05",
  "../README.md": "doc-readme",
  "README.md": "doc-readme",
};
function rewriteHref(href) {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const [file, frag] = href.split("#");
  const id = FILE_TO_ID[file];
  if (id) return frag ? `#${decodeURIComponent(frag)}` : `#${id}`;
  return null; // arquivo fora do PDF (spec, plano): vira texto com o caminho
}

const toc = [];
let current = null;
const marked = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      const id = slug(html);
      if (depth === 1) {
        toc.push({ id: current.id, title: html.replace(/<[^>]+>/g, ""), appendix: current.appendix });
        return `<h1 id="${current.id}"><a id="${id}"></a>${html}</h1>\n`;
      }
      return `<h${depth} id="${id}">${html}</h${depth}>\n`;
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const target = rewriteHref(href);
      if (target === null) return `${text} <span class="path">(${href})</span>`;
      return `<a href="${target}">${text}</a>`;
    },
  },
});

const bodies = SECTIONS.map((s) => {
  current = s;
  const md = readFileSync(join(root, s.file), "utf8");
  return `<section class="doc">${marked.parse(md)}</section>`;
});

const today = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
const tocHtml = toc
  .map((t, i) => `<li><a href="#${t.id}">${t.appendix ? "Apêndice — " : `${String(i + 1).padStart(2, "0")} — `}${t.title}</a></li>`)
  .join("\n");

const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Documentação — Fase 1</title>
<style>
  @page { size: A4; margin: 18mm 16mm 20mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Inter, Arial, sans-serif; font-size: 10.5pt; line-height: 1.5; color: #1d1d1b; }
  .cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always;
           border-left: 8px solid #b4532a; padding-left: 14mm; }
  .cover .kicker { color: #5f6b3a; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; font-size: 10pt; }
  .cover h1 { font-size: 30pt; line-height: 1.15; margin: 6mm 0 4mm; color: #b4532a; border: 0; }
  .cover p { color: #555; font-size: 12pt; margin: 0 0 2mm; }
  .toc { page-break-after: always; }
  .toc h2 { color: #b4532a; border: 0; }
  .toc ol { list-style: none; padding: 0; font-size: 12pt; }
  .toc li { padding: 3mm 0; border-bottom: 1px solid #e3e3df; }
  .toc a { color: #1d1d1b; text-decoration: none; }
  .doc { page-break-before: always; }
  .doc:first-of-type { page-break-before: auto; }
  h1 { font-size: 20pt; color: #b4532a; border-bottom: 2px solid #b4532a; padding-bottom: 2mm; margin: 0 0 5mm; }
  h2 { font-size: 14pt; color: #b4532a; margin: 7mm 0 2mm; page-break-after: avoid; }
  h3 { font-size: 11.5pt; color: #5f6b3a; margin: 5mm 0 1.5mm; page-break-after: avoid; }
  h4 { font-size: 10.5pt; margin: 4mm 0 1mm; page-break-after: avoid; }
  p, ul, ol { margin: 0 0 2.5mm; }
  a { color: #b4532a; }
  code { font-family: Consolas, "Cascadia Mono", monospace; font-size: 9pt; background: #f1f1ee; padding: 0 3px; border-radius: 3px; }
  pre { background: #f6f6f3; border: 1px solid #e3e3df; border-radius: 4px; padding: 3mm; font-size: 8.5pt;
        line-height: 1.35; white-space: pre-wrap; page-break-inside: avoid; }
  pre code { background: none; padding: 0; font-size: inherit; }
  table { border-collapse: collapse; width: 100%; margin: 2mm 0 4mm; font-size: 9pt; }
  th, td { border: 1px solid #d9d9d4; padding: 1.5mm 2mm; text-align: left; vertical-align: top; }
  th { background: #f6efe8; color: #b4532a; }
  tr { page-break-inside: avoid; }
  blockquote { margin: 3mm 0; padding: 2mm 4mm; border-left: 3px solid #5f6b3a; background: #f3f4ec; color: #333; }
  blockquote p { margin: 0; }
  .path { color: #777; font-size: 8.5pt; }
  hr { border: 0; border-top: 1px solid #e3e3df; margin: 5mm 0; }
</style></head>
<body>
  <div class="cover">
    <div class="kicker">Documentação técnica</div>
    <h1>Modelo de site para imobiliárias<br>Fase 1 — Site público</h1>
    <p>Requisitos · Casos de uso · Arquitetura · Testes e histórico · Guia de manutenção</p>
    <p>Gerado em ${today}</p>
  </div>
  <nav class="toc"><h2>Sumário</h2><ol>${tocHtml}</ol></nav>
  ${bodies.join("\n")}
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.pdf({
    path: OUT,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="width:100%;font-size:8pt;color:#888;padding:0 16mm;display:flex;justify-content:space-between;font-family:Segoe UI,Arial,sans-serif">' +
      '<span>Modelo de site para imobiliárias — Fase 1</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: "18mm", bottom: "20mm", left: "16mm", right: "16mm" },
  });
} finally {
  await browser.close();
}
console.log(`PDF gerado: ${OUT}`);
