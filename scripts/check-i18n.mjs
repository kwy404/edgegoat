// Fails when a translation of the site or the README falls out of step with
// English: a missing or extra string, a different {placeholder}, an untranslated
// case reason, a guide with other slugs, sections or code, or a README without
// the language line.
// Usage: node scripts/check-i18n.mjs   (needs docs/catalog.json: npm run docs)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['pt', 'es', 'ja'];
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);
const holes = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s) => [...String(s).matchAll(/<(\w+)[\s>]/g)].map((m) => m[1]).sort().join(',');

// 1. UI strings: same keys, same shape, same placeholders and HTML tags.
function compare(en, other, path, file) {
  if (Array.isArray(en)) {
    if (!Array.isArray(other)) return fail(file, `${path} should be a list`);
    if (other.length !== en.length) fail(file, `${path} has ${other.length} items, English has ${en.length}`);
    en.forEach((v, i) => compare(v, other[i], `${path}[${i}]`, file));
    return;
  }
  if (en && typeof en === 'object') {
    if (!other || typeof other !== 'object') return fail(file, `${path} should be an object`);
    for (const k of Object.keys(en)) {
      if (!(k in other)) fail(file, `missing key ${path ? `${path}.` : ''}${k}`);
      else compare(en[k], other[k], path ? `${path}.${k}` : k, file);
    }
    for (const k of Object.keys(other)) if (!(k in en)) fail(file, `extra key ${path ? `${path}.` : ''}${k}`);
    return;
  }
  if (typeof other !== 'string') return fail(file, `${path} should be text`);
  if (!other.trim()) fail(file, `${path} is empty`);
  if (holes(en) !== holes(other)) fail(file, `${path} placeholders {${holes(other)}} differ from English {${holes(en)}}`);
  if (tags(en) !== tags(other)) fail(file, `${path} HTML tags differ from English`);
}
const en = json('site/i18n/en.json');
for (const lang of LANGS) compare(en, json(`site/i18n/${lang}.json`), '', `site/i18n/${lang}.json`);
// Search result limits for the home page, with the real case count filled in.
const total = json('docs/catalog.json').total;
for (const lang of ['en', ...LANGS]) {
  const s = json(`site/i18n/${lang}.json`).home;
  const file = `site/i18n/${lang}.json`;
  if (s.title.length > 60) fail(file, `home.title is ${s.title.length} characters, keep it under 60`);
  const d = s.description.replace('{total}', total);
  if (d.length > 155) fail(file, `home.description is ${d.length} characters, keep it under 155`);
}

// 2. Case reasons: every reason in the catalog has a translation.
const whys = [...new Set(json('docs/catalog.json').cases.map((c) => c.why))];
for (const lang of LANGS) {
  const file = `site/i18n/why/${lang}.json`;
  const map = json(file);
  const missing = whys.filter((w) => typeof map[w] !== 'string' || !map[w].trim());
  if (missing.length) fail(file, `${missing.length} case reasons without a translation, first: "${missing[0]}"`);
  const stale = Object.keys(map).filter((w) => !whys.includes(w));
  if (stale.length) fail(file, `${stale.length} translations of reasons no case has anymore, first: "${stale[0]}"`);
}

// 3. Guides: same slugs, same number of sections and questions, same code.
const guides = async (file) => (await import(pathToFileURL(join(root, file)).href)).GUIDES;
const codeOf = (html) => [...html.matchAll(/<pre>[\s\S]*?<\/pre>/g)].map((m) => m[0]);
const enGuides = await guides('scripts/site-content.mjs');
for (const lang of LANGS) {
  const file = `site/guides/${lang}.mjs`;
  const list = await guides(file);
  if (list.map((g) => g.slug).join() !== enGuides.map((g) => g.slug).join()) fail(file, 'guide slugs differ from English');
  enGuides.forEach((g, i) => {
    const o = list[i];
    if (!o) return;
    for (const k of ['nav', 'title', 'description', 'h1', 'lede']) if (typeof o[k] !== 'string' || !o[k].trim()) fail(file, `${g.slug} has no ${k}`);
    if (o.title && o.title.length > 60) fail(file, `${g.slug} title is ${o.title.length} characters, keep it under 60`);
    if (o.description && o.description.length > 155) fail(file, `${g.slug} description is ${o.description.length} characters, keep it under 155`);
    if (o.sections.length !== g.sections.length) fail(file, `${g.slug} has ${o.sections.length} sections, English has ${g.sections.length}`);
    if (o.faq.length !== g.faq.length) fail(file, `${g.slug} has ${o.faq.length} questions, English has ${g.faq.length}`);
    g.sections.forEach(([, html], s) => {
      const theirs = o.sections[s] ? codeOf(o.sections[s][1]) : [];
      if (codeOf(html).join('\n') !== theirs.join('\n')) fail(file, `${g.slug} section ${s + 1} code differs from English`);
    });
  });
}

// 4. READMEs: all four exist and link each other.
const READMES = ['README.md', 'i18n/README.pt-BR.md', 'i18n/README.es.md', 'i18n/README.ja.md'];
for (const file of READMES) {
  const text = readFileSync(join(root, file), 'utf8');
  for (const other of READMES) {
    const name = other.split('/').pop();
    if (other !== file && !text.includes(name)) fail(file, `the language line does not link ${name}`);
  }
}

if (problems.length) {
  console.error(`i18n check: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`i18n check: en, ${LANGS.join(', ')} in step (${Object.keys(en).length} string groups, ${whys.length} case reasons, ${enGuides.length} guides, ${READMES.length} READMEs)`);
