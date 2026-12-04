// Guias en espanol. Cada guia cubre una clase de bug:
// el bug explicado, una implementacion ingenua que falla y la prueba de edgegoat que lo detecta.

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = (text, lang = 'js') => `<pre><code class="language-${lang}">${esc(text.trim())}</code></pre>`;
const fails = (text) => `<div class="callout callout-danger"><p class="callout-title">Falla con</p><p>${text}</p></div>`;
const tip = (text) => `<div class="callout callout-info"><p class="callout-title">Nota</p><p>${text}</p></div>`;

export const GUIDES = [
  {
    slug: 'test-timezones-javascript.html',
    nav: 'Zonas horarias',
    title: 'Probar zonas horarias en JavaScript | edgegoat',
    description:
      'Ejecuta código de fechas en zonas que discrepan de UTC y detecta el bug de Año Nuevo antes que tus usuarios.',
    h1: 'Probar zonas horarias',
    about: ['zona horaria JavaScript', 'probar zonas horarias', 'JavaScript Date', 'Intl.DateTimeFormat', 'pruebas unitarias de fechas'],
    lede: 'La mayoría de los bugs de fechas son invisibles en la zona horaria de quien escribió el código. La solución es ejecutar las mismas aserciones en zonas que discrepan de UTC, en los instantes donde más difieren: la medianoche local y Año Nuevo.',
    sections: [
      [
        'El bug: decidir "este año" en UTC',
        `<p>El elemento <code>&lt;relative-time&gt;</code> de GitHub oculta el año en las fechas del año en curso ("Mar 4") y lo muestra en las demás ("Mar 4, 2025"). La comprobación comparaba los años en UTC en lugar de hacerlo en la zona horaria de visualización, así que cerca de Año Nuevo el año se mostraba o se ocultaba mal. Se corrigió en <a href="https://github.com/github/relative-time-element/pull/384">github/relative-time-element#384</a>.</p>
<p>La ventana no es pequeña. En <code>2025-12-31T10:00:00Z</code> ya es 2026 en Pacific/Kiritimati (UTC+14:00), y en <code>2026-01-01T03:00:00Z</code> todavía es 2025 en Nueva York. Toda zona distinta de UTC tiene cada año horas en las que el año local y el año en UTC no coinciden.</p>`,
      ],
      [
        'Una implementación ingenua que falla',
        code(`
// Shows "Dec 31" for dates in the current year and "Dec 31, 2025" otherwise.
function formatShort(date, timeZone) {
  const sameYear = date.getUTCFullYear() === new Date().getUTCFullYear();
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}`),
      ],
      [
        'La prueba de edgegoat que lo detecta',
        `<p><code>dates({ tags: ['year-boundary'] })</code> devuelve, para cada zona, el instante en que el año local y el año en UTC discrepan. Congela el "ahora" en ese instante y formatea una fecha situada una hora más allá, al otro lado del Año Nuevo local:</p>
${code(`
import { expect, test } from 'vitest';
import { dates, withFrozenTime } from 'edgegoat';

const HOUR = 3_600_000;
const yearIn = (d, timeZone) => new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric' }).format(d);
const edges = dates({ tags: ['year-boundary'] }).filter((c) => c.zone);

test.each(edges)('$label', ({ value, zone }) => {
  const before = new Date(value.getTime() - HOUR);
  const after = new Date(value.getTime() + HOUR);
  const other = yearIn(before, zone) !== yearIn(value, zone) ? before : after;
  const out = withFrozenTime(value, () => formatShort(other, zone));
  expect(out).toContain(yearIn(other, zone));
});`)}
${fails('Pacific/Kiritimati, Asia/Kathmandu, Australia/Lord_Howe, America/New_York, America/Sao_Paulo y Pacific/Pago_Pago. La corrección compara <code>yearIn(date, zone)</code> con <code>yearIn(new Date(), zone)</code>.')}
<p>La misma prueba está en el repositorio como ejemplo ejecutable: <a href="https://github.com/kwy404/edgegoat/tree/main/examples/real-world">examples/real-world</a>.</p>`,
      ],
      [
        'Ejecuta toda la suite en otra zona horaria',
        `<p>La variable de entorno <code>TZ</code> fija la zona de un proceso de Node.js. Ejecuta tu suite actual con zonas de desfase poco habitual: la mayoría de las suites que solo se han ejecutado en UTC fallarán en algún punto.</p>
${code(`
TZ=Asia/Kathmandu npx vitest run
TZ=Pacific/Kiritimati npx jest

# Windows PowerShell
$env:TZ = 'Asia/Kathmandu'; npx vitest run`, 'sh')}
<p>En CI, añade una entrada de matriz por zona. El workflow del propio edgegoat ejecuta la suite en UTC, America/Sao_Paulo y Asia/Kathmandu:</p>
${code(`
strategy:
  matrix:
    tz: [UTC, America/Sao_Paulo, Asia/Kathmandu]
env:
  TZ: \${{ matrix.tz }}`, 'yaml')}`,
      ],
      [
        'Cambia de zona dentro de una sola prueba',
        `<p><code>withTimeZone(zone, fn)</code> asigna <code>process.env.TZ</code>, verifica que el runtime lo haya aplicado, ejecuta <code>fn</code> y restaura la zona anterior, también cuando <code>fn</code> lanza una excepción o devuelve una promesa rechazada.</p>
${code(`
import { withTimeZone } from 'edgegoat';

withTimeZone('Asia/Kathmandu', () => {
  new Date('2026-01-01T00:00:00Z').getTimezoneOffset(); // -345
});`)}
${tip('La zona afecta a todo el proceso, así que no combines <code>withTimeZone</code> con <code>test.concurrent</code>. En navegadores lanza un error, porque una página no puede cambiar su propia zona horaria; lanza el navegador ya en esa zona (por ejemplo, con la opción <code>timezoneId</code> de Playwright).')}`,
      ],
      [
        'Qué zonas horarias probar',
        `<ul>
<li><strong>UTC</strong>: el control. Los bugs se esconden aquí, por eso un CI que solo corre en UTC no los ve.</li>
<li><strong>America/New_York</strong> y <strong>Pacific/Pago_Pago</strong> (UTC-11:00): las fechas locales van por detrás de UTC.</li>
<li><strong>Pacific/Kiritimati</strong> (UTC+14:00): las fechas locales van por delante; es el primer lugar en llegar al Año Nuevo.</li>
<li><strong>Asia/Kathmandu</strong> (UTC+05:45) y <strong>Asia/Kolkata</strong> (UTC+05:30): desfases que no son horas enteras.</li>
<li><strong>Australia/Lord_Howe</strong>: horario de verano que se desplaza 30 minutos.</li>
<li><strong>America/Sao_Paulo</strong> antes de 2019: el horario de verano cambiaba a medianoche, así que algunos días no tuvieron las 00:00.</li>
</ul>
<p><code>timeZones()</code> devuelve 18 zonas como estas, cada una con el motivo por el que resulta interesante.</p>`,
      ],
    ],
    faq: [
      ['¿Puedo cambiar la zona horaria de un proceso de Node.js en ejecución?', 'Sí. Al asignar <code>process.env.TZ</code>, Node.js reinicia la zona que tenía en caché y las llamadas posteriores a <code>Date</code> e <code>Intl</code> usan la nueva. Borrar la variable no la restablece, por eso <code>withTimeZone()</code> vuelve a la zona anterior de forma explícita.'],
      ['¿Cómo fijo la zona horaria en pruebas de navegador?', 'Una página no puede cambiar su zona en tiempo de ejecución. Lanza el navegador ya en esa zona: Playwright tiene la opción <code>timezoneId</code> y el Chrome DevTools Protocol tiene <code>Emulation.setTimezoneOverride</code>.'],
      ['¿Por qué mis pruebas de fechas pasan en local y fallan en CI?', 'Los runners de CI suelen ejecutarse en UTC y tu máquina no, así que las fechas cercanas a la medianoche o a Año Nuevo caen en días distintos. Fija <code>TZ</code> en CI y añade entradas de matriz con zonas lejanas a UTC.'],
    ],
  },
  {
    slug: 'test-daylight-saving-time-jest.html',
    nav: 'Horario de verano',
    title: 'Probar el horario de verano en Jest y Vitest | edgegoat',
    description:
      'Usa instantes reales de inicio y fin del horario de verano para probar código que suma días, horas o intervalos.',
    h1: 'Probar el horario de verano',
    about: ['horario de verano JavaScript', 'probar cambio de hora', 'Jest', 'Vitest', 'JavaScript Date'],
    lede: 'Dos veces al año un día local dura 23 o 25 horas, una hora del reloj se salta o se repite, y el código que trata un día como 86.400.000 milisegundos se desfasa una hora.',
    sections: [
      [
        'El bug: un día no siempre dura 24 horas',
        `<p>El 2026-03-08 en Nueva York, los relojes saltan de las 02:00 a las 03:00. Ese día local dura 23 horas. El 2026-11-01 retroceden de las 02:00 a las 01:00, así que la 01:30 ocurre dos veces y el día dura 25 horas. Recordatorios, eventos recurrentes, "misma hora mañana" y selectores de fecha se rompen aquí.</p>
<p>Algunas zonas son aún más raras: Australia/Lord_Howe se desplaza 30 minutos, y America/Sao_Paulo cambiaba a medianoche, así que el 2018-11-04 la medianoche local no existió y <code>new Date(2018, 10, 4)</code> devuelve las 01:00.</p>`,
      ],
      [
        'Una implementación ingenua que falla',
        code(`
// Same time tomorrow, or so it seems.
function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}`),
      ],
      [
        'La prueba de edgegoat que lo detecta',
        `<p><code>dates({ tags: ['dst'] })</code> devuelve, para cada zona, el último instante antes del adelanto de la hora, el primero después y las dos ocurrencias de la hora repetida al retroceder. Cada caso incluye su <code>zone</code>:</p>
${code(`
const { dates, withTimeZone } = require('edgegoat');

describe('addDays keeps the wall clock time', () => {
  test.each(dates({ tags: ['dst'] }))('$label', ({ value, zone }) => {
    withTimeZone(zone, () => {
      const next = addDays(value, 1);
      expect([next.getHours(), next.getMinutes()]).toEqual([value.getHours(), value.getMinutes()]);
    });
  });
});`)}
${fails('todos los casos cuyas siguientes 24 horas cruzan una transición, por ejemplo "America/New_York 2026: 1 ms before spring forward" (01:59 pasa a 02:59) y "fall back, first 01:30" (01:30 pasa a 00:30).')}
<p>La solución es mover la fecha del calendario y dejar que el motor resuelva la hora del reloj:</p>
${code(`
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}`)}`,
      ],
      [
        'Fija la zona horaria para toda la ejecución de Jest',
        `${code(`
TZ=America/New_York npx jest`, 'sh')}
<p>O fíjala una sola vez en un archivo de setup global para que todos los workers la hereden:</p>
${code(`
// jest.config.js
module.exports = { globalSetup: './jest.global-setup.js' };

// jest.global-setup.js
module.exports = async () => {
  process.env.TZ = 'America/New_York';
};`)}`,
      ],
      [
        'Simula la fecha actual durante un cambio de hora',
        `<p>Para probar código que lee el "ahora", congela el reloj en un instante de cambio de hora. <code>withFrozenTime</code> no necesita fake timers y se puede anidar dentro de <code>withTimeZone</code>:</p>
${code(`
const { dates, withFrozenTime, withTimeZone } = require('edgegoat');

for (const { label, value, zone } of dates({ tags: ['overlap'] })) {
  test(label, () => {
    withTimeZone(zone, () =>
      withFrozenTime(value, () => {
        expect(minutesUntilMidnight()).toBeGreaterThan(0);
      }),
    );
  });
}`)}
<p>Con los fake timers del propio Jest, el equivalente es <code>jest.useFakeTimers({ now: value })</code>.</p>`,
      ],
    ],
    faq: [
      ['¿Cómo simulo la fecha en Jest durante un cambio de horario de verano?', 'Con <code>jest.useFakeTimers({ now: date })</code> o con <code>withFrozenTime(date, fn)</code> de edgegoat, que solo reemplaza <code>Date</code> y no toca los timers. Combínalo con <code>withTimeZone()</code> para controlar también la zona.'],
      ['¿Los instantes del horario de verano están escritos a mano?', 'No. edgegoat recorre los desfases UTC con <code>Intl.DateTimeFormat</code> y hace una búsqueda binaria de cada cambio hasta el minuto, así que los instantes coinciden con la base de datos tz del runtime. Su suite de pruebas comprueba que cada caso es una transición real.'],
      ['¿Qué zonas tienen reglas de horario de verano inusuales?', 'Australia/Lord_Howe se desplaza 30 minutos, Antarctica/Troll dos horas, America/Sao_Paulo cambiaba a medianoche hasta 2019, y la base de datos tz modela Europe/Dublin con un DST negativo.'],
    ],
  },
  {
    slug: 'unicode-test-strings.html',
    nav: 'Cadenas Unicode',
    title: 'Cadenas Unicode para pruebas en JavaScript | edgegoat',
    description:
      'Por qué falla cortar, contar y comparar texto por code unit, y las cadenas que lo demuestran.',
    h1: 'Cadenas Unicode',
    about: ['Unicode JavaScript', 'UTF-16', 'surrogate pairs', 'cadenas en JavaScript', 'emoji cortado por la mitad'],
    lede: 'Las cadenas de JavaScript son secuencias de code units UTF-16, no de caracteres. Cualquier código que corte, cuente, invierta o compare texto por code unit acabará partiendo un emoji o tratando como distintas dos cadenas que se ven idénticas.',
    sections: [
      [
        'El bug: cortar un surrogate pair por la mitad',
        `<p>Los caracteres fuera del Basic Multilingual Plane, incluidos la mayoría de los emoji, ocupan dos code units (un surrogate pair). <code>slice</code>, <code>substring</code> y <code>str[i]</code> no lo saben. Si cortas entre las dos mitades obtienes un surrogate suelto: se muestra como carácter de reemplazo, <code>encodeURIComponent</code> lanza <code>URIError</code> y algunas bases de datos rechazan el texto.</p>
<p>Bugs reales de este tipo se corrigieron en <a href="https://github.com/google/budoux/pull/1411">google/budoux#1411</a> (no dividir surrogate pairs) y <a href="https://github.com/microsoft/vscode-js-debug/pull/2423">microsoft/vscode-js-debug#2423</a> (evitar dividir surrogate pairs en trimEnd).</p>`,
      ],
      [
        'Una implementación ingenua que falla',
        code(`
function truncate(text, max) {
  return text.length <= max ? text : text.slice(0, max) + '...';
}`),
      ],
      [
        'La prueba de edgegoat que lo detecta',
        `${code(`
import { expect, test } from 'vitest';
import { check, strings } from 'edgegoat';

test('truncate never produces malformed UTF-16', () => {
  const inputs = strings({ exclude: ['malformed'] });
  const failures = check((s) => truncate(s, 10), inputs, (out) => out.isWellFormed());
  expect(failures.map((f) => f.label)).toEqual([]);
});`)}
${fails('<code>surrogate pair cut by slice(0, 10)</code>: el emoji empieza en el índice 9. Otras longitudes también rompen los casos de familia ZWJ, bandera y tono de piel. (<code>isWellFormed</code> requiere Node.js 20; las versiones anteriores pueden usar una expresión regular.)')}
<p>La solución recorre los grapheme clusters con <code>Intl.Segmenter</code>:</p>
${code(`
function truncate(text, max) {
  if (text.length <= max) return text;
  let out = '';
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) {
    if (out.length + segment.length > max) break;
    out += segment;
  }
  return out + '...';
}`)}`,
      ],
      [
        'Qué contiene strings()',
        `<ul>
<li><strong>Espacios y caracteres invisibles</strong>: espacio de no separación, espacio ideográfico, espacio de ancho cero, marca de orden de bytes, guion blando.</li>
<li><strong>Emoji y grafemas</strong>: familia con ZWJ, banderas con regional indicators, modificadores de tono de piel, variation selectors, keycaps.</li>
<li><strong>Surrogates</strong>: un par en el límite del corte, high y low surrogates sueltos.</li>
<li><strong>Normalización</strong>: acentos en NFC y NFD, sílabas Hangul y jamo, marcas combinantes apiladas.</li>
<li><strong>Texto bidireccional</strong>: hebreo y árabe mezclados con latino, la anulación de derecha a izquierda que usa Trojan Source, bidi isolates.</li>
<li><strong>Mayúsculas y minúsculas</strong>: i turca con y sin punto, la ß alemana, la sigma final griega.</li>
<li><strong>Saltos de línea y caracteres de control</strong>: CRLF, CR, U+2028, U+2029, NUL, tabulación vertical.</li>
<li><strong>Texto con forma de inyección</strong>: HTML, comillas de SQL, metacaracteres de expresiones regulares, placeholders de plantillas, <code>__proto__</code>.</li>
<li><strong>Dígitos y escrituras</strong>: dígitos arabigoíndicos y de ancho completo, tailandés sin espacios, caracteres CJK anchos.</li>
</ul>
<p>Cada valor está escrito con secuencias de escape en el código fuente, así que el catálogo muestra los emoji como code points, por ejemplo <code>\\u{1F600}</code>, nunca como glifos ocultos. Filtra con tags, por ejemplo <code>strings({ tags: ['emoji', 'bidi'] })</code>.</p>`,
      ],
    ],
    faq: [
      ['¿Qué es un surrogate pair?', 'UTF-16 codifica los code points por encima de U+FFFF como dos code units de 16 bits, un high surrogate seguido de un low surrogate. Los índices de las cadenas de JavaScript cuentan code units, así que un emoji tiene <code>length</code> 2 y se puede cortar por la mitad.'],
      ['¿Cómo cuento los caracteres de una cadena en JavaScript?', '<code>s.length</code> cuenta code units UTF-16, <code>[...s].length</code> cuenta code points y <code>[...new Intl.Segmenter().segment(s)].length</code> cuenta grapheme clusters, que es lo que los usuarios perciben como caracteres.'],
    ],
  },
  {
    slug: 'javascript-number-edge-cases.html',
    nav: 'Números',
    title: 'Casos límite de números en JavaScript | edgegoat',
    description:
      'Dos ceros, un valor distinto de sí mismo y enteros que dejan de ser exactos: cómo los números rompen el formato y el parseo.',
    h1: 'Números',
    about: ['números en JavaScript', 'IEEE 754', 'NaN', 'cero negativo', 'precisión de punto flotante'],
    lede: 'Un número de JavaScript es un double IEEE 754. Eso trae dos ceros, un valor que no es igual a sí mismo, dos infinitos y enteros que dejan de ser exactos a partir de 2^53.',
    sections: [
      [
        'El bug: perder el signo entre -1 y 0',
        `<p>Un formateador que imprime la parte entera y la fracción por separado funciona con -1.5 y 0.5, pero no con -0.5: la parte entera de -0.5 es -0, y <code>String(-0)</code> es <code>"0"</code>. pdf.js tuvo exactamente este bug en <code>util.printf</code>, corregido en <a href="https://github.com/mozilla/pdf.js/pull/22017">mozilla/pdf.js#22017</a>.</p>`,
      ],
      [
        'Una implementación ingenua que falla',
        code(`
function formatFixed(n, digits) {
  const int = Math.trunc(n);
  const frac = Math.abs(n - int).toFixed(digits).slice(1); // ".50"
  return String(int) + frac;
}

formatFixed(-0.5, 2); // "0.50", expected "-0.50"`),
      ],
      [
        'La prueba de edgegoat que lo detecta',
        `${code(`
import { expect, test } from 'vitest';
import { numbers } from 'edgegoat';

test.each(numbers({ tags: ['sign', 'negative'] }))('$label keeps its sign', ({ value }) => {
  expect(formatFixed(value, 2).startsWith('-')).toBe(value < 0);
});`)}
${fails('<code>-0.5</code>, <code>-0.0001</code> y <code>-1e-7</code>: cada uno se trunca a -0, que se imprime como 0. Una versión que respeta el signo formatea <code>Math.abs(n)</code> y antepone el signo menos cuando <code>n &lt; 0</code>.')}`,
      ],
      [
        'Infinity es un valor real',
        `<p>Infinity aparece como centinela de "nunca caduca" o "sin límite". tough-cookie tuvo que tratar un max-age infinito como una cookie que nunca caduca (<a href="https://github.com/salesforce/tough-cookie/pull/644">salesforce/tough-cookie#644</a>). En otros sitios desborda: <code>setTimeout(fn, Infinity)</code> se dispara tras cerca de 1 ms en Node.js, porque los retrasos que no caben en 32 bits se restablecen a 1, y <code>JSON.stringify(Infinity)</code> es <code>"null"</code>.</p>`,
      ],
      [
        'Qué contiene numbers()',
        `<ul>
<li>Ceros y signos: <code>0</code>, <code>-0</code>, <code>-0.5</code>, <code>-0.0001</code>, <code>-1e-7</code>.</li>
<li>Valores especiales: <code>NaN</code>, <code>Infinity</code>, <code>-Infinity</code>.</li>
<li>Límites: <code>MAX_SAFE_INTEGER</code> y sus vecinos, <code>MIN_SAFE_INTEGER - 1</code>, <code>MAX_VALUE</code>, <code>MIN_VALUE</code>, <code>EPSILON</code>, <code>2^31</code>, <code>2^32</code>.</li>
<li>Redondeo y formato: <code>0.1 + 0.2</code>, <code>1.005</code>, <code>0.5</code>, <code>1e21</code>, <code>1e-7</code>.</li>
</ul>
<p><code>numericStrings()</code> añade entradas como <code>""</code>, <code>"1e3"</code>, <code>"0x1A"</code>, <code>"1,5"</code> y <code>"9007199254740993"</code>, donde <code>Number</code>, <code>parseInt</code> y <code>parseFloat</code> no se ponen de acuerdo. <code>bigints()</code> cubre los límites de int64 y uint64.</p>`,
      ],
    ],
    faq: [
      ['¿Por qué 0.1 + 0.2 no es 0.3 en JavaScript?', 'Ni 0.1 ni 0.2 tienen una representación binaria exacta, así que su suma es 0.30000000000000004. Compara con una tolerancia o guarda el dinero en céntimos enteros.'],
      ['¿Cuál es el mayor entero seguro en JavaScript?', '<code>Number.MAX_SAFE_INTEGER</code>, 2^53 - 1 (9007199254740991). Por encima, los enteros consecutivos ya no se pueden representar todos, así que <code>2 ** 53 + 1 === 2 ** 53</code>. Usa BigInt o cadenas para IDs de 64 bits.'],
      ['¿Cómo compruebo si un valor es NaN?', 'Usa <code>Number.isNaN(x)</code>. El <code>isNaN</code> global convierte antes su argumento, así que <code>isNaN("abc")</code> es true, y <code>x === NaN</code> es siempre false.'],
      ['¿Por qué 1e21 se imprime en notación exponencial?', '<code>Number.prototype.toString</code> pasa a notación exponencial para magnitudes desde 1e21 y por debajo de 1e-6, así que <code>String(1e21)</code> es <code>"1e+21"</code> y las comprobaciones que esperan solo dígitos fallan.'],
    ],
  },
];
