// Builds the static site in docs/ in four languages: the home page (the high
// wire show: hero, try it demo, case catalog, quick start, bugs, guides, FAQ),
// the guides, the 404 page, sitemap and robots. Strings come from
// site/i18n/<lang>.json, guide text from scripts/site-content.mjs (English)
// and site/guides/<lang>.mjs, translated case reasons from
// site/i18n/why/<lang>.json. Called by scripts/build-docs.mjs, which passes
// the catalog it computed from the library.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bigTop, burst, emptyWire, icon, netStrip, pedestal, seal, sprite } from './art.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

export const LANGS = ['en', 'pt', 'es', 'ja'];
const SITE = 'https://kwy404.github.io/edgegoat/';
const REPO = 'https://github.com/kwy404/edgegoat';
const NPM = 'https://www.npmjs.com/package/edgegoat';
const AUTHOR = 'https://github.com/kwy404';
const LINKEDIN = 'https://www.linkedin.com/in/alexandre-silva-173687256/';
const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css';
const MONSOON_JS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.js';
const VOODOO = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js';
const LIBS = {
  monsoon: ['Monsoon', 'https://github.com/kwy404/monsoon'],
  voodoo: ['Voodoo.js', 'https://github.com/kwy404/Voodoo.js'],
  glyphfox: ['glyphfox', 'https://github.com/kwy404/glyphfox'],
};
export const PUBLISHED = '2026-10-12';
export const UPDATED = '2026-12-04';

// Sibling projects for the footer ("More from kwy404"); the text is in i18n.
export const PROJECTS = [
  ['Monsoon', 'https://kwy404.github.io/monsoon/'],
  ['Voodoo.js', 'https://kwy404.github.io/Voodoo.js/'],
  ['glyphfox', 'https://kwy404.github.io/glyphfox/'],
  ['breakhound', 'https://kwy404.github.io/breakhound/'],
  ['vueleap', 'https://kwy404.github.io/vueleap/'],
  ['graphemely', 'https://kwy404.github.io/graphemely/'],
  ['numberparrot', 'https://kwy404.github.io/numberparrot/'],
  ['cookieowl', 'https://kwy404.github.io/cookieowl/'],
  ['installkite', 'https://kwy404.github.io/installkite/'],
  ['a11ymedic', 'https://kwy404.github.io/a11ymedic/'],
  ['fontsketch', 'https://kwy404.github.io/fontsketch/'],
  ['kastor', 'https://kwy404.github.io/kastor/'],
];

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const strip = (html) => html.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').replaceAll('&quot;', '"');
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Hyphens in labels and titles never start a new line: U+2011 is a hyphen
// that does not break.
const nb = (s) => String(s).replaceAll('-', '‑');
const pad = (n) => String(n).padStart(3, '0');
const read = (p) => JSON.parse(readFileSync(join(here, p), 'utf8'));

// ------------------------------------------------------------ strings
/** Loads the strings of one language and returns t(key, vars). Missing keys fail the build. */
export function strings(lang) {
  const data = read(`i18n/${lang}.json`);
  const t = (key, vars = {}) => {
    let v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data);
    if (v === undefined) throw new Error(`site/i18n/${lang}.json: missing key ${key}`);
    if (typeof v !== 'string') return v;
    return v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  };
  // Project names contain dots (Voodoo.js), so they get their own lookup.
  t.project = (name) => {
    const v = data.projects?.[name];
    if (typeof v !== 'string') throw new Error(`site/i18n/${lang}.json: missing key projects["${name}"]`);
    return v;
  };
  t.data = data;
  return t;
}

async function guidesFor(lang) {
  const file = lang === 'en' ? join(root, 'scripts/site-content.mjs') : join(here, `guides/${lang}.mjs`);
  return (await import(pathToFileURL(file).href)).GUIDES;
}

// ------------------------------------------------------------ shared pieces
const dirOf = (lang) => (lang === 'en' ? '' : `${lang}/`);
const urlOf = (lang, slug = '') => SITE + dirOf(lang) + (slug === 'index.html' ? '' : slug);

// Forced dark browsers (Opera GX, Chromium auto dark): the resolved theme is
// always written as "only light" or "only dark", inline and in the meta tag.
const CS_FORCE = `<script>/*cs-force*/(function(){var r=document.documentElement,q=matchMedia('(prefers-color-scheme: light)'),L={'colmeia-clara':1,papel:1};function t(){var s=r.getAttribute('data-site-theme');if(s)return L[s]?'light':'dark';var a=r.getAttribute('data-theme');if(a==='light'||a==='dark')return a;return q.matches?'light':'dark'}function p(){var c='only '+t(),m=document.querySelectorAll('meta[name=color-scheme]'),i;if(r.style.colorScheme!==c)r.style.colorScheme=c;if(!m.length&&document.head){var n=document.createElement('meta');n.name='color-scheme';document.head.appendChild(n);m=[n]}for(i=0;i<m.length;i++)if(m[i].content!==c)m[i].content=c}var z=document.createElement('style');z.textContent=':root[data-theme=light],:root.light{color-scheme:only light!important}:root[data-theme=dark],:root.dark{color-scheme:only dark!important}:root[data-site-theme=colmeia-clara],:root[data-site-theme=papel]{color-scheme:only light!important}';(document.head||r).appendChild(z);p();new MutationObserver(p).observe(r,{attributes:true,attributeFilter:['data-theme','data-site-theme','style']});if(q.addEventListener)q.addEventListener('change',p);document.addEventListener('DOMContentLoaded',p)})();</script>`;

// Restores a saved light or dark choice before the first paint. Voodoo.js
// (v-theme-toggle) stores it in localStorage under voodoo:theme.
const THEME_BOOT = `<script>(function(){try{var t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t);var r=document.documentElement;if(t==='light'||t==='dark'){r.setAttribute('data-theme',t);r.style.colorScheme='only '+t}}catch(e){}})();</script>`;

// On the English home page only: a first visit with a pt, es or ja browser
// goes to that language. A choice made in the language menu is remembered.
const LANG_BOOT = `<script>(function(){try{var k='edgegoat:lang',s=localStorage.getItem(k);if(s)return;var l=(navigator.language||'').slice(0,2).toLowerCase();if(l==='pt'||l==='es'||l==='ja'){localStorage.setItem(k,l);location.replace(l+'/'+location.search+location.hash)}else localStorage.setItem(k,'en')}catch(e){}})();</script>`;

function head({ lang, t, slug, title, description, jsonld, type, base, preloadArt }) {
  const url = urlOf(lang, slug);
  const alternates = LANGS.map((l) => `<link rel="alternate" hreflang="${t.data.lang.html === 'pt-BR' && l === 'pt' ? 'pt-BR' : l}" href="${urlOf(l, slug)}">`).join('\n');
  const i18n = { common: t.data.common, try: t.data.try, lab: t.data.lab, season: t.data.season, search: { empty: t.data.search.empty } };
  return `<!doctype html>
<html lang="${t('lang.html')}">
<head>${CS_FORCE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${THEME_BOOT}
${slug === 'index.html' && lang === 'en' ? LANG_BOOT : ''}
<script src="${base}seasons.js?v=${assetVersion()}"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alternates.replace('hreflang="pt"', 'hreflang="pt-BR"')}
<link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}">
<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#c8264b">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="edgegoat">
<meta property="og:locale" content="${t('lang.og')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t('home.sceneTitle'))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}og.png">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="${base}fonts/ultra-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}fonts/fonts.css?v=${assetVersion()}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${base}style.css?v=${assetVersion()}">
<script src="${MONSOON_JS}" defer></script>
<script src="${VOODOO}" defer></script>
<script src="${base}site.js?v=${assetVersion()}" defer></script>
<script type="application/json" id="eg-i18n">${JSON.stringify(i18n).replaceAll('<', '\\u003c')}</script>
<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>${preloadArt ? '' : ''}
</head>`;
}

function langMenu(lang, t, slug, base) {
  const items = LANGS.map((l) => {
    const s = strings(l);
    const href = `${base}${dirOf(l)}${slug === 'index.html' ? '' : slug}` || './';
    return `<li role="none"><a role="menuitem" href="${href || './'}" hreflang="${s('lang.html')}" lang="${s('lang.html')}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l === lang ? icon('ui-check', 'eg-ic eg-ic-xs') : '<span class="eg-ic-xs" aria-hidden="true"></span>'}${esc(s('lang.name'))}</a></li>`;
  }).join('');
  return `<div class="eg-lang" v-component="eg-menu">
    <button type="button" class="eg-iconbtn eg-lang-btn" aria-haspopup="true" :aria-expanded="open ? 'true' : 'false'" aria-expanded="false" aria-controls="eg-lang-list" aria-label="${esc(t('lang.current'))}" @click="toggle()" @keydown="btnKeys($event)">${icon('ui-lang')}<span class="eg-lang-code">${lang.toUpperCase()}</span>${icon('ui-down', 'eg-ic eg-ic-xs')}</button>
    <ul id="eg-lang-list" class="eg-menu" role="menu" aria-label="${esc(t('lang.menu'))}" v-cloak v-show="open" @keydown="listKeys($event)">${items}</ul>
  </div>`;
}

function palette(t, base, guides, ctx) {
  const item = (attrs, ic, text, extra = '') => `<a class="command-palette-item" ${attrs}>${ic}<span>${text}</span>${extra}</a>`;
  const gens = ctx.GENERATORS.map((g) => item(`href="${base}?gen=${g.fn}#catalog" data-gen="${g.fn}" data-keywords="${esc(g.title)} generator"`, icon(g.fn), `${g.fn}()`, `<span class="command-palette-shortcut">${ctx.counts[g.fn]}</span>`)).join('\n      ');
  const tagCount = (tag) => ctx.cases.filter((c) => c.tags.includes(tag)).length;
  const tags = ctx.PALETTE_TAGS.map((tag) => item(`href="${base}?tags=${tag}#catalog" data-tag="${tag}" data-keywords="tag filter"`, icon('ui-tag'), esc(t('search.tag', { tag })), `<span class="command-palette-shortcut">${tagCount(tag)}</span>`)).join('\n      ');
  const gl = guides.map((g) => item(`href="${base}${g.slug}" data-keywords="guide ${esc(g.about.join(' '))}"`, icon('ui-book'), esc(g.h1))).join('\n      ');
  return `<dialog id="palette" class="modal modal-top" aria-label="${esc(t('search.dialog'))}">
  <div class="command-palette" data-m-command data-m-command-hotkey="mod+k" data-m-command-empty="${esc(t('search.empty'))}">
    <label class="command-palette-search"><input class="command-palette-input" placeholder="${esc(t('search.placeholder'))}" aria-label="${esc(t('search.placeholder'))}"></label>
    <div class="command-palette-list">
      <p class="command-palette-heading">${esc(t('search.generators'))}</p>
      ${gens}
      <p class="command-palette-heading">${esc(t('search.tags'))}</p>
      ${tags}
      <p class="command-palette-heading">${esc(t('search.guides'))}</p>
      ${gl}
      <p class="command-palette-heading">${esc(t('search.links'))}</p>
      ${item(`href="${REPO}" data-keywords="source code repository"`, icon('brand-github'), esc(t('search.repo')))}
      ${item(`href="${NPM}" data-keywords="package install"`, icon('ui-package'), esc(t('search.npm')))}
      ${item(`href="${ctx.rootBase}catalog.json" data-keywords="data download export"`, icon('ui-json'), 'catalog.json')}
      ${item(`href="${REPO}/blob/main/CHANGELOG.md" data-keywords="releases versions"`, icon('ui-steps'), esc(t('common.changelog')))}
      <button type="button" class="command-palette-item" data-action="theme" data-keywords="dark light mode appearance">${icon('ui-moon')}<span>${esc(t('search.theme'))}</span></button>
    </div>
    <div class="command-palette-footer"><span><kbd>Up</kbd> <kbd>Down</kbd> ${esc(t('search.move'))}</span><span><kbd>Enter</kbd> ${esc(t('search.open'))}</span><span><kbd>Esc</kbd> ${esc(t('search.esc'))}</span></div>
  </div>
  <form method="dialog" class="modal-backdrop"><button aria-label="${esc(t('search.closeLabel'))}">${esc(t('common.close'))}</button></form>
</dialog>`;
}

function topbar({ lang, t, slug, base, current, guides, ctx }) {
  const link = (href, text, key) => `<a href="${href}" class="eg-navlink"${current === key ? ' aria-current="page"' : ''}>${esc(text)}</a>`;
  const links = [
    link(`${base}#try`, t('nav.try'), 'try'),
    link(`${base}#catalog`, t('nav.lab'), 'lab'),
    link(`${base}${guides[0].slug}`, t('nav.guides'), 'guides'),
    link(`${base}#quick-start`, t('nav.start'), 'start'),
  ].join('');
  return `<header class="eg-top">
  <div class="eg-top-in">
    <a href="${base || './'}" class="eg-brand" aria-label="${esc(t('common.home'))}">${seal(38)}<span class="eg-word">edge<b>goat</b></span></a>
    <a href="${REPO}/blob/main/CHANGELOG.md" class="eg-ver" title="${esc(t('common.changelog'))}">v${ctx.version}</a>
    <nav class="eg-nav" aria-label="${esc(t('nav.main'))}">${links}</nav>
    <div class="eg-top-end">
      <button type="button" class="eg-searchbtn" data-open-palette aria-haspopup="dialog" aria-controls="palette">${icon('ui-search')}<span class="eg-searchbtn-label">${esc(t('search.button'))}</span><span class="eg-kbd" aria-hidden="true"><kbd>Ctrl</kbd><kbd>K</kbd></span></button>
      ${langMenu(lang, t, slug, ctx.rootBase)}
      <a class="eg-iconbtn eg-hide-sm" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor"><svg class="eg-ic" viewBox="0 0 24 24" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><a href="${REPO}" class="eg-iconbtn eg-hide-sm" aria-label="${esc(t('common.github'))}">${icon('brand-github')}</a>
      <button type="button" class="eg-iconbtn eg-theme" v-theme-toggle aria-label="${esc(t('common.theme'))}" title="${esc(t('common.themeTitle'))}"><span class="eg-ti eg-ti-system">${icon('ui-system')}</span><span class="eg-ti eg-ti-light">${icon('ui-sun')}</span><span class="eg-ti eg-ti-dark">${icon('ui-moon')}</span></button>
      <details class="eg-burger"><summary class="eg-iconbtn" aria-label="${esc(t('common.menu'))}">${icon('ui-menu')}</summary><nav class="eg-burger-panel" aria-label="${esc(t('nav.mobile'))}">${links}<a href="${REPO}" class="eg-navlink">GitHub</a><a href="${NPM}" class="eg-navlink">npm</a></nav></details>
    </div>
  </div>
</header>`;
}

function footer({ t, base, guides, ctx }) {
  const lib = (k) => `<a href="${LIBS[k][1]}">${LIBS[k][0]}</a>`;
  return `<footer class="eg-foot">
  <div class="eg-foot-scallop" aria-hidden="true"></div>
  <div class="eg-wrap eg-foot-grid">
    <div class="eg-foot-brand">
      <a href="${base || './'}" class="eg-brand">${seal(44)}<span class="eg-word">edge<b>goat</b></span></a>
      <p>${esc(t('footer.tagline', { total: ctx.total }))}</p>
      <p class="eg-made">${esc(t('footer.made'))} <a href="${AUTHOR}" rel="me noopener">Alexandre Kohler</a> <span class="eg-social"><a href="${AUTHOR}" rel="me noopener" aria-label="${esc(t('footer.onGithub'))}">${icon('brand-github')}</a><a href="${LINKEDIN}" rel="me noopener" aria-label="${esc(t('footer.onLinkedin'))}">${icon('brand-linkedin')}</a></span></p>
      <p class="eg-built">${t('footer.built', { monsoon: lib('monsoon'), voodoo: lib('voodoo'), glyphfox: lib('glyphfox') })}</p>
    </div>
    <nav aria-label="${esc(t('footer.guides'))}">
      <p class="eg-foot-title">${esc(t('footer.guides'))}</p>
      <ul>${guides.map((g) => `<li><a href="${base}${g.slug}">${esc(g.nav)}</a></li>`).join('')}</ul>
    </nav>
    <nav aria-label="${esc(t('footer.project'))}">
      <p class="eg-foot-title">${esc(t('footer.project'))}</p>
      <ul>
        <li><a href="${base}#catalog">${esc(t('footer.lab'))}</a></li>
        <li><a href="${ctx.rootBase}catalog.json">catalog.json</a></li>
        <li><a href="${REPO}">GitHub</a></li>
        <li><a href="${NPM}">npm</a></li>
        <li><a href="${REPO}/blob/main/CHANGELOG.md">${esc(t('common.changelog'))}</a></li>
        <li><a href="${REPO}/blob/main/CONTRIBUTING.md">${esc(t('footer.contributing'))}</a></li>
      </ul>
    </nav>
    <nav aria-label="${esc(t('footer.more'))}" class="eg-foot-more">
      <p class="eg-foot-title">${esc(t('footer.more'))}</p>
      <ul>${PROJECTS.map(([name, href]) => `<li><a href="${href}">${esc(name)}</a><span>${esc(t.project(name))}</span></li>`).join('')}</ul>
    </nav>
  </div>
  <div class="eg-wrap eg-foot-bottom"><p>${esc(t('footer.bottom'))}</p><p><a href="${ctx.rootBase}sitemap.xml">${esc(t('footer.sitemap'))}</a></p></div>
</footer>`;
}

function layout(o) {
  const { t, body, bodyClass = '' } = o;
  return `${head(o)}
<body class="antialiased eg-body${bodyClass ? ` ${bodyClass}` : ''}">
${sprite()}
<a href="#main" class="eg-skip">${esc(t('common.skip'))}</a>
${topbar(o)}
${palette(t, o.base, o.guides, o.ctx)}
<main id="main">
${body}
</main>
${footer(o)}
</body>
</html>
`;
}

// Source form of a code block; scripts/highlight-docs.mjs highlights it.
const code = (text, lang = 'js', title) => `<pre><code class="language-${lang}"${title ? ` data-title="${esc(title)}"` : ''}>${esc(text.trim())}</code></pre>`;

const INSTALL = [
  ['npm', 'npm install --save-dev edgegoat'],
  ['pnpm', 'pnpm add --save-dev edgegoat'],
  ['yarn', 'yarn add --dev edgegoat'],
  ['bun', 'bun add --dev edgegoat'],
];

const BUGS = [
  ['github/relative-time-element#384', 'https://github.com/github/relative-time-element/pull/384', 'dates'],
  ['mozilla/pdf.js#22017', 'https://github.com/mozilla/pdf.js/pull/22017', 'numbers'],
  ['google/budoux#1411', 'https://github.com/google/budoux/pull/1411', 'strings'],
  ['microsoft/vscode-js-debug#2423', 'https://github.com/microsoft/vscode-js-debug/pull/2423', 'strings'],
  ['salesforce/tough-cookie#644', 'https://github.com/salesforce/tough-cookie/pull/644', 'numbers'],
];

const SHOWCASE = `import { describe, expect, test } from 'vitest';
import { dates, numbers, strings, withTimeZone } from 'edgegoat';
import { addDays, formatPrice, truncate } from './my-code';

describe('addDays keeps the wall clock across DST', () => {
  test.each(dates({ tags: ['dst'] }))('$label', ({ value, zone }) => {
    withTimeZone(zone, () => {
      expect(addDays(value, 1).getHours()).toBe(value.getHours());
    });
  });
});

test.each(strings({ tags: ['surrogate'] }))('truncate keeps $label whole', ({ value }) => {
  expect(truncate(value, 5).isWellFormed()).toBe(true);
});

test.each(numbers({ tags: ['sign'] }))('formatPrice($label)', ({ value }) => {
  expect(formatPrice(value)).not.toMatch(/^-0/);
});`;

const TRY_TYPES = ['strings', 'numbers', 'dates', 'emails', 'urls', 'paths', 'json', 'arrays', 'timeZones', 'numericStrings', 'bigints'];
const TRY_SHOWN = 6;

const GROUPS = [
  { id: 'time', icon: 'dates', slugs: ['test-timezones-javascript.html', 'test-daylight-saving-time-jest.html'] },
  { id: 'unicode', icon: 'strings', slugs: ['unicode-test-strings.html'] },
  { id: 'numbers', icon: 'numbers', slugs: ['javascript-number-edge-cases.html'] },
];
const RELATED = {
  'test-timezones-javascript.html': { gen: 'timeZones', tags: [] },
  'test-daylight-saving-time-jest.html': { gen: 'dates', tags: ['dst'] },
  'unicode-test-strings.html': { gen: 'strings', tags: ['surrogate', 'emoji', 'normalization', 'bidi', 'invisible'] },
  'javascript-number-edge-cases.html': { gen: 'numbers', tags: [] },
};
const groupOf = (slug) => GROUPS.find((g) => g.slugs.includes(slug));

// ------------------------------------------------------------ components
function sectionHead({ act, eyebrow, h2, id, p, ic }) {
  return `<header class="eg-shead">
      ${act ? `<p class="eg-act"><span>${esc(act)}</span></p>` : ''}
      <p class="eg-ribbon">${ic ? icon(ic, 'eg-ic eg-ic-sm') : ''}<span>${esc(eyebrow)}</span></p>
      <h2 id="${id}">${esc(h2)}</h2>
      ${p ? `<p class="eg-slede">${p}</p>` : ''}
    </header>`;
}

function tabs(name, label, items) {
  // items: [[tabLabel, panelHtml]]
  return `<div class="eg-tabs" v-component="eg-tabs" data-name="${name}">
    <div class="eg-tablist" role="tablist" aria-label="${esc(label)}" @keydown="keys($event)">
      ${items.map(([lab], i) => `<button type="button" role="tab" id="${name}-tab-${i}" class="eg-tab" aria-controls="${name}-panel-${i}" :aria-selected="tab === ${i} ? 'true' : 'false'" :tabindex="tab === ${i} ? 0 : -1" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} @click="tab = ${i}">${esc(lab)}</button>`).join('\n      ')}
    </div>
    ${items.map(([, html], i) => `<div role="tabpanel" id="${name}-panel-${i}" class="eg-tabpanel" aria-labelledby="${name}-tab-${i}" v-show="tab === ${i}"${i ? ' hidden' : ''}>${html}</div>`).join('\n    ')}
  </div>`;
}

function faqAccordion(faq, name) {
  return `<div class="eg-faq" v-pre>
    ${faq.map(([q, a], i) => `<details class="eg-faq-item" name="${name}"${i === 0 ? ' open' : ''}><summary><span class="eg-faq-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span class="eg-faq-q">${esc(q)}</span>${icon('ui-plus', 'eg-ic eg-faq-ic')}</summary><div class="eg-faq-a"><p>${a}</p></div></details>`).join('\n    ')}
  </div>`;
}

function installTicket(t) {
  return `<div class="eg-ticket-install">
    <span class="eg-ticket-stub" aria-hidden="true">${icon('ui-terminal')}</span>
    <code id="eg-install-cmd">${INSTALL[0][1]}</code>
    <button type="button" class="eg-copy" v-copy-from="#eg-install-cmd" v-copy-label="${esc(t('common.copied'))}" aria-label="${esc(t('common.copy'))}: ${INSTALL[0][1]}">${icon('ui-copy')}${icon('ui-check')}<span>${esc(t('common.copy'))}</span></button>
  </div>`;
}

// ------------------------------------------------------------ home
function tryIt(t, ctx) {
  const first = ctx.cases.filter((c) => c.generator === 'strings').slice(0, TRY_SHOWN);
  const chip = (fn) => `<button type="button" class="eg-type" data-gen="${fn}" :class="{ 'is-on': gen === '${fn}' }" :aria-pressed="gen === '${fn}' ? 'true' : 'false'" aria-pressed="${fn === 'strings'}" @click="choose('${fn}', true)">${icon(fn)}<span>${esc(t(`try.types.${fn}`))}</span><span class="eg-type-n">${ctx.counts[fn]}</span></button>`;
  const staticCase = (c, k) => `<li class="eg-case" style="--i:${k}" v-pre><div class="eg-case-top"><span class="eg-case-label">${esc(nb(c.label))}</span></div><code class="eg-case-value">${esc(c.value)}</code><p class="eg-case-why">${esc(ctx.why(c))}</p></li>`;
  return `<div class="eg-try" v-component="edge-try">
    <div class="eg-try-controls">
      <p class="eg-step"><span class="eg-step-n" aria-hidden="true">1</span>${esc(t('try.step1'))}</p>
      <div class="eg-types" role="group" aria-label="${esc(t('try.typeGroup'))}">
        ${TRY_TYPES.map(chip).join('\n        ')}
      </div>
      <label class="eg-field">
        <span class="eg-field-label">${esc(t('try.paste'))}</span>
        <input type="text" class="eg-input" v-model="sample" placeholder="${esc(t('try.pastePlaceholder'))}" autocomplete="off" spellcheck="false" aria-describedby="try-detect">
      </label>
      <p id="try-detect" class="eg-detect" role="status" v-cloak v-text="detectNote"></p>
      <div class="eg-dates" v-cloak v-if="gen === 'dates'">
        <div class="eg-field eg-combo" @keydown="zoneKeys($event)">
          <label class="eg-field-label" for="try-zone" id="try-zone-l">${esc(t('try.zone'))}</label>
          <div class="eg-combo-box">
            <input id="try-zone" type="text" class="eg-input" role="combobox" aria-autocomplete="list" aria-controls="try-zone-list" :aria-expanded="zoneOpen ? 'true' : 'false'" :aria-activedescendant="zoneActive >= 0 ? 'try-zone-' + zoneActive : ''" v-model="zone" @focus="zoneOpen = true" @input="zoneOpen = true; zoneActive = -1" @blur="zoneBlur()" placeholder="${esc(t('try.zonePlaceholder'))}" autocomplete="off" spellcheck="false">
            <button type="button" class="eg-combo-btn" tabindex="-1" aria-label="${esc(t('try.zoneList'))}" @mousedown.prevent="zoneOpen = !zoneOpen">${icon('ui-down', 'eg-ic eg-ic-xs')}</button>
          </div>
          <ul id="try-zone-list" class="eg-listbox" role="listbox" aria-labelledby="try-zone-l" v-show="zoneOpen && zoneList().length">
            <li v-for="(z, k) in zoneList()" :key="z" :id="'try-zone-' + k" role="option" :aria-selected="k === zoneActive ? 'true' : 'false'" :class="{ 'is-active': k === zoneActive }" @mousedown.prevent="pickZone(z)" v-text="z"></li>
          </ul>
        </div>
        <div class="eg-field">
          <span class="eg-field-label" id="try-year-l">${esc(t('try.year'))}</span>
          <div class="eg-spin">
            <button type="button" class="eg-spin-btn" tabindex="-1" aria-label="${esc(t('try.yearDown'))}" @click="stepYear(-1)">${icon('ui-minus', 'eg-ic eg-ic-xs')}</button>
            <input type="text" inputmode="numeric" class="eg-input" role="spinbutton" aria-labelledby="try-year-l" aria-valuemin="100" aria-valuemax="9999" :aria-valuenow="year || 2026" :aria-valuetext="year || '${esc(t('try.yearPlaceholder'))}'" v-model="year" @keydown="yearKeys($event)" placeholder="${esc(t('try.yearPlaceholder'))}" maxlength="4" autocomplete="off">
            <button type="button" class="eg-spin-btn" tabindex="-1" aria-label="${esc(t('try.yearUp'))}" @click="stepYear(1)">${icon('ui-plus', 'eg-ic eg-ic-xs')}</button>
          </div>
        </div>
      </div>
      <div class="eg-run">
        <p class="eg-step"><span class="eg-step-n" aria-hidden="true">3</span>${esc(t('try.step3'))} <span class="eg-opt">${esc(t('try.optional'))}</span></p>
        <div class="eg-editor">
          <pre class="eg-editor-hl shiki" aria-hidden="true"><code v-html="hl(src)"></code></pre>
          <textarea class="eg-editor-input" v-model="src" @input="edited = true" rows="3" spellcheck="false" autocapitalize="off" aria-label="${esc(t('try.srcLabel'))}"></textarea>
        </div>
        <div class="eg-run-row">
          <button type="button" class="eg-btn eg-btn-primary" @click="run()" :disabled="running">${icon('ui-play')}<span v-text="running ? T.try.running : T.try.run">${esc(t('try.run'))}</span></button>
          <button type="button" class="eg-btn eg-btn-ghost" v-cloak v-if="edited" @click="resetSrc()">${esc(t('try.reset'))}</button>
        </div>
        <p class="eg-summary" role="status" v-cloak v-text="summary()"></p>
        <p class="eg-note">${esc(t('try.note'))}</p>
      </div>
    </div>
    <div class="eg-try-results">
      <div class="eg-results-head">
        <p class="eg-step"><span class="eg-step-n" aria-hidden="true">2</span><span>${esc(t('try.step2'))}</span><span class="eg-count" v-text="countText()">${esc(t('common.cases', { n: ctx.counts.strings }))}</span></p>
        <div class="eg-tags" v-cloak v-if="tagList().length" role="group" aria-label="${esc(t('try.tagGroup'))}">
          <button type="button" class="eg-tag" v-for="tg in tagList()" :key="tg" :class="{ 'is-on': tags.includes(tg) }" :aria-pressed="tags.includes(tg) ? 'true' : 'false'" @click="toggleTag(tg)" v-text="tg"></button>
        </div>
      </div>
      <ol class="eg-cases" v-if="!cases.length">
        ${first.map(staticCase).join('\n        ')}
      </ol>
      <ol class="eg-cases" v-cloak v-else :class="{ 'is-busy': loading }">
        <li class="eg-case" v-for="(c, k) in shown()" :key="nonce + ':' + c.label" :style="'--i:' + k" :class="'is-' + status(c.label)">
          <div class="eg-case-top"><span class="eg-case-label" v-text="nb(c.label)"></span><span class="eg-badge" v-if="res(c.label)" v-text="badge(c.label)"></span></div>
          <code class="eg-case-value" v-text="c.value"></code>
          <p class="eg-case-why" v-text="whyOf(c)"></p>
          <p class="eg-case-out" v-if="res(c.label)"><span class="eg-case-out-k">${esc(t('try.yourFunction'))}</span><code v-text="res(c.label).out"></code><span class="eg-case-note" v-if="res(c.label).note" v-text="noteOf(res(c.label))"></span></p>
        </li>
      </ol>
      <p class="eg-empty" v-cloak v-if="failed" v-text="failed"></p>
      <div class="eg-more" v-cloak v-if="cases.length > ${TRY_SHOWN}">
        <button type="button" class="eg-btn eg-btn-outline" @click="all = !all" v-text="all ? T.try.showFewer : fmt(T.try.showAll, { n: cases.length })"></button>
      </div>
      <div class="eg-net" :class="{ 'has-catch': fallen() > 0 }">
        ${netStrip()}
        <p class="eg-net-text">${icon('ui-net', 'eg-ic eg-ic-sm')}<span v-text="netText()">${esc(t('try.netEmpty'))}</span></p>
      </div>
      <div class="ed ed-live eg-try-code">
        <div class="ed-bar"><span class="ed-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ed-tab"><span class="ed-file" data-lang="js" aria-hidden="true">JS</span><span class="ed-title">edge-cases.test.js</span></span><button type="button" class="eg-copy ed-copy" v-copy-from="#try-snippet" v-copy-label="${esc(t('common.copied'))}" aria-label="${esc(t('try.copyTest'))}">${icon('ui-copy')}${icon('ui-check')}<span>${esc(t('common.copy'))}</span></button></div>
        <pre id="try-snippet" class="shiki numbered" tabindex="0"><code v-html="hl(snippet())"></code></pre>
      </div>
    </div>
  </div>`;
}

function caseRow(c, i) {
  const shown = c.tags.slice(0, 1).map((tg) => `<span class="eg-chip" v-pre>${esc(tg)}</span>`).join('');
  const more = c.tags.length > 1 ? `<span class="eg-chip eg-chip-outline" title="${esc(c.tags.slice(1).join(', '))}">+${c.tags.length - 1}</span>` : '';
  return `<tr id="${c.id}" v-show="isShown(${i})" :class="{ 'is-picked': pick === ${i} }" @click="open(${i}, true)">
  <td class="col-no">${pad(i + 1)}</td>
  <td><button type="button" class="row-btn" :aria-pressed="pick === ${i} ? 'true' : 'false'" aria-controls="inspector"><span class="row-label" v-pre>${esc(nb(c.label))}</span></button><span class="row-gen">${icon(c.generator, 'eg-ic eg-ic-xs')}${c.generator}()</span></td>
  <td class="col-value"><code v-pre>${esc(c.value)}</code></td>
  <td class="col-tags">${shown}${more}</td>
</tr>`;
}

function lab(t, ctx) {
  const { total } = ctx;
  const gen = (fn, title, n) => `<button type="button" class="rail-item" :class="{ 'is-on': gen === '${fn}' }" :aria-pressed="gen === '${fn}' ? 'true' : 'false'" @click="setGen('${fn}')">${icon(fn || 'all')}<span class="rail-name">${title}</span><span class="rail-count" v-text="countFor('${fn}', ${n})">${n}</span></button>`;
  const rail = `<nav class="rail" aria-label="${esc(t('lab.rail'))}">
    <p class="rail-title">${esc(t('lab.acts'))}</p>
    <div class="rail-gens">
      ${gen('', esc(t('lab.all')), total)}
      ${ctx.GENERATORS.map((g) => gen(g.fn, `${g.fn}()`, ctx.counts[g.fn])).join('\n      ')}
    </div>
    <div class="rail-tags" v-cloak>
      <p class="rail-title"><span>${esc(t('lab.tags'))}</span><button type="button" class="rail-more" v-show="moreTags()" @click="allTags = !allTags" v-text="allTags ? T.lab.fewer : T.lab.allTags"></button></p>
      <div class="rail-tag-list" role="group" aria-label="${esc(t('lab.tagGroup'))}">
        <button type="button" class="rail-tag" v-for="tg in tagList()" :key="tg.name" :class="{ 'is-on': tags.includes(tg.name) }" :aria-pressed="tags.includes(tg.name) ? 'true' : 'false'" @click="toggleTag(tg.name)"><span v-text="tg.name"></span><span class="rail-tag-n" v-text="tg.count"></span></button>
      </div>
    </div>
  </nav>`;
  const snipTab = (i, label) => `<button type="button" role="tab" id="snip-tab-${i}" class="eg-tab" aria-controls="snip-panel-${i}" :aria-selected="snip === ${i} ? 'true' : 'false'" :tabindex="snip === ${i} ? 0 : -1" @click="snip = ${i}" @keydown="snipKeys($event)">${esc(label)}</button>`;
  const snipPanel = (i, id, title, copyLabel, fn) => `<div role="tabpanel" id="snip-panel-${i}" aria-labelledby="snip-tab-${i}" class="eg-tabpanel" v-show="snip === ${i}">
              <div class="ed ed-live">
                <div class="ed-bar"><span class="ed-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ed-tab"><span class="ed-file" data-lang="js" aria-hidden="true">JS</span><span class="ed-title">${title}</span></span><button type="button" class="eg-copy ed-copy" v-copy-from="#${id}" v-copy-label="${esc(t('common.copied'))}" aria-label="${esc(copyLabel)}">${icon('ui-copy')}${icon('ui-check')}<span>${esc(t('common.copy'))}</span></button></div>
                <pre id="${id}" class="shiki numbered" tabindex="0"><code v-html="hl(${fn}())"></code></pre>
              </div>
            </div>`;
  const inspector = `<aside id="inspector" class="splitter-pane inspector" data-min="26" aria-label="${esc(t('lab.inspector'))}" :class="{ 'is-open': sheet }" @keydown.esc="closeSheet()">
      <div class="eg-ticket" v-cloak v-if="current()">
        <div class="eg-ticket-head">
          <div class="eg-ticket-stamp" aria-hidden="true"><span>${esc(t('lab.ticket'))}</span><svg class="eg-ic" focusable="false"><use :href="'#i-' + current().generator"></use></svg></div>
          <div class="eg-ticket-title">
            <p class="eg-ticket-kicker"><span v-text="fmt(T.lab.caseNo, { no: no() })"></span><span class="eg-chip eg-chip-carmine" v-text="current().generator + '()'"></span><span class="eg-chip eg-chip-outline" v-text="current().type"></span></p>
            <h3 id="insp-label" tabindex="-1" v-text="nb(current().label)"></h3>
          </div>
          <button type="button" class="eg-iconbtn insp-close" @click="closeSheet()" aria-label="${esc(t('lab.closeInspector'))}">${icon('ui-close')}</button>
        </div>
        <section class="eg-ticket-block" aria-labelledby="insp-value-h">
          <div class="eg-ticket-row"><h4 id="insp-value-h">${esc(t('lab.value'))}</h4><span class="eg-meta" v-text="stats()"></span><button type="button" class="eg-copy eg-copy-sm" v-copy-from="#insp-value" v-copy-label="${esc(t('common.copied'))}" aria-label="${esc(t('lab.copyValue'))}">${icon('ui-copy')}${icon('ui-check')}<span>${esc(t('common.copy'))}</span></button></div>
          <pre class="eg-value" tabindex="0"><code id="insp-value" v-text="current().value"></code></pre>
          <ol class="eg-cps" v-if="points().length" aria-label="${esc(t('lab.points'))}">
            <li v-for="(p, k) in points()" :key="k" :class="{ 'is-esc': p.esc }"><span class="eg-cp-ch" v-text="p.ch"></span><span class="eg-cp-u" v-text="p.u"></span></li>
          </ol>
          <p class="eg-cp-more" v-if="pointsMore()" v-text="pointsMore()"></p>
        </section>
        <section class="eg-ticket-block" aria-labelledby="insp-why-h">
          <h4 id="insp-why-h">${esc(t('lab.why'))}</h4>
          <p class="eg-why" v-text="current().why"></p>
          <p class="eg-zone" v-if="current().zone">${icon('timeZones')}<span>${esc(t('lab.zone'))}</span> <code v-text="current().zone"></code></p>
          <p class="eg-ref" v-if="current().ref"><a :href="current().ref">${icon('ui-bug')}${esc(t('lab.ref'))}</a></p>
        </section>
        <section class="eg-ticket-block" aria-labelledby="insp-tags-h">
          <h4 id="insp-tags-h">${esc(t('lab.tags'))}</h4>
          <div class="eg-ticket-tags"><button type="button" class="eg-tag" v-for="tg in current().tags" :key="tg" :class="{ 'is-on': tags.includes(tg) }" :aria-pressed="tags.includes(tg) ? 'true' : 'false'" @click="toggleTag(tg)" v-text="tg"></button></div>
        </section>
        <section class="eg-ticket-block eg-ticket-code" aria-label="${esc(t('lab.snippet'))}">
          <div class="eg-tabs">
            <div class="eg-tablist" role="tablist" aria-label="${esc(t('lab.snippet'))}">${snipTab(0, t('lab.tabCase'))}${snipTab(1, t('lab.tabFilter'))}</div>
            ${snipPanel(0, 'snip-case', 'case.test.js', t('lab.copyCase'), 'caseSnippet')}
            ${snipPanel(1, 'snip-filter', 'edge-cases.test.js', t('lab.copyFilter'), 'filterSnippet')}
          </div>
        </section>
      </div>
      <div class="eg-pick" v-else>
        ${burst('all')}
        <h3>${esc(t('lab.pickTitle'))}</h3>
        <p>${esc(t('lab.pickText'))}</p>
      </div>
    </aside>`;
  return `<section id="catalog" class="eg-section eg-lab-section" aria-labelledby="lab-h">
  <div class="eg-wrap">
    ${sectionHead({ act: t('lab.act'), eyebrow: t('lab.eyebrow'), h2: t('lab.h2'), id: 'lab-h', p: esc(t('lab.intro', { total })), ic: 'ui-steps' })}
  </div>
  <div class="eg-lab-frame" v-component="edge-lab">
  <div class="lab" v-resource="cat:./catalog.json">
    ${rail}
    <div class="lab-main splitter" data-m-splitter data-m-splitter-sizes="60,40" data-m-splitter-persist="edgegoat-lab" data-m-splitter-label="Resize">
      <div class="splitter-pane grid-pane" data-min="38">
        <div class="lab-toolbar">
          <label class="eg-search">
            ${icon('ui-search', 'eg-ic eg-ic-sm')}
            <input id="q" type="text" class="eg-input" v-model="q" placeholder="${esc(t('lab.searchPlaceholder', { total }))}" aria-label="${esc(t('lab.searchLabel'))}" autocomplete="off" spellcheck="false">
            <kbd>/</kbd>
          </label>
          <div class="active-filters" v-cloak>
            <button type="button" class="eg-chip eg-chip-carmine eg-chip-x" v-if="gen" @click="gen = ''" :aria-label="fmt(T.lab.removeGen, { gen: gen })"><span v-text="gen + '()'"></span>${icon('ui-close', 'eg-ic eg-ic-xs')}</button>
            <button type="button" class="eg-chip eg-chip-x" v-for="tg in tags" :key="tg" @click="toggleTag(tg)" :aria-label="fmt(T.lab.removeTag, { tag: tg })"><span v-text="tg"></span>${icon('ui-close', 'eg-ic eg-ic-xs')}</button>
            <button type="button" class="eg-btn eg-btn-ghost eg-btn-xs" v-show="tags.length || q || gen" @click="reset()">${esc(t('lab.clear'))}</button>
          </div>
          <p class="lab-status" role="status" v-text="status(${total})">${esc(t('lab.statusAll', { n: total }))}</p>
        </div>
        <div class="lab-scroll" tabindex="-1" @keydown="keys($event)">
          <table class="lab-table">
            <caption class="eg-sr">${esc(t('lab.caption', { total }))}</caption>
            <thead><tr><th scope="col" class="col-no">${esc(t('lab.colNo'))}</th><th scope="col">${esc(t('lab.colCase'))}</th><th scope="col">${esc(t('lab.colValue'))}</th><th scope="col" class="col-tags">${esc(t('lab.colTags'))}</th></tr></thead>
            <tbody id="cases">
${ctx.cases.map((c, i) => caseRow(c, i)).join('\n')}
            </tbody>
          </table>
          <div class="eg-lab-empty" v-cloak v-if="loaded() && !visible.length">
            ${burst('ui-search')}
            <h3>${esc(t('lab.emptyTitle'))}</h3>
            <p>${esc(t('lab.emptyText'))}</p>
            <button type="button" class="eg-btn eg-btn-outline" @click="reset()">${esc(t('lab.emptyClear'))}</button>
          </div>
        </div>
        <div class="lab-foot"><span>${esc(t('lab.footInfo', { version: ctx.version }))}</span><span class="keys-hint"><kbd>Up</kbd> <kbd>Down</kbd> ${esc(t('lab.keyMove'))} <kbd>/</kbd> ${esc(t('lab.keySearch'))}</span></div>
      </div>
      ${inspector}
    </div>
    <div class="sheet-backdrop" v-cloak :class="{ 'is-open': sheet }" @click="closeSheet()" aria-hidden="true"></div>
  </div>
  </div>
</section>`;
}

function homePage(lang, t, guides, ctx) {
  const { total } = ctx;
  const faq = t('faq.items').map(([q, a]) => [q, a.replace('{total}', total)]);
  const relatedCount = (slug) => {
    const r = RELATED[slug];
    return ctx.cases.filter((c) => c.generator === r.gen && (!r.tags.length || c.tags.some((x) => r.tags.includes(x)))).length;
  };
  const body = `
<section id="try" class="eg-hero" aria-labelledby="hero-h">
  <div class="eg-wrap eg-hero-grid">
    <div class="eg-hero-copy">
      <p class="eg-banner"><span>${esc(t('home.ribbon'))}</span></p>
      <h1 id="hero-h">${esc(t('home.h1a'))} <span class="eg-hl">${esc(t('home.h1b'))}</span></h1>
      <p class="eg-lede">${esc(t('home.lede', { total }))}</p>
      <ul class="eg-stats">
        <li><b>${total}</b><span>${esc(t('home.statCases'))}</span></li>
        <li><b>${ctx.GENERATORS.length}</b><span>${esc(t('home.statGens'))}</span></li>
        <li><b>0</b><span>${esc(t('home.statDeps'))}</span></li>
      </ul>
      <div class="eg-hero-actions">
        ${installTicket(t)}
        <a class="eg-btn eg-btn-outline" href="#catalog">${esc(t('home.browse', { total }))} ${icon('ui-arrow')}</a>
      </div>
    </div>
    <figure class="eg-hero-art">
      ${bigTop(esc(t('home.sceneTitle')))}
      <figcaption class="eg-sr">${esc(t('home.sceneHint'))}</figcaption>
    </figure>
  </div>
  <div class="eg-wrap eg-try-wrap">
    <div class="eg-ring">
      <header class="eg-ring-head"><p class="eg-act"><span>${esc(t('try.act'))}</span></p><h2>${esc(t('try.title'))}</h2></header>
      ${tryIt(t, ctx)}
    </div>
  </div>
</section>

${lab(t, ctx)}

<section id="quick-start" class="eg-section eg-alt eg-reveal" aria-labelledby="qs-h">
  <div class="eg-wrap eg-qs">
    <div class="eg-qs-copy">
      ${sectionHead({ act: t('start.act'), eyebrow: t('start.eyebrow'), h2: t('start.h2'), id: 'qs-h', p: t('start.p'), ic: 'ui-terminal' })}
      <ol id="how-it-works" class="eg-steps">
        ${t('start.steps').map(([h, p], i) => `<li><span class="eg-steps-n" aria-hidden="true">${['I', 'II', 'III'][i]}</span><div><h3>${esc(h)}</h3><p>${p}</p></div></li>`).join('\n        ')}
      </ol>
      ${tabs('pm', t('start.pm'), INSTALL.map(([pm, cmd]) => [pm, code(cmd, 'sh', 'Terminal')]))}
    </div>
    <div class="eg-qs-code">
      ${code(SHOWCASE, 'ts', 'dates.test.ts')}
    </div>
  </div>
</section>

<section id="bugs" class="eg-section eg-reveal" aria-labelledby="bugs-h">
  <div class="eg-wrap">
    ${sectionHead({ act: t('bugs.act'), eyebrow: t('bugs.eyebrow'), h2: t('bugs.h2'), id: 'bugs-h', p: esc(t('bugs.p')), ic: 'ui-bug' })}
    <ul class="eg-bills">
      ${BUGS.map(([name, url, gen], i) => `<li class="eg-bill eg-bill-${i}"><div class="eg-bill-head">${burst(gen)}<span class="eg-bill-stamp">${esc(t('bugs.caught'))}</span></div><a href="${url}" class="eg-bill-link">${esc(name)}</a><p>${esc(t('bugs.items')[i])}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section id="guides" class="eg-section eg-alt eg-reveal" aria-labelledby="guides-h">
  <div class="eg-wrap">
    ${sectionHead({ act: t('guides.act'), eyebrow: t('guides.eyebrow'), h2: t('guides.h2'), id: 'guides-h', p: esc(t('guides.p')), ic: 'ui-book' })}
    <ul class="eg-posters">
      ${guides.map((g) => `<li><a href="${g.slug}" class="eg-poster">${burst(groupOf(g.slug).icon)}<span class="eg-poster-cat">${esc(t(`guides.groups.${groupOf(g.slug).id}`))}</span><strong>${esc(g.h1)}</strong><span class="eg-poster-desc">${esc(g.description)}</span><span class="eg-poster-n">${esc(t('common.cases', { n: relatedCount(g.slug) }))} ${icon('ui-arrow', 'eg-ic eg-ic-sm')}</span></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section id="faq" class="eg-section eg-reveal" aria-labelledby="faq-h">
  <div class="eg-wrap eg-narrow">
    ${sectionHead({ eyebrow: t('faq.eyebrow'), h2: t('faq.h2'), id: 'faq-h', ic: 'ui-hat' })}
    ${faqAccordion(faq, 'faq')}
  </div>
</section>

<section class="eg-cta eg-reveal" aria-labelledby="cta-h">
  <div class="eg-wrap eg-cta-grid">
    ${pedestal(esc(t('home.sceneTitle')))}
    <div>
      <h2 id="cta-h">${esc(t('cta.h2'))}</h2>
      <p>${esc(t('cta.p', { total }))}</p>
      ${installTicket(t).replace('eg-install-cmd', 'eg-install-cmd-2').replace('#eg-install-cmd', '#eg-install-cmd-2')}
      <p class="eg-cta-links"><a class="eg-btn eg-btn-primary" href="#try">${esc(t('cta.primary'))}</a> <a class="eg-btn eg-btn-outline" href="${guides[0].slug}">${esc(t('cta.secondary'))}</a></p>
    </div>
  </div>
</section>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        name: 'edgegoat',
        description: t('home.description', { total }),
        url: urlOf(lang),
        inLanguage: t('lang.html'),
        codeRepository: REPO,
        programmingLanguage: ['TypeScript', 'JavaScript'],
        runtimePlatform: 'Node.js 18+, modern browsers',
        license: 'https://opensource.org/licenses/MIT',
        version: ctx.version,
        author: { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR, sameAs: [AUTHOR, LINKEDIN] },
        image: `${SITE}og.png`,
      },
      {
        '@type': 'Dataset',
        name: 'edgegoat edge case catalog',
        description: t('home.description', { total }),
        url: `${urlOf(lang)}#catalog`,
        license: 'https://opensource.org/licenses/MIT',
        creator: { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR },
        distribution: { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE}catalog.json` },
      },
      { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) },
    ],
  };
  return { body, jsonld };
}

function guidePage(lang, t, guides, g, ctx) {
  const group = groupOf(g.slug);
  const rel = RELATED[g.slug];
  const specimens = ctx.cases.filter((c) => c.generator === rel.gen && (!rel.tags.length || c.tags.some((x) => rel.tags.includes(x))));
  const words = strip(g.lede + g.sections.map(([, html]) => html).join(' '));
  const minutes = Math.max(2, Math.round((lang === 'ja' ? words.length / 500 : words.split(/\s+/).length / 200)));
  const sections = g.sections.map(([h, html], i) => [h, `${slugify(h) || 's'}-${i + 1}`, html.replace(/<table>/g, '<div class="eg-table-wrap"><table>').replace(/<\/table>/g, '</table></div>')]);
  const toc = [...sections.map(([h, id]) => [h, id]), [t('guide.faq'), 'faq']];
  const groupName = t(`guides.groups.${group.id}`);
  const panel = specimens.slice(0, 8).map((c) => `<li><a href="./?case=${c.id}#catalog" class="eg-spec"><span class="eg-spec-label" v-pre>${esc(c.label)}</span><code v-pre>${esc(c.value.length > 46 ? `${c.value.slice(0, 43)}...` : c.value)}</code></a></li>`).join('\n          ');
  const others = guides.filter((o) => o.slug !== g.slug).map((o) => `<li><a href="${o.slug}" class="eg-poster eg-poster-sm">${burst(groupOf(o.slug).icon)}<span class="eg-poster-cat">${esc(t(`guides.groups.${groupOf(o.slug).id}`))}</span><strong>${esc(o.h1)}</strong></a></li>`).join('\n      ');
  const tabsNav = `<div class="eg-gtabs"><div class="eg-wrap">
    <nav class="eg-gtabs-cat" aria-label="${esc(t('guide.categories'))}"><a href="./#catalog">${icon('all')}${esc(t('guide.catalog'))}</a>${GROUPS.map((gr) => `<a href="${gr.slugs[0]}"${gr === group ? ' aria-current="page"' : ''}>${icon(gr.icon)}${esc(t(`guides.groups.${gr.id}`))}<span class="eg-gtabs-n">${gr.slugs.length}</span></a>`).join('')}</nav>
    <nav class="eg-gtabs-sub" aria-label="${esc(t('guide.subnav', { group: groupName }))}">${group.slugs.map((s) => `<a href="${s}"${s === g.slug ? ' aria-current="page"' : ''}>${esc(guides.find((x) => x.slug === s).nav)}</a>`).join('')}</nav>
  </div></div>`;
  const body = `
${tabsNav}
<div class="eg-wrap eg-guide">
  <header class="eg-guide-head">
    <nav aria-label="${esc(t('guide.breadcrumb'))}"><ol class="eg-crumbs"><li><a href="./">edgegoat</a></li><li><a href="${group.slugs[0]}">${esc(groupName)}</a></li><li><span aria-current="page">${esc(g.nav)}</span></li></ol></nav>
    <h1>${esc(g.h1)}</h1>
    <p class="eg-lede" v-pre>${g.lede}</p>
    <ul class="eg-gstats">
      <li><span>${esc(t('guide.statCases'))}</span><b>${specimens.length}</b><small>${rel.gen}()</small></li>
      <li><span>${esc(t('guide.statRead'))}</span><b>${esc(t('guide.minutes', { n: minutes }))}</b><small>${esc(t('guide.sections', { n: sections.length }))}</small></li>
      <li><span>${esc(t('guide.updated'))}</span><b>${UPDATED}</b><small>edgegoat ${ctx.version}</small></li>
    </ul>
  </header>
  <div class="eg-guide-grid">
    <article class="eg-article">
      ${sections.map(([h, id, html]) => `<section id="${id}" class="eg-card" aria-labelledby="${id}-h"><h2 id="${id}-h">${esc(h)}</h2>\n${html}\n</section>`).join('\n      ')}
      <section id="faq" class="eg-card" aria-labelledby="faq-h"><h2 id="faq-h">${esc(t('guide.faq'))}</h2>
        ${faqAccordion(g.faq, 'faq')}
      </section>
    </article>
    <aside class="eg-guide-side" aria-label="${esc(t('guide.side'))}">
      <div class="eg-side-card">
        <div class="eg-side-head">${burst(rel.gen)}<div><p class="eg-side-kicker">${esc(t('guide.fromProgram'))}</p><p class="eg-side-title">${esc(t('guide.forGuide', { n: specimens.length }))}</p></div></div>
        <ul class="eg-specs">
          ${panel}
        </ul>
        <a href="./?gen=${rel.gen}${rel.tags.length ? `&amp;tags=${rel.tags.join(',')}` : ''}#catalog" class="eg-btn eg-btn-primary eg-btn-block">${esc(t('guide.openLab'))} ${icon('ui-arrow')}</a>
      </div>
      <nav class="eg-side-card eg-toc" aria-labelledby="toc-h">
        <p id="toc-h" class="eg-toc-title">${esc(t('guide.onPage'))}</p>
        <ul>${toc.map(([h, id]) => `<li><a href="#${id}">${esc(h)}</a></li>`).join('')}</ul>
      </nav>
    </aside>
  </div>
  <section class="eg-more-guides" aria-labelledby="more-h">
    <h2 id="more-h">${esc(t('guide.more'))}</h2>
    <ul class="eg-posters eg-posters-sm">
      ${others}
    </ul>
  </section>
</div>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: g.h1,
        description: g.description,
        url: urlOf(lang, g.slug),
        image: `${SITE}og.png`,
        datePublished: PUBLISHED,
        dateModified: UPDATED,
        inLanguage: t('lang.html'),
        proficiencyLevel: 'Intermediate',
        author: { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR, sameAs: [AUTHOR, LINKEDIN] },
        about: g.about,
        timeRequired: `PT${minutes}M`,
        isPartOf: { '@type': 'WebSite', name: 'edgegoat', url: urlOf(lang) },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'edgegoat', item: urlOf(lang) },
          { '@type': 'ListItem', position: 2, name: groupName, item: urlOf(lang, group.slugs[0]) },
          { '@type': 'ListItem', position: 3, name: g.nav, item: urlOf(lang, g.slug) },
        ],
      },
      { '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) },
    ],
  };
  return { body, jsonld };
}

function lostPage(guides) {
  const en = strings('en');
  const others = LANGS.filter((l) => l !== 'en').map((l) => strings(l));
  return `<!doctype html>
<html lang="en">
<head>${CS_FORCE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${THEME_BOOT}
<title>${esc(en('lost.title'))}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/edgegoat/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/edgegoat/fonts/fonts.css?v=${assetVersion()}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="/edgegoat/style.css?v=${assetVersion()}">
</head>
<body class="antialiased eg-body eg-lost-page">
${sprite()}
<main id="main" class="eg-lost">
  <div class="eg-lost-card">
    ${emptyWire(esc(en('lost.art')))}
    <p class="eg-ribbon"><span>${esc(en('lost.kicker'))}</span></p>
    <h1>${esc(en('lost.h1'))}</h1>
    <p>${esc(en('lost.p'))}</p>
    <p class="eg-lost-actions"><a class="eg-btn eg-btn-primary" href="/edgegoat/">${esc(en('lost.home'))}</a> <a class="eg-btn eg-btn-outline" href="/edgegoat/${guides[0].slug}">${esc(en('lost.guides'))}</a></p>
    <ul class="eg-lost-langs">${others.map((s) => `<li lang="${s('lang.html')}"><a href="/edgegoat/${s('lang.code')}/">${esc(s('lost.home'))}</a> <span>${esc(s('lost.h1'))}</span></li>`).join('')}</ul>
    <p class="eg-lost-made">${seal(28)} ${esc(en('footer.made'))} <a href="${AUTHOR}" rel="me noopener">Alexandre Kohler</a>. ${en('footer.built', { monsoon: `<a href="${LIBS.monsoon[1]}">Monsoon</a>`, voodoo: `<a href="${LIBS.voodoo[1]}">Voodoo.js</a>`, glyphfox: `<a href="${LIBS.glyphfox[1]}">glyphfox</a>` })}</p>
  </div>
</main>
</body>
</html>
`;
}

// ------------------------------------------------------------ build
/**
 * ctx: { cases, counts, total, version, GENERATORS, PALETTE_TAGS }.
 * Returns the list of files written (relative to the repo root).
 */
// ------------------------------------------------------------ asset version
// Pages ask for site.js, style.css and the rest with ?v=<hash of their
// sources>, so a browser never mixes a cached old script with a new page.
// site.js and seasons.js pass the same ?v= on to the files they load, and
// scripts/build-docs.mjs stamps it on the worker's import.
const ASSET_SOURCES = ['docs/site.js', 'docs/style.css', 'docs/seasons.js', 'docs/season-fx.js', 'docs/fonts/fonts.css', 'docs/assets/try-worker.js', 'docs/assets/edgegoat.js'];
export function assetVersion() {
  const h = createHash('sha256');
  for (const rel of ASSET_SOURCES) {
    const file = join(root, rel);
    if (existsSync(file)) h.update(readFileSync(file, 'utf8').replace(/\?v=[0-9a-f]{10}/g, ''));
  }
  return h.digest('hex').slice(0, 10);
}

export async function buildSite(ctx) {
  const written = [];
  const write = (file, text) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
    written.push(file);
  };
  const sitemap = [];
  for (const lang of LANGS) {
    const t = strings(lang);
    const guides = await guidesFor(lang);
    const whyMap = lang === 'en' ? null : read(`i18n/why/${lang}.json`);
    const why = (c) => {
      if (!whyMap) return c.why;
      const v = whyMap[c.why];
      if (v === undefined) throw new Error(`site/i18n/why/${lang}.json: no translation for "${c.why}"`);
      return v;
    };
    const base = '';
    const rootBase = lang === 'en' ? '' : '../';
    const lctx = { ...ctx, why, rootBase };
    const dir = dirOf(lang);
    // The catalog in this language: same cases, translated reasons.
    if (lang !== 'en') {
      write(`docs/${dir}catalog.json`, JSON.stringify({ name: 'edgegoat', version: ctx.version, lang, total: ctx.total, cases: ctx.cases.map((c) => ({ ...c, why: why(c) })) }) + '\n');
    }
    const pageBase = { lang, t, base, guides, ctx: lctx };
    const home = homePage(lang, t, guides, lctx);
    write(
      `docs/${dir}index.html`,
      layout({ ...pageBase, slug: 'index.html', title: t('home.title'), description: t('home.description', { total: ctx.total }), body: home.body, jsonld: home.jsonld, type: 'website', current: 'try', base: '' }).replaceAll('href="./"', 'href="./"'),
    );
    sitemap.push('index.html');
    for (const g of guides) {
      const page = guidePage(lang, t, guides, g, lctx);
      write(`docs/${dir}${g.slug}`, layout({ ...pageBase, slug: g.slug, title: g.title, description: g.description, body: page.body, jsonld: page.jsonld, type: 'article', current: 'guides' }));
    }
  }
  // Asset paths: pages in a language folder reach shared files one level up.
  for (const file of written.filter((f) => /^docs\/(pt|es|ja)\/.*\.html$/.test(f))) {
    const p = join(root, file);
    let html = readFileSync(p, 'utf8');
    html = html
      .replace(/(href|src)="(seasons\.js|site\.js|style\.css|favicon\.svg|fonts\/[^"?]+)([^"]*)"/g, '$1="../$2$3"');
    writeFileSync(p, html);
  }
  const enGuides = await guidesFor('en');
  write('docs/404.html', lostPage(enGuides));
  const slugs = ['index.html', ...enGuides.map((g) => g.slug)];
  const alt = (slug) => LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l === 'pt' ? 'pt-BR' : l}" href="${urlOf(l, slug)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}"/>`;
  write(
    'docs/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.flatMap((l) => slugs.map((s) => `  <url>\n    <loc>${urlOf(l, s)}</loc>\n    <lastmod>${UPDATED}</lastmod>\n${alt(s)}\n  </url>`)).join('\n')}
</urlset>
`,
  );
  write('docs/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
  return written;
}
