// Executa o Vitest com a letra de unidade do cwd normalizada (Windows).
// Com "c:\" minúsculo o Vitest carrega o próprio módulo duas vezes e falha
// com "failed to find the current suite".
import { spawnSync } from "node:child_process";
import path from "node:path";

const fix = (p) => p.replace(/^[a-z]:/, (d) => d.toUpperCase());
const cwd = fix(process.cwd());
const bin = path.join(cwd, "node_modules", "vitest", "vitest.mjs");
const r = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(r.status ?? 1);
