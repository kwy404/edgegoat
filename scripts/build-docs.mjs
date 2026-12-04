// Builds everything that is derived from the library itself:
//   docs/catalog.json, assets/catalog.svg, the generated README sections,
//   and the static site in docs/ (the lab on index.html, the guides, sitemap,
//   robots, 404), with code blocks highlighted by scripts/highlight-docs.mjs
//   and the art from scripts/site-art.mjs. docs/style.css and docs/site.js
//   are written by hand.
// Usage: npm run docs   (builds the library first)
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { transform } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { highlightDocs } from './highlight-docs.mjs';
import { assetVersion, buildSite, PROJECTS, strings } from '../site/build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lib = await import(pathToFileURL(join(root, 'dist/index.js')).href);
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const REPO = 'https://github.com/kwy404/edgegoat';
const CDN = 'https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/';
const BS = String.fromCharCode(92);

const write = (file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
  console.log(`wrote ${file}`);
};

// ------------------------------------------------------------ catalog data
export const GENERATORS = [
  { fn: 'dates', title: 'Dates', icon: 'dates' },
  { fn: 'timeZones', title: 'Time zones', icon: 'time-zones' },
  { fn: 'strings', title: 'Strings', icon: 'strings' },
  { fn: 'numbers', title: 'Numbers', icon: 'numbers' },
  { fn: 'numericStrings', title: 'Numeric strings', icon: 'numbers' },
  { fn: 'bigints', title: 'BigInts', icon: 'numbers' },
  { fn: 'urls', title: 'URLs', icon: 'urls' },
  { fn: 'emails', title: 'Emails', icon: 'urls' },
  { fn: 'paths', title: 'Paths', icon: 'paths' },
  { fn: 'json', title: 'JSON', icon: 'json' },
  { fn: 'arrays', title: 'Arrays', icon: 'arrays' },
];

const GRID = [
  { icon: 'dates', fns: ['dates'], en: ['Dates', 'DST gaps and overlaps, New Year in 7 zones, leap days, before 1970, 2038, year 10000'], pt: ['Datas', 'Horário de verão (lacunas e sobreposições), Ano Novo em 7 fusos, 29 de fevereiro, antes de 1970, 2038, ano 10000'], es: ['Fechas', 'Huecos y solapamientos del horario de verano, Año Nuevo en 7 zonas, 29 de febrero, antes de 1970, 2038, año 10000'], ja: ['日付', '夏時間の欠落と重複、7 つのゾーンの元日、うるう日、1970 年以前、2038 年、10000 年'], alt: 'Calendar icon for date and daylight saving time edge cases' },
  { icon: 'time-zones', fns: ['timeZones'], en: ['Time zones', 'Curated IANA zones: +05:45, +14:00, -11:00, 30 minute DST, midnight DST'], pt: ['Fusos horários', 'Fusos IANA escolhidos: +05:45, +14:00, -11:00, horário de verão de 30 minutos e à meia-noite'], es: ['Zonas horarias', 'Zonas IANA elegidas: +05:45, +14:00, -11:00, horario de verano de 30 minutos y a medianoche'], ja: ['タイムゾーン', '厳選した IANA ゾーン: +05:45、+14:00、-11:00、30 分の夏時間、深夜の夏時間'], alt: 'Globe icon for time zone test cases' },
  { icon: 'strings', fns: ['strings'], en: ['Strings', 'Emoji, surrogate pairs, NFC vs NFD, bidi, invisible spaces, Turkish i, newlines'], pt: ['Strings', 'Emoji, pares substitutos, NFC vs NFD, bidi, espaços invisíveis, i turco, quebras de linha'], es: ['Strings', 'Emoji, pares sustitutos, NFC vs NFD, bidi, espacios invisibles, i turca, saltos de línea'], ja: ['文字列', '絵文字、サロゲートペア、NFC と NFD、双方向テキスト、見えない空白、トルコ語の i、改行'], alt: 'Text icon for unicode test strings' },
  { icon: 'numbers', fns: ['numbers', 'numericStrings', 'bigints'], en: ['Numbers', '-0, NaN, Infinity, safe integer limits, 0.1 + 0.2, 1e21, numeric strings and BigInt'], pt: ['Números', '-0, NaN, Infinity, limites de inteiros seguros, 0.1 + 0.2, 1e21, strings numéricas e BigInt'], es: ['Números', '-0, NaN, Infinity, límites de enteros seguros, 0.1 + 0.2, 1e21, strings numéricos y BigInt'], ja: ['数値', '-0、NaN、Infinity、安全な整数の限界、0.1 + 0.2、1e21、数値文字列と BigInt'], alt: 'Hash icon for JavaScript number edge cases like negative zero and NaN' },
  { icon: 'urls', fns: ['urls', 'emails'], en: ['URLs and emails', 'WHATWG parser surprises, SSRF and open redirect shapes, RFC 5321 limits'], pt: ['URLs e emails', 'Surpresas do parser WHATWG, formatos de SSRF e open redirect, limites da RFC 5321'], es: ['URLs y emails', 'Sorpresas del parser WHATWG, formas de SSRF y open redirect, límites de la RFC 5321'], ja: ['URL とメール', 'WHATWG パーサーの落とし穴、SSRF とオープンリダイレクトの形、RFC 5321 の上限'], alt: 'Link icon for URL and email edge cases' },
  { icon: 'paths', fns: ['paths'], en: ['Paths', 'Windows vs POSIX, UNC, reserved names, traversal, NFD file names'], pt: ['Caminhos', 'Windows vs POSIX, UNC, nomes reservados, travessia com .., nomes em NFD'], es: ['Rutas', 'Windows vs POSIX, UNC, nombres reservados, recorrido con .., nombres en NFD'], ja: ['パス', 'Windows と POSIX、UNC、予約名、ディレクトリトラバーサル、NFD のファイル名'], alt: 'Folder icon for Windows and POSIX file path edge cases' },
  { icon: 'json', fns: ['json'], en: ['JSON', '10000 levels deep, duplicate keys, 2^53 + 1, __proto__, BOM'], pt: ['JSON', '10000 níveis, chaves duplicadas, 2^53 + 1, __proto__, BOM'], es: ['JSON', '10000 niveles, claves duplicadas, 2^53 + 1, __proto__, BOM'], ja: ['JSON', '10000 階層、重複キー、2^53 + 1、__proto__、BOM'], alt: 'Curly braces icon for JSON parsing edge cases' },
  { icon: 'arrays', fns: ['arrays'], en: ['Arrays', 'Holes, length 2^32 - 1, NaN membership, default sort, too big to spread'], pt: ['Arrays', 'Buracos, length 2^32 - 1, NaN, sort padrão, grande demais para spread'], es: ['Arrays', 'Huecos, length 2^32 - 1, NaN, sort por defecto, demasiado grande para spread'], ja: ['配列', '穴、length 2^32 - 1、NaN の判定、既定の sort、spread できない大きさ'], alt: 'Brackets icon for array edge cases with holes and huge lengths' },
  { icon: 'helpers', fns: [], en: ['Helpers', 'withTimeZone, withFrozenTime, check, assertNoThrow'], pt: ['Helpers', 'withTimeZone, withFrozenTime, check, assertNoThrow'], es: ['Helpers', 'withTimeZone, withFrozenTime, check, assertNoThrow'], ja: ['ヘルパー', 'withTimeZone、withFrozenTime、check、assertNoThrow'], alt: 'Stopwatch icon for the time zone and frozen time test helpers' },
];

function escapeCodePoints(s) {
  let out = '';
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (ch === '"') out += BS + '"';
    else if (ch === BS) out += BS + BS;
    else if (ch === '\n') out += BS + 'n';
    else if (ch === '\r') out += BS + 'r';
    else if (ch === '\t') out += BS + 't';
    else if (cp >= 0x20 && cp <= 0x7e) out += ch;
    else if (cp > 0xffff) out += `${BS}u{${cp.toString(16).toUpperCase()}}`;
    else out += `${BS}u${cp.toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return out;
}

/** Readable, ASCII only rendering of any case value. Emoji and invisible characters appear as escapes. */
export function display(value, depth = 0) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
  if (typeof value === 'number') return Object.is(value, -0) ? '-0' : String(value);
  if (typeof value === 'bigint') return `${value}n`;
  if (typeof value === 'undefined') return 'undefined';
  if (typeof value === 'string') {
    if (value.length > 120) {
      const head = value.slice(0, 40);
      return `"${escapeCodePoints(head)}..." (${value.length} chars)`;
    }
    return `"${escapeCodePoints(value)}"`;
  }
  if (Array.isArray(value)) {
    if (depth > 3) return '[...]';
    const shown = [];
    const limit = Math.min(value.length, 6);
    for (let i = 0; i < limit; i++) {
      if (i in value) shown.push(display(value[i], depth + 1));
      else shown.push('<hole>');
    }
    let text = `[${shown.join(', ')}${value.length > limit ? ', ...' : ''}]`;
    if (value.length > limit) text += ` (length ${value.length})`;
    return text;
  }
  return String(value);
}

/** Kind of value, shown in the site's inspector. */
function kind(value) {
  if (value instanceof Date) return 'Date';
  if (Array.isArray(value)) return 'Array';
  return typeof value;
}

const cases = [];
const counts = {};
for (const g of GENERATORS) {
  const list = lib[g.fn]();
  counts[g.fn] = list.length;
  list.forEach((c, n) => {
    const entry = { id: `${g.fn}-${n + 1}`, generator: g.fn, label: c.label, value: display(c.value), type: kind(c.value), why: c.why, tags: [...c.tags] };
    if (c.zone) entry.zone = c.zone;
    if (c.ref) entry.ref = c.ref;
    cases.push(entry);
  });
}
const total = cases.length;
const gridCount = (fns) => fns.reduce((n, f) => n + counts[f], 0);

write(
  'docs/catalog.json',
  JSON.stringify(
    {
      name: 'edgegoat',
      version: pkg.version,
      total,
      generators: GENERATORS.map((g) => ({ name: `${g.fn}()`, title: g.title, count: counts[g.fn] })),
      cases,
    },
    null,
    2,
  ) + '\n',
);

// ------------------------------------------------------------ catalog.svg
function catalogSvg() {
  const rowH = 38;
  const top = 96;
  const max = Math.max(...Object.values(counts));
  const barX = 250;
  const barW = 560;
  const rows = GENERATORS.map((g, i) => {
    const y = top + i * rowH;
    const w = Math.max(8, Math.round((counts[g.fn] / max) * barW));
    return `<g transform="translate(0 ${y})">
    <text class="label" x="${barX - 16}" y="21" text-anchor="end">${g.fn}()</text>
    <rect class="track" x="${barX}" y="4" width="${barW}" height="24" rx="12"/>
    <rect class="bar${i % 3}" x="${barX}" y="4" width="${w}" height="24" rx="12"/>
    <text class="count" x="${barX + w + 10}" y="22">${counts[g.fn]}</text>
  </g>`;
  }).join('\n  ');
  const H = top + GENERATORS.length * rowH + 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${H}" width="900" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">edgegoat catalog: ${total} edge cases in ${GENERATORS.length} generators</title>
  <desc id="d">Bar chart of edge case counts: ${GENERATORS.map((g) => `${g.fn} ${counts[g.fn]}`).join(', ')}.</desc>
  <style>
    text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .bg { fill: #FFFFFF; stroke: #D0D7DE; }
    .title { fill: #22303C; font-size: 26px; font-weight: 800; }
    .sub { fill: #57606A; font-size: 15px; }
    .label { fill: #22303C; font-size: 16px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .count { fill: #22303C; font-size: 15px; font-weight: 700; }
    .track { fill: #2E9C8A; fill-opacity: 0.1; }
    .bar0 { fill: #2E9C8A; } .bar1 { fill: #3BB09C; } .bar2 { fill: #F2A93B; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #0D1117; stroke: #30363D; }
      .title, .label, .count { fill: #E6EDF3; }
      .sub { fill: #8B949E; }
      .track { fill-opacity: 0.18; }
    }
  </style>
  <rect class="bg" x="1" y="1" width="898" height="${H - 2}" rx="16"/>
  <text class="title" x="40" y="50">${total} edge cases, ${GENERATORS.length} generators</text>
  <text class="sub" x="40" y="75">Every case has a label, a value, a one line why, and tags for filtering.</text>
  ${rows}
</svg>
`;
}
write('assets/catalog.svg', catalogSvg());

// ------------------------------------------------------------ README sections

const UNITS = {
  cases: { en: 'cases', pt: 'casos', es: 'casos', ja: 'ケース' },
  fns: { en: 'functions', pt: 'funções', es: 'funciones', ja: '関数' },
};

function grid(lang) {
  const cells = GRID.map((g) => {
    const [title, line] = g[lang];
    const n = g.fns.length ? gridCount(g.fns) : 4;
    const unit = (g.fns.length ? UNITS.cases : UNITS.fns)[lang];
    return `<td width="33%" valign="top"><img src="${CDN}assets/icons/${g.icon}.svg" width="40" height="40" alt="${lang === 'en' ? g.alt : title}"><br><strong>${title}</strong> <code>${n} ${unit}</code><br><sub>${line}</sub></td>`;
  });
  const rows = [];
  for (let i = 0; i < cells.length; i += 3) rows.push(`<tr>\n${cells.slice(i, i + 3).join('\n')}\n</tr>`);
  return `<table>\n${rows.join('\n')}\n</table>`;
}

function replaceBetween(text, name, content) {
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(text)) throw new Error(`marker ${name} not found`);
  return text.replace(re, `$1\n${content}\n$2`);
}

for (const [file, lang] of [
  ['README.md', 'en'],
  ['i18n/README.pt-BR.md', 'pt'],
  ['i18n/README.es.md', 'es'],
  ['i18n/README.ja.md', 'ja'],
]) {
  const t = strings(lang);
  let text = readFileSync(join(root, file), 'utf8');
  text = replaceBetween(text, 'grid', grid(lang));
  text = text.replace(/<!-- total -->\d+<!-- \/total -->/g, `<!-- total -->${total}<!-- /total -->`);
  text = replaceBetween(text, 'more', PROJECTS.map(([name, href]) => `- [${name}](${href}): ${t.project(name)}`).join('\n'));
  write(file, text);
}


// ------------------------------------------------------------ site
// The "try it" demo runs the published build in a worker (docs/assets/try-worker.js).
// Written before the pages, because the asset version hashes it.
const minified = await transform(readFileSync(join(root, 'dist/index.js'), 'utf8'), { minify: true, format: 'esm', target: 'es2020', legalComments: 'none' });
write('docs/assets/edgegoat.js', `/* edgegoat ${pkg.version}, MIT license, ${REPO} */
${minified.code}`);
// The worker imports the library with the same ?v= as the pages.
{
  const file = join(root, 'docs/assets/try-worker.js');
  const js = readFileSync(file, 'utf8').replace(/from '\.\/edgegoat\.js(\?v=[0-9a-f]+)?'/, `from './edgegoat.js?v=${assetVersion()}'`);
  if (!js.includes('edgegoat.js?v=')) throw new Error('try-worker.js import changed: update scripts/build-docs.mjs');
  writeFileSync(file, js);
}
// The site itself (pages in four languages, sitemap, robots, 404) is built by
// site/build.mjs; docs/style.css and docs/site.js are written by hand.
const PALETTE_TAGS = ['dst', 'year-boundary', 'surrogate', 'emoji', 'normalization', 'bidi', 'sign', 'nan', 'precision', 'traversal', 'windows', 'security', 'invalid', 'sparse'];
const files = await buildSite({ cases, counts, total, version: pkg.version, GENERATORS, PALETTE_TAGS });
for (const f of files) console.log(`wrote ${f}`);
write('docs/.nojekyll', '');

// Static files the site needs from assets/.
mkdirSync(join(root, 'docs/assets'), { recursive: true });
copyFileSync(join(root, 'assets/mascot.svg'), join(root, 'docs/assets/mascot.svg'));
copyFileSync(join(root, 'assets/favicon.svg'), join(root, 'docs/favicon.svg'));
// Seasonal art (scripts/season-art.mjs writes it to assets/seasons).
rmSync(join(root, 'docs/assets/seasons'), { recursive: true, force: true });
cpSync(join(root, 'assets/seasons'), join(root, 'docs/assets/seasons'), { recursive: true });
// Syntax highlighting is part of the build, so the generated docs check covers it.
const highlighted = await highlightDocs();
console.log(`highlighted code in ${highlighted.length} pages`);
console.log(`catalog: ${total} cases`, counts);
