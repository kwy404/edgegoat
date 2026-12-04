// Writes the social image templates (scripts/templates/og.html and
// social-preview.html) from the same big top art the site uses. Render them
// to PNG with: bash scripts/render-images.sh
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bigTop, seal } from '../site/art.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(await import('node:fs').then((fs) => fs.readFileSync(join(here, '../package.json'), 'utf8')));
const total = JSON.parse(await import('node:fs').then((fs) => fs.readFileSync(join(here, '../docs/catalog.json'), 'utf8'))).total;

function page(name, w, h) {
  return `<!doctype html>
<html lang="en" data-theme="light">
<head><meta charset="utf-8"><title>edgegoat ${name}</title>
<link rel="stylesheet" href="../../docs/fonts/fonts.css">
<link rel="stylesheet" href="../../docs/style.css">
<link rel="stylesheet" href="card.css">
<style>:root{--w:${w}px;--h:${h}px}</style></head>
<body class="eg-body eg-card-img">
  <div class="eg-card-copy">
    <p class="eg-card-brand">${seal(56)}<span class="eg-word">edge<b>goat</b></span><span class="eg-card-ver">v${pkg.version}</span></p>
    <p class="eg-banner"><span>The great high wire show</span></p>
    <h1>The inputs that break code, <span class="eg-hl">ready for your tests</span></h1>
    <p class="eg-card-sub">${total} edge cases for JavaScript, each with the reason it breaks code.</p>
    <p class="eg-card-url">kwy404.github.io/edgegoat</p>
  </div>
  <div class="eg-card-art">${bigTop('Ledge the goat on the high wire above the safety net')}</div>
</body>
</html>
`;
}
writeFileSync(join(here, 'templates/og.html'), page('og image', 1200, 630));
writeFileSync(join(here, 'templates/social-preview.html'), page('social preview', 1280, 640));
console.log('wrote scripts/templates/og.html and social-preview.html');
