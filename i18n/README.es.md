<p align="right"><a href="https://github.com/kwy404/edgegoat/blob/main/README.md">English</a> | <a href="https://github.com/kwy404/edgegoat/blob/main/i18n/README.pt-BR.md">Português (Brasil)</a> | <strong>Español</strong> | <a href="https://github.com/kwy404/edgegoat/blob/main/i18n/README.ja.md">日本語</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/banner-dark.svg">
    <img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/banner.svg" width="880" alt="Banner de edgegoat con Ledge, la cabra montés, parada al borde de un acantilado">
  </picture>
</p>

<h1 align="center">edgegoat</h1>

<p align="center"><strong>Las entradas que rompen el código, listas para tus pruebas.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/edgegoat"><img height="20" src="https://img.shields.io/npm/v/edgegoat.svg?color=2E9C8A" alt="versión en npm"></a>
  <a href="https://www.npmjs.com/package/edgegoat"><img height="20" src="https://img.shields.io/npm/dm/edgegoat?color=2E9C8A" alt="descargas mensuales en npm"></a>
  <a href="https://github.com/kwy404/edgegoat/actions/workflows/ci.yml"><img height="20" src="https://github.com/kwy404/edgegoat/actions/workflows/ci.yml/badge.svg" alt="estado del CI"></a>
  <a href="https://github.com/kwy404/edgegoat/blob/main/LICENSE"><img height="20" src="https://img.shields.io/badge/license-MIT-2E9C8A.svg" alt="licencia MIT"></a>
</p>

edgegoat es un conjunto curado de <!-- total -->284<!-- /total --> entradas que se sabe que rompen código JavaScript: transiciones reales de horario de verano calculadas para cada zona, el Año Nuevo en Pacific/Kiritimati, fechas anteriores a 1970, pares sustitutos, `-0`, rutas de Windows, JSON muy anidado y arrays dispersos. Cada caso tiene una etiqueta y una razón de una línea, así que encaja directamente en `test.each`. Sin dependencias, ESM y CommonJS, tipos de TypeScript incluidos.

**Pruébalo en el navegador:** elige un tipo de dato en [el sitio web](https://kwy404.github.io/edgegoat/), mira cómo aparecen sus casos límite y ejecútalos contra una función tuya.

```ts
import { test, expect } from 'vitest';
import { dates, withTimeZone } from 'edgegoat';

test.each(dates({ tags: ['dst'] }))('$label', ({ value, zone }) => {
  withTimeZone(zone, () => expect(addDays(value, 1).getHours()).toBe(value.getHours()));
});
```

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/demo.svg" width="760" alt="Terminal animada: un isSameYear ingenuo pasa con fechas comunes y luego falla en los casos de Año Nuevo de Pacific/Kiritimati y America/New_York">
</p>

## Instalación

```sh
npm install --save-dev edgegoat
```

Node.js 18 o posterior, o cualquier navegador moderno (`withTimeZone` necesita Node.js).

## Uso

Cada generador devuelve un array de objetos `{ label, value, why, tags }`. Los casos de fecha específicos de una zona también incluyen `zone`.

```ts
import { assertNoThrow, casesFor, numbers, paths, strings } from 'edgegoat';

// Vitest or Jest
test.each(numbers({ tags: ['sign'] }))('$label keeps its sign', ({ value }) => {
  expect(formatNumber(value).startsWith('-')).toBe(value < 0);
});

// Not sure which generator? Pass a sample value.
test.each(casesFor('ana@example.com'))('normalizeEmail($label)', ({ value }) => {
  expect(() => normalizeEmail(value)).not.toThrow();
});

// node:test or Mocha: a plain loop
for (const { label, value } of paths({ tags: ['traversal'] })) {
  test(label, () => assert.throws(() => safeJoin('/srv/app', value)));
}

// One assertion for the whole list
assertNoThrow(slugify, strings());
```

Hay versiones ejecutables para Vitest, Jest, node:test y Mocha en [`examples/`](https://github.com/kwy404/edgegoat/blob/main/examples).

## Qué incluye

<!-- grid:start -->
<table>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/dates.svg" width="40" height="40" alt="Fechas"><br><strong>Fechas</strong> <code>46 casos</code><br><sub>Huecos y solapamientos del horario de verano, Año Nuevo en 7 zonas, 29 de febrero, antes de 1970, 2038, año 10000</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/time-zones.svg" width="40" height="40" alt="Zonas horarias"><br><strong>Zonas horarias</strong> <code>18 casos</code><br><sub>Zonas IANA elegidas: +05:45, +14:00, -11:00, horario de verano de 30 minutos y a medianoche</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/strings.svg" width="40" height="40" alt="Strings"><br><strong>Strings</strong> <code>49 casos</code><br><sub>Emoji, pares sustitutos, NFC vs NFD, bidi, espacios invisibles, i turca, saltos de línea</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/numbers.svg" width="40" height="40" alt="Números"><br><strong>Números</strong> <code>51 casos</code><br><sub>-0, NaN, Infinity, límites de enteros seguros, 0.1 + 0.2, 1e21, strings numéricos y BigInt</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/urls.svg" width="40" height="40" alt="URLs y emails"><br><strong>URLs y emails</strong> <code>54 casos</code><br><sub>Sorpresas del parser WHATWG, formas de SSRF y open redirect, límites de la RFC 5321</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/paths.svg" width="40" height="40" alt="Rutas"><br><strong>Rutas</strong> <code>30 casos</code><br><sub>Windows vs POSIX, UNC, nombres reservados, recorrido con .., nombres en NFD</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/json.svg" width="40" height="40" alt="JSON"><br><strong>JSON</strong> <code>22 casos</code><br><sub>10000 niveles, claves duplicadas, 2^53 + 1, __proto__, BOM</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/arrays.svg" width="40" height="40" alt="Arrays"><br><strong>Arrays</strong> <code>14 casos</code><br><sub>Huecos, length 2^32 - 1, NaN, sort por defecto, demasiado grande para spread</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/helpers.svg" width="40" height="40" alt="Helpers"><br><strong>Helpers</strong> <code>4 funciones</code><br><sub>withTimeZone, withFrozenTime, check, assertNoThrow</sub></td>
</tr>
</table>
<!-- grid:end -->

Filtra cualquier generador por tags y elige la zona y el año de las fechas:

```ts
dates({ tags: ['dst'] });                         // only DST gaps and overlaps
dates({ zone: 'Europe/Berlin', year: 2027 });     // any IANA zone, computed at runtime
strings({ tags: ['emoji'], exclude: ['zwj'] });   // tags match any; exclude removes
```

Los nombres de zona se reconocen con cualquier combinación de mayúsculas y minúsculas (`'europe/berlin'` funciona), y `year` es un número entero de 100 a 9999. Cualquier otro valor lanza un `RangeError` que indica qué estaba mal.

Explora todos los casos en [el sitio web](https://kwy404.github.io/edgegoat/#catalog) o descarga [catalog.json](https://kwy404.github.io/edgegoat/catalog.json).

## API

| Función | Qué hace |
| --- | --- |
| `dates()`, `timeZones()`, `strings()`, `numbers()`, `numericStrings()`, `bigints()`, `urls()`, `emails()`, `paths()`, `json()`, `arrays()` | Devuelven los casos. Opciones: `tags`, `exclude`, y además `zone` y `year` en `dates()`. |
| `generatorFor(sample)` | Indica el generador para un tipo de valor, o `undefined`. Las cadenas se clasifican por su forma: JSON, URL, correo, zona horaria, número, ruta, texto plano. |
| `casesFor(sample, options?)` | Los casos para entradas como `sample`. |
| `pick(cases, ...labels)` | Conserva los casos con esas etiquetas, en orden. Lanza un error si una etiqueta no existe. |
| `values(cases)` | Solo los valores, para bucles y pruebas basadas en propiedades. |
| `withTimeZone(zone, fn)` | Ejecuta `fn` con `process.env.TZ` establecido y luego lo restaura, también cuando `fn` lanza un error. Solo en Node.js. |
| `withFrozenTime(date, fn)` | Congela `Date.now()` y `new Date()` mientras se ejecuta `fn`, sin fake timers. |
| `check(fn, cases, predicate?)` | Devuelve los casos en los que `fn` lanzó un error o `predicate` devolvió false. |
| `assertNoThrow(fn, cases)` | Lanza un único error que lista todos los casos en los que `fn` lanzó un error. |

Tipos: `Case<T>`, `DateCase`, `CaseOptions`, `DateOptions`, `Failure<T>`, `Predicate<T, R>` y `GeneratorName`.

## Bugs que encontraron estas entradas

Bugs reales de este tipo, corregidos en los proyectos originales por el autor de edgegoat. La biblioteca empaqueta las entradas que los dejaron al descubierto.

| Corrección | El bug | Casos |
| --- | --- | --- |
| [github/relative-time-element#384](https://github.com/github/relative-time-element/pull/384) | La comprobación del año actual usaba UTC en lugar de la zona horaria de visualización | `dates({ tags: ['year-boundary'] })` |
| [mozilla/pdf.js#22017](https://github.com/mozilla/pdf.js/pull/22017) | `util.printf` perdía el signo de los números negativos mayores que -1 | `numbers({ tags: ['sign'] })` |
| [google/budoux#1411](https://github.com/google/budoux/pull/1411) | La segmentación partía pares sustitutos | `strings({ tags: ['surrogate'] })` |
| [microsoft/vscode-js-debug#2423](https://github.com/microsoft/vscode-js-debug/pull/2423) | El truncado al estilo `trimEnd` partía pares sustitutos | `strings({ tags: ['truncation'] })` |
| [salesforce/tough-cookie#644](https://github.com/salesforce/tough-cookie/pull/644) | Un max-age infinito tiene que significar "nunca caduca" | `numbers({ tags: ['infinity'] })` |

## Guías

- [Testing time zones](https://kwy404.github.io/edgegoat/test-timezones-javascript.html)
- [Testing daylight saving time](https://kwy404.github.io/edgegoat/test-daylight-saving-time-jest.html)
- [Unicode strings](https://kwy404.github.io/edgegoat/unicode-test-strings.html)
- [Numbers](https://kwy404.github.io/edgegoat/javascript-number-edge-cases.html)

## Sitio web

[kwy404.github.io/edgegoat](https://kwy404.github.io/edgegoat/) es un espectáculo de equilibrismo en cuatro idiomas (English, Português, Español y 日本語): una demo interactiva que ejecuta tu propia función sobre cada caso en un worker, el catálogo completo con una entrada para cada caso y las guías. Está hecho con [Monsoon](https://github.com/kwy404/monsoon), [Voodoo.js](https://github.com/kwy404/Voodoo.js) y [glyphfox](https://github.com/kwy404/glyphfox).

## Contribuir

Los casos nuevos son bienvenidos cuando han roto código real. Cada caso necesita un `why` y, si es posible, un enlace a un bug real. Consulta [CONTRIBUTING.md](https://github.com/kwy404/edgegoat/blob/main/CONTRIBUTING.md) y el [changelog](https://github.com/kwy404/edgegoat/blob/main/CHANGELOG.md).

## Más de kwy404

<!-- more:start -->
- [Monsoon](https://kwy404.github.io/monsoon/): CSS utility-first desde un CDN, sin paso de build, un tema completo a partir de un solo color.
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): El framework de JavaScript que parte del HTML: directivas reactivas y JSX en un archivo HTML normal.
- [glyphfox](https://kwy404.github.io/glyphfox/): Iconos open source variables y transformables en una cuadrícula de 24, para cualquier framework.
- [breakhound](https://kwy404.github.io/breakhound/): Encuentra bugs en cualquier librería de JavaScript o TypeScript de forma automática, sin necesidad de tests.
- [vueleap](https://kwy404.github.io/vueleap/): Migra de Vue 2 a Vue 3 con un solo comando, con las flags exactas de @vue/compat que necesitas.
- [graphemely](https://kwy404.github.io/graphemely/): Trunca, corta y cuenta strings con emoji de forma segura, por grapheme cluster.
- [numberparrot](https://kwy404.github.io/numberparrot/): Convierte strings de números y monedas localizados de vuelta en números reales, para cualquier locale.
- [cookieowl](https://kwy404.github.io/cookieowl/): Banner de consentimiento de cookies gratuito para LGPD y GDPR que de verdad bloquea los rastreadores antes del consentimiento.
- [installkite](https://kwy404.github.io/installkite/): Haz que cualquier sitio web sea instalable y funcione sin conexión con un solo comando.
- [a11ymedic](https://kwy404.github.io/a11ymedic/): El verificador de accesibilidad que explica cada problema y da la corrección exacta.
- [fontsketch](https://kwy404.github.io/fontsketch/): Convierte tu letra a mano en una fuente, gratis en el navegador.
- [kastor](https://kwy404.github.io/kastor/): El ORM de TypeScript para PostgreSQL, MySQL, SQLite, SQL Server, Oracle, MongoDB y más.
<!-- more:end -->

## Autor

Hecho por [Alexandre Kohler](https://github.com/kwy404) ([LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)).

## Licencia

[MIT](https://github.com/kwy404/edgegoat/blob/main/LICENSE) © 2026 Alexandre Kohler. Ledge la cabra recorre los bordes para que tu código no se caiga por ellos.
