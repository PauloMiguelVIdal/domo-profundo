#!/usr/bin/env node
// Heuristic UI anti-slop audit. No dependencies.
// Usage:
//   node audit-ui.mjs <file|dir>... [--json] [--details] [--compare baseline.json]
// Results are candidates: confirm manually before blocking a PR.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, basename } from 'node:path';

const CODE_EXT = new Set(['.js', '.jsx', '.ts', '.tsx', '.css']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.git', 'coverage']);
// Files allowed to declare raw colors / fonts.
const TOKEN_FILE = /(tailwind\.config\.[cm]?[jt]s|tokens?\.(css|[jt]s)|theme\.(css|[jt]s))$/i;
const GLOBAL_CSS = /(^|[\\/])(index|global|globals|main|app)\.css$/i;

const RULES = {
  hex: { re: /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{1,5})?\b/g, skipTokenFiles: true, codeOnly: true },
  rgbFn: { re: /\b(?:rgba?|hsla?)\(\s*\d/g, skipTokenFiles: true, codeOnly: true },
  gradient: { re: /bg-gradient-|(?:linear|radial|conic)-gradient\(|bg-clip-text/g },
  blur: { re: /backdrop-blur|backdrop-filter/g },
  glow: { re: /(?:drop-)?shadow-\[0_0_|text-shadow|0 0 \d+px/g },
  shadowHeavy: { re: /shadow-2xl|shadow-xl|shadow-\[/g },
  zIndex: { re: /\bz-\[\d+\]|zIndex\s*:\s*['"]?\d+|z-index\s*:\s*\d+/g },
  emoji: { re: /\p{Extended_Pictographic}/gu, codeOnly: true },
  fontImport: { re: /fonts\.googleapis\.com|@font-face|@import\s+url\([^)]*font/g, skipGlobalCss: true },
};

function walk(p, out) {
  if (!existsSync(p)) { console.error(`not found: ${p}`); return; }
  const st = statSync(p);
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(basename(p))) return;
    for (const e of readdirSync(p)) walk(join(p, e), out);
  } else if (CODE_EXT.has(extname(p))) out.push(p);
}

function auditFile(file) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const isCss = extname(file) === '.css';
  const res = {};
  for (const [name, rule] of Object.entries(RULES)) {
    if (rule.skipTokenFiles && TOKEN_FILE.test(file)) continue;
    if (rule.skipGlobalCss && GLOBAL_CSS.test(file)) continue;
    if (rule.codeOnly && isCss) continue;
    const hits = [];
    lines.forEach((line, i) => {
      const m = line.match(rule.re);
      if (m) hits.push({ line: i + 1, count: m.length, text: line.trim().slice(0, 120) });
    });
    if (hits.length) res[name] = hits;
  }
  // File-level: money/counters rendered without tabular-nums anywhere in the file.
  if (!isCss && /R\$|toLocaleString\(|formatCurrency|formatMoney|formatCents/.test(text) && !/tabular-nums|tabular/.test(text)) {
    res.moneyNoTabular = [{ line: 0, count: 1, text: 'currency rendered, no tabular-nums in file' }];
  }
  return res;
}

const args = process.argv.slice(2);
const flags = { json: args.includes('--json'), details: args.includes('--details') };
const cmpIdx = args.indexOf('--compare');
const comparePath = cmpIdx >= 0 ? args[cmpIdx + 1] : null;
const targets = args.filter((a, i) => !a.startsWith('--') && !(cmpIdx >= 0 && i === cmpIdx + 1));
const paths = targets.length ? targets : ['apps/web/src'];

const files = [];
for (const p of paths) walk(p, files);
const cwd = process.cwd();
const report = { files: {}, totals: {} };
for (const f of files) {
  const r = auditFile(f);
  const counts = {};
  for (const [k, hits] of Object.entries(r)) {
    counts[k] = hits.reduce((s, h) => s + h.count, 0);
    report.totals[k] = (report.totals[k] || 0) + counts[k];
  }
  if (Object.keys(counts).length) report.files[relative(cwd, f).replace(/\\/g, '/')] = { counts, hits: r };
}
report.scanned = files.length;

if (comparePath) {
  const base = JSON.parse(readFileSync(comparePath, 'utf8').replace(/^\uFEFF/, ''));
  const regressions = [];
  for (const [file, { counts }] of Object.entries(report.files)) {
    const before = base.files?.[file]?.counts || {};
    for (const [k, v] of Object.entries(counts)) {
      if (v > (before[k] || 0)) regressions.push({ file, rule: k, before: before[k] || 0, after: v });
    }
  }
  if (flags.json) {
    console.log(JSON.stringify({ regressions, totals: report.totals }, null, 2));
  } else if (regressions.length) {
    console.log(`REGRESSIONS (${regressions.length}) — verdict: BLOQUEADO`);
    for (const r of regressions) console.log(`  ${r.file}  ${r.rule}: ${r.before} -> ${r.after}`);
  } else {
    console.log('No regressions vs baseline — "nao piorar" gate: APROVADO');
  }
  process.exit(regressions.length ? 1 : 0);
}

if (flags.json) {
  if (!flags.details) for (const f of Object.values(report.files)) delete f.hits;
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Scanned ${report.scanned} files`);
  console.log('Totals:', Object.entries(report.totals).map(([k, v]) => `${k}=${v}`).join('  ') || 'none');
  const ranked = Object.entries(report.files)
    .map(([f, d]) => [f, Object.values(d.counts).reduce((a, b) => a + b, 0), d])
    .sort((a, b) => b[1] - a[1]);
  for (const [f, total, d] of ranked.slice(0, flags.details ? ranked.length : 15)) {
    console.log(`\n${f}  (${total})  ` + Object.entries(d.counts).map(([k, v]) => `${k}=${v}`).join(' '));
    if (flags.details) for (const [k, hits] of Object.entries(d.hits)) for (const h of hits) console.log(`  [${k}] L${h.line}: ${h.text}`);
  }
}
