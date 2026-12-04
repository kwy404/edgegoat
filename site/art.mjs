// The site's art for the high wire show: the glyphfox icon sprite and the
// hand drawn SVG illustrations (the big top with Ledge on the wire, the
// safety net, the pedestal bow, the brand seal and the empty wire of the
// 404 page). Colors come from CSS custom properties (--c-*) in
// docs/style.css, so the same markup follows the light and the dark theme.
// Used by site/build.mjs.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const GLYPHFOX = JSON.parse(readFileSync(require.resolve('glyphfox/icons.json'), 'utf8'));

// Icon names on the page mapped to glyphfox icons.
const ICONS = {
  all: 'ticket',
  dates: 'calendar',
  timeZones: 'globe',
  strings: 'type',
  numbers: 'hash',
  numericStrings: 'quote',
  bigints: 'infinity',
  urls: 'link',
  emails: 'at-sign',
  paths: 'folder',
  json: 'braces',
  arrays: 'brackets',
  'ui-search': 'search',
  'ui-sun': 'sun',
  'ui-moon': 'moon',
  'ui-system': 'monitor',
  'ui-copy': 'copy',
  'ui-check': 'check',
  'ui-close': 'x',
  'ui-tag': 'tag',
  'ui-book': 'book-open',
  'ui-arrow': 'arrow-right',
  'ui-bug': 'bug',
  'ui-terminal': 'terminal',
  'ui-json': 'braces',
  'ui-steps': 'list-ordered',
  'ui-lang': 'globe',
  'ui-down': 'chevron-down',
  'ui-up': 'chevron-up',
  'ui-plus': 'plus',
  'ui-minus': 'minus',
  'ui-star': 'star',
  'ui-net': 'goal-net',
  'ui-hat': 'top-hat',
  'ui-play': 'play',
  'ui-alert': 'triangle-alert',
  'ui-time': 'clock',
  'ui-menu': 'menu',
  'ui-package': 'package',
  'brand-github': 'brand-github',
  'brand-linkedin': 'brand-linkedin',
};

/** One hidden sprite per page; icons are then <svg><use href="#i-name"/></svg>. */
export function sprite() {
  const symbols = Object.entries(ICONS).map(([id, name]) => {
    const data = GLYPHFOX[name];
    if (!data) throw new Error(`glyphfox has no icon "${name}"`);
    return `<symbol id="i-${id}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${data.body}</g></symbol>`;
  });
  return `<svg class="eg-sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>
${symbols.join('\n')}
</defs></svg>`;
}

/** An icon from the sprite. */
export function icon(name, cls = 'eg-ic') {
  if (!ICONS[name]) throw new Error(`unknown icon ${name}`);
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

// ------------------------------------------------------------ Ledge
// Ledge in profile, facing right, hooves on the wire at y = 0. A cream coat
// with a soft shadow, curled horns, a beard and a little carmine fez.
function goat(id) {
  return `<g class="eg-goat">
    <path class="eg-goat-tail" d="M-50 -70c-8-10-6-20 2-24 2 8 4 14 6 20z"/>
    <g class="eg-goat-legs">
      <path d="M-34 -42 -38 -4M-22 -40 -20 -4M22 -40 18 -4M33 -42 36 -4" class="eg-leg-far"/>
      <path d="M-30 -40 -28 -4M28 -40 27 -4" class="eg-leg"/>
      <path d="M-33 -6h9v6h-9zM-24 -6h9v6h-9zM22 -6h9v6h-9zM14 -6h9v6h-9z" class="eg-hoof"/>
    </g>
    <path class="eg-goat-body" d="M-52 -66c0-18 16-26 38-26h34c20 0 34 10 34 26 0 16-12 28-32 28h-46c-18 0-28-12-28-28z" fill="url(#${id}-fur)"/>
    <path class="eg-goat-belly" d="M-40 -46c14 8 52 8 70 0" fill="none"/>
    <path class="eg-goat-saddle" d="M-16 -92h40l-4 26h-32z"/>
    <path class="eg-goat-saddle-trim" d="M-14 -72h36" fill="none"/>
    <path class="eg-goat-neck" d="M38 -82c6-16 16-26 28-30l14 20c-8 6-14 16-18 30z" fill="url(#${id}-fur)"/>
    <path class="eg-goat-head" d="M62 -116c10-6 24-4 32 4l20 22c4 6 0 12-8 12h-18c-12 0-22-6-28-16-6-10-6-18 2-22z" fill="url(#${id}-fur)"/>
    <path class="eg-goat-beard" d="M90 -78c0 10-4 20-10 24 0-8 0-16 2-24z"/>
    <path class="eg-goat-ear" d="M66 -104c-12 0-20 4-24 10 10 2 18 0 26-4z"/>
    <path class="eg-goat-horn" d="M70 -118c-4-14-16-22-30-20 10 4 16 12 18 24z"/>
    <path class="eg-goat-horn eg-goat-horn-near" d="M78 -116c0-18-14-30-32-30 14 6 22 16 24 32z"/>
    <circle class="eg-goat-eye" cx="84" cy="-102" r="3.6"/>
    <circle class="eg-goat-glint" cx="85.4" cy="-103.4" r="1.2"/>
    <path class="eg-goat-nose" d="M108 -86c2 0 4 1 4 3" fill="none"/>
    <path class="eg-goat-smile" d="M100 -80c3 2 6 2 9 0" fill="none"/>
    <path class="eg-goat-fez" d="M70 -126l-4-18c8-4 18-4 26 0l-4 18c-6 2-12 2-18 0z"/>
    <path class="eg-goat-tassel" d="M88 -142c8 2 12 8 12 16" fill="none"/>
    <circle class="eg-goat-tassel-end" cx="100" cy="-124" r="2.6"/>
  </g>`;
}

// The balancing pole, resting on the saddle, weighted with -0 and NaN.
function pole() {
  return `<g class="eg-pole">
    <path d="M-170 -86C-60 -96 60 -96 170 -86" class="eg-pole-bar" fill="none"/>
    <g transform="translate(-172 -84)"><circle r="21" class="eg-weight"/><circle r="15" class="eg-weight-in"/><text y="5" text-anchor="middle" class="eg-weight-text">-0</text></g>
    <g transform="translate(172 -84)"><circle r="21" class="eg-weight eg-weight-b"/><circle r="15" class="eg-weight-in"/><text y="5" text-anchor="middle" class="eg-weight-text">NaN</text></g>
  </g>`;
}

// Gradients and the paper grain shared by the scenes. Ids are prefixed per scene.
function defs(id) {
  return `<defs>
    <linearGradient id="${id}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c-fur-hi)"/><stop offset="1" stop-color="var(--c-fur-lo)"/></linearGradient>
    <linearGradient id="${id}-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c-spot)" stop-opacity=".75"/><stop offset="1" stop-color="var(--c-spot)" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}-pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="var(--c-spot)" stop-opacity=".7"/><stop offset="1" stop-color="var(--c-spot)" stop-opacity="0"/></radialGradient>
    <filter id="${id}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>`;
}

// A net hung between two points, sagging to `depth`, as a diamond mesh.
function net(x1, x2, y, depth, cls = 'eg-net') {
  const w = x2 - x1;
  const curve = (t) => y + depth * 4 * t * (1 - t);
  const rows = 5;
  const cols = 16;
  const lines = [];
  for (let i = 0; i <= cols; i++) {
    const t = i / cols;
    const x = x1 + w * t;
    const top = curve(t);
    lines.push(`M${x.toFixed(1)} ${(top - depth * 0.35).toFixed(1)}L${(x + w / cols / 2).toFixed(1)} ${(top + 4).toFixed(1)}`);
  }
  const rim = [];
  for (let r = 0; r < rows; r++) {
    const off = -depth * 0.35 + (r * depth * 0.38) / (rows - 1);
    let d = '';
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      d += `${i ? 'L' : 'M'}${(x1 + w * t).toFixed(1)} ${(curve(t) + off * (1 - Math.abs(t - 0.5))).toFixed(1)}`;
    }
    rim.push(d);
  }
  return `<g class="${cls}"><path class="eg-net-mesh" d="${rim.join('')}${lines.join('')}" fill="none"/><path class="eg-net-rope" d="M${x1} ${y - depth * 0.35}Q${x1 + w / 2} ${y + depth * 1.2} ${x2} ${y - depth * 0.35}" fill="none"/></g>`;
}

// A caught case: a little card with a value on it, tumbling in the net.
const caught = (x, y, r, text, cls = '') =>
  `<g transform="translate(${x} ${y}) rotate(${r})" class="eg-caught ${cls}"><rect x="-30" y="-14" width="60" height="28" rx="4"/><text y="5" text-anchor="middle">${text}</text></g>`;

// Marquee bulbs along a path of points.
function bulbs(points, cls = 'eg-bulb') {
  return points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.2" class="${cls}" style="--b:${i % 4}"/>`).join('');
}

const star = (x, y, s, cls = 'eg-star') => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 ? s * 0.42 : s;
    p.push(`${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`);
  }
  return `<path class="${cls}" d="M${p.join('L')}z"/>`;
};

/**
 * The hero: a cross section of the big top. Striped canvas, two king poles,
 * the wire with Ledge balancing on it, spotlights and the safety net that
 * already holds a few cases. The goat group turns with the CSS custom
 * property --tilt (set by docs/site.js).
 */
export function bigTop(title) {
  const id = 'bt';
  // Canvas stripes radiating from the peak.
  const peak = [320, -40];
  const stripes = [];
  for (let i = 0; i < 18; i++) {
    const a = -400 + i * 80;
    if (i % 2 === 0) stripes.push(`M${peak[0]} ${peak[1]}L${a} 560L${a + 80} 560z`);
  }
  const valance = `M0 0H640V34${'q-20 26-40 0'.repeat(16)}z`;
  const bulbRow = [];
  for (let x = 20; x < 640; x += 40) bulbRow.push([x, 54]);
  return `<svg class="eg-bigtop" viewBox="0 0 640 520" role="img" aria-labelledby="bt-t" tabindex="0" data-balance>
  <title id="bt-t">${title}</title>
  ${defs(id)}
  <clipPath id="bt-clip"><rect width="640" height="520" rx="28"/></clipPath>
  <g clip-path="url(#bt-clip)">
    <rect width="640" height="520" class="eg-tent-bg"/>
    <path d="${stripes.join('')}" class="eg-tent-stripe"/>
    <rect width="640" height="520" class="eg-tent-shade"/>
    <path d="${valance}" class="eg-valance"/>
    <path d="M0 6H640" class="eg-valance-trim" fill="none"/>
    <g class="eg-bulbs">${bulbs(bulbRow)}</g>
    <g class="eg-beams">
      <path d="M40 40L180 470H-60z" fill="url(#${id}-beam)"/>
      <path d="M600 40L700 470H460z" fill="url(#${id}-beam)"/>
      <ellipse cx="320" cy="250" rx="160" ry="80" fill="url(#${id}-pool)"/>
      <ellipse cx="320" cy="492" rx="230" ry="26" fill="url(#${id}-pool)"/>
    </g>
    ${star(120, 150, 10)}${star(530, 170, 8)}${star(470, 112, 5)}${star(176, 104, 6)}${star(250, 340, 5)}${star(420, 330, 7)}
    <g class="eg-kingpole"><rect x="62" y="196" width="14" height="330"/><path d="M40 254h58l-6 12H46z" class="eg-platform"/><rect x="564" y="196" width="14" height="330"/><path d="M542 254h58l-6 12h-46z" class="eg-platform"/></g>
    <path class="eg-guy" d="M69 196L0 90M571 196L640 90" fill="none"/>
    <path class="eg-wire" d="M76 254Q320 266 564 254" fill="none"/>
    <g class="eg-walker" transform="translate(320 262) scale(1.25)"><g class="eg-tilt">${pole()}${goat(id)}</g></g>
    ${net(40, 600, 428, 40)}
    ${caught(190, 446, -14, '-0')}${caught(298, 460, 6, 'U+D83D')}${caught(408, 454, 12, '2038')}${caught(500, 436, -8, '1e21')}
    <rect y="488" width="640" height="40" class="eg-ring-floor"/>
    <path d="M0 488h640" class="eg-ring-edge" fill="none"/>
    <rect width="640" height="520" filter="url(#${id}-grain)" class="eg-grain"/>
  </g>
</svg>`;
}

/** The safety net of the try it demo: a strip of net the failing cases land in. */
export function netStrip() {
  return `<svg class="eg-netstrip" viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">${net(6, 594, 34, 34)}</svg>`;
}

/** Ledge taking a bow on a striped pedestal, for the closing band. */
export function pedestal(title) {
  const id = 'pd';
  return `<svg class="eg-pedestal" viewBox="0 0 360 340" role="img" aria-labelledby="pd-t">
  <title id="pd-t">${title}</title>
  ${defs(id)}
  <ellipse cx="180" cy="150" rx="150" ry="140" fill="url(#${id}-pool)"/>
  ${star(48, 70, 14)}${star(318, 54, 10)}${star(300, 150, 6)}${star(70, 170, 7)}
  <g transform="translate(180 210)">
    <path d="M-70 0h140l-12 100H-58z" class="eg-drum"/>
    <path d="M-50 0l-6 100M-22 0l-2 100M8 0l2 100M38 0l6 100" class="eg-drum-stripe" fill="none"/>
    <ellipse cx="0" cy="0" rx="72" ry="14" class="eg-drum-top"/>
    <path d="M-60 100h120" class="eg-drum-base" fill="none"/>
    <g transform="translate(-18 4) rotate(-8)">${goat(id)}</g>
  </g>
</svg>`;
}

/** The 404 scene: the wire is empty, the pole lies in the net with a torn page. */
export function emptyWire(title) {
  const id = 'ew';
  return `<svg class="eg-emptywire" viewBox="0 0 640 300" role="img" aria-labelledby="ew-t">
  <title id="ew-t">${title}</title>
  ${defs(id)}
  <ellipse cx="320" cy="120" rx="220" ry="90" fill="url(#${id}-pool)"/>
  <g class="eg-kingpole"><rect x="62" y="40" width="12" height="260"/><rect x="566" y="40" width="12" height="260"/></g>
  <path class="eg-wire" d="M74 70Q320 74 566 70" fill="none"/>
  ${net(40, 600, 226, 40)}
  <g transform="translate(330 300) rotate(-6) scale(.8)">${pole()}</g>
  <g transform="translate(250 246) rotate(-12)" class="eg-caught eg-page"><rect x="-34" y="-22" width="68" height="44" rx="3"/><text y="6" text-anchor="middle">404</text></g>
  ${star(140, 40, 8)}${star(512, 30, 6)}
</svg>`;
}

/** Brand seal: Ledge's head on a carmine disc ringed with marquee bulbs. */
export function seal(size = 40, cls = 'eg-seal') {
  const id = `sl${size}`;
  const ring = [];
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    ring.push([50 + Math.cos(a) * 43, 50 + Math.sin(a) * 43]);
  }
  return `<svg class="${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" focusable="false">
  <defs><linearGradient id="${id}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c-fur-hi)"/><stop offset="1" stop-color="var(--c-fur-lo)"/></linearGradient></defs>
  <circle cx="50" cy="50" r="48" class="eg-seal-disc"/>
  <circle cx="50" cy="50" r="36" class="eg-seal-in"/>
  ${bulbs(ring, 'eg-seal-bulb')}
  <g transform="translate(-11 134) scale(.8)">
    <path class="eg-goat-neck" d="M38 -82c6-16 16-26 28-30l14 20c-8 6-14 16-18 30z" fill="url(#${id}-fur)"/>
    <path class="eg-goat-head" d="M62 -116c10-6 24-4 32 4l20 22c4 6 0 12-8 12h-18c-12 0-22-6-28-16-6-10-6-18 2-22z" fill="url(#${id}-fur)"/>
    <path class="eg-goat-beard" d="M90 -78c0 10-4 20-10 24 0-8 0-16 2-24z"/>
    <path class="eg-goat-ear" d="M66 -104c-12 0-20 4-24 10 10 2 18 0 26-4z"/>
    <path class="eg-goat-horn eg-goat-horn-near" d="M78 -116c0-18-14-30-32-30 14 6 22 16 24 32z"/>
    <circle class="eg-goat-eye" cx="84" cy="-102" r="3.6"/>
    <path class="eg-goat-fez" d="M70 -126l-4-18c8-4 18-4 26 0l-4 18c-6 2-12 2-18 0z"/>
  </g>
</svg>`;
}

/** A small star burst tile behind an icon (feature and guide posters). */
export function burst(name, cls = 'eg-burst') {
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const a = (Math.PI / 12) * i;
    const r = i % 2 ? 40 : 48;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`);
  }
  return `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false"><path d="M${pts.join('L')}z" class="eg-burst-shape"/><circle cx="50" cy="50" r="33" class="eg-burst-in"/></svg>${icon(name, 'eg-ic eg-burst-ic')}</span>`;
}
