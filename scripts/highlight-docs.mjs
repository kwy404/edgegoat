// Pre-renders syntax highlighting for every code block in docs/*.html with
// Shiki and the VS Code themes light-plus and dark-plus (dual themes, switched
// by CSS). No highlighter runs in the browser.
//
// Source blocks are written by scripts/build-docs.mjs as
//   <pre><code class="language-js" data-title="optional file name">raw code</code></pre>
// and replaced by an editor style block. Running this again first turns every
// highlighted block back into its source form, so the output is idempotent.
// Usage: npm run docs:highlight   (also runs at the end of npm run docs)
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHighlighter } from 'shiki';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');

// File icon text per language, in the colors VS Code uses (see docs/style.css).
const ICONS = { js: 'JS', ts: 'TS', sh: '&gt;_', yaml: 'YML', json: 'JSON', html: '&lt;/&gt;' };

/** File name shown in the editor tab when the block has no data-title. */
function defaultTitle(lang, code) {
  const isTest = /\b(test|it|describe)(\.each)?\(/.test(code);
  if (lang === 'js' || lang === 'ts') return `example${isTest ? '.test' : ''}.${lang}`;
  if (lang === 'sh') return 'Terminal';
  if (lang === 'yaml') return 'ci.yml';
  return lang;
}
const THEMES = { light: 'light-plus', dark: 'dark-plus' };
// Icons from the sprite that site/art.mjs puts on every page.
const COPY_ICONS = ['copy', 'check'].map((n) => `<svg class="eg-ic" aria-hidden="true" focusable="false"><use href="#i-ui-${n}"></use></svg>`).join('');

// Button and label text in the language of the page (site/i18n/<lang>.json).
const LABELS = {};
function labels(html) {
  const lang = (/<html lang="([a-z]{2})/.exec(html) || [])[1] || 'en';
  if (!LABELS[lang]) {
    const file = join(root, 'site/i18n', `${lang}.json`);
    const common = JSON.parse(readFileSync(file, 'utf8')).common;
    LABELS[lang] = {
      copy: common.copy,
      copied: common.copied,
      copyCode: (title) => common.copyCode.replace('{title}', title),
      codeOf: (title) => common.codeOf.replace('{title}', title),
      terminal: common.terminal,
    };
  }
  return LABELS[lang];
}

const SOURCE = /<pre><code class="language-([\w-]+)"(?: data-title="([^"]*)")?>([\s\S]*?)<\/code><\/pre>/g;
const RENDERED = /<div class="ed" data-lang="([\w-]+)"(?: data-title="([^"]*)")?>[\s\S]*?<code>([\s\S]*?)<\/code><\/pre><\/div><!--\/ed-->/g;

const escText = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escAttr = (s) => escText(s).replaceAll('"', '&quot;');

function decode(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
}

/** Turns highlighted blocks back into source blocks. */
export function unhighlight(html) {
  return html.replace(RENDERED, (_, lang, title, inner) => {
    const t = title === undefined ? '' : ` data-title="${title}"`;
    return `<pre><code class="language-${lang}"${t}>${escText(decode(inner))}</code></pre>`;
  });
}

let highlighter;
async function getHighlighter(langs) {
  highlighter ??= await createHighlighter({ themes: Object.values(THEMES), langs: [] });
  for (const lang of langs) {
    if (!highlighter.getLoadedLanguages().includes(lang)) await highlighter.loadLanguage(lang);
  }
  return highlighter;
}

/** Highlights every source block of one HTML document. */
export async function highlightHtml(html) {
  const L = labels(html);
  const source = unhighlight(html);
  const blocks = [...source.matchAll(SOURCE)];
  if (!blocks.length) return source;
  const hl = await getHighlighter([...new Set(blocks.map((b) => b[1]))]);
  let n = 0;
  return source.replace(SOURCE, (_, lang, title, inner) => {
    n += 1;
    const id = `code-${n}`;
    const code = decode(inner);
    const lines = code.split('\n').length;
    const raw = title ? decode(title) : defaultTitle(lang, code);
    const label = raw === 'Terminal' ? L.terminal : raw;
    const pre = hl
      .codeToHtml(code, { lang, themes: THEMES, defaultColor: false })
      .replace('<pre class="shiki', `<pre id="${id}" v-pre aria-label="${escAttr(L.codeOf(label))}" class="shiki${lines >= 3 ? ' numbered' : ''}`);
    const t = title === undefined ? '' : ` data-title="${title}"`;
    return (
      `<div class="ed" data-lang="${lang}"${t}>` +
      `<div class="ed-bar"><span class="ed-dots" aria-hidden="true"><i></i><i></i><i></i></span>` +
      `<span class="ed-tab"><span class="ed-file" data-lang="${lang}" aria-hidden="true">${ICONS[lang] ?? ''}</span><span class="ed-title">${escText(label)}</span></span>` +
      `<button type="button" class="eg-copy ed-copy" v-cloak v-copy-from="#${id}" v-copy-label="${escAttr(L.copied)}" aria-label="${escAttr(L.copyCode(label))}">${COPY_ICONS}<span>${escText(L.copy)}</span></button></div>` +
      `${pre}</div><!--/ed-->`
    );
  });
}

/** Every .html file under docs/, language folders included. */
function htmlFiles(dir, prefix = '') {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== 'assets' && name !== 'fonts') out.push(...htmlFiles(path, `${prefix}${name}/`));
    } else if (name.endsWith('.html')) out.push(prefix + name);
  }
  return out;
}

/** Highlights every docs/**.html file in place. Returns the files that changed. */
export async function highlightDocs() {
  const changed = [];
  for (const file of htmlFiles(docs)) {
    const path = join(docs, file);
    const before = readFileSync(path, 'utf8');
    const after = await highlightHtml(before);
    if (after !== before) {
      writeFileSync(path, after);
      changed.push(file);
    }
  }
  return changed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const changed = await highlightDocs();
  console.log(changed.length ? `highlighted ${changed.join(', ')}` : 'code blocks already highlighted');
}
