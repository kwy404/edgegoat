<p align="right"><a href="https://github.com/kwy404/edgegoat/blob/main/README.md">English</a> | <strong>Português (Brasil)</strong> | <a href="https://github.com/kwy404/edgegoat/blob/main/i18n/README.es.md">Español</a> | <a href="https://github.com/kwy404/edgegoat/blob/main/i18n/README.ja.md">日本語</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/banner-dark.svg">
    <img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/banner.svg" width="880" alt="Banner do edgegoat com Ledge, a cabra montesa, na beira de um penhasco">
  </picture>
</p>

<h1 align="center">edgegoat</h1>

<p align="center"><strong>As entradas que quebram código, prontas para os seus testes.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/edgegoat"><img height="20" src="https://img.shields.io/npm/v/edgegoat.svg?color=2E9C8A" alt="versão no npm"></a>
  <a href="https://www.npmjs.com/package/edgegoat"><img height="20" src="https://img.shields.io/npm/dm/edgegoat?color=2E9C8A" alt="downloads por mês no npm"></a>
  <a href="https://github.com/kwy404/edgegoat/actions/workflows/ci.yml"><img height="20" src="https://github.com/kwy404/edgegoat/actions/workflows/ci.yml/badge.svg" alt="status do CI"></a>
  <a href="https://github.com/kwy404/edgegoat/blob/main/LICENSE"><img height="20" src="https://img.shields.io/badge/license-MIT-2E9C8A.svg" alt="licença MIT"></a>
</p>

O edgegoat é um conjunto curado de <!-- total -->284<!-- /total --> entradas que sabidamente quebram código JavaScript: transições reais de horário de verão calculadas para cada fuso, Ano Novo em Pacific/Kiritimati, datas antes de 1970, pares substitutos, `-0`, caminhos do Windows, JSON profundo e arrays esparsos. Cada caso tem um rótulo e um motivo de uma linha, e encaixa direto no `test.each`. Zero dependências, ESM e CommonJS, tipos TypeScript incluídos.

**Teste no navegador:** escolha um tipo de dado [no site](https://kwy404.github.io/edgegoat/), veja os casos extremos aparecerem e rode todos eles contra uma função sua.

```ts
import { test, expect } from 'vitest';
import { dates, withTimeZone } from 'edgegoat';

test.each(dates({ tags: ['dst'] }))('$label', ({ value, zone }) => {
  withTimeZone(zone, () => expect(addDays(value, 1).getHours()).toBe(value.getHours()));
});
```

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/demo.svg" width="760" alt="Terminal animado: um isSameYear ingênuo passa nas datas comuns e depois falha nos casos de Ano Novo de Pacific/Kiritimati e America/New_York">
</p>

## Instalação

```sh
npm install --save-dev edgegoat
```

Node.js 18 ou mais recente, ou qualquer navegador moderno (o `withTimeZone` precisa do Node.js).

## Uso

Cada gerador devolve um array de objetos `{ label, value, why, tags }`. Os casos de data específicos de um fuso também trazem `zone`.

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

Versões executáveis para Vitest, Jest, node:test e Mocha estão em [`examples/`](https://github.com/kwy404/edgegoat/blob/main/examples).

## O que vem incluído

<!-- grid:start -->
<table>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/dates.svg" width="40" height="40" alt="Datas"><br><strong>Datas</strong> <code>46 casos</code><br><sub>Horário de verão (lacunas e sobreposições), Ano Novo em 7 fusos, 29 de fevereiro, antes de 1970, 2038, ano 10000</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/time-zones.svg" width="40" height="40" alt="Fusos horários"><br><strong>Fusos horários</strong> <code>18 casos</code><br><sub>Fusos IANA escolhidos: +05:45, +14:00, -11:00, horário de verão de 30 minutos e à meia-noite</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/strings.svg" width="40" height="40" alt="Strings"><br><strong>Strings</strong> <code>49 casos</code><br><sub>Emoji, pares substitutos, NFC vs NFD, bidi, espaços invisíveis, i turco, quebras de linha</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/numbers.svg" width="40" height="40" alt="Números"><br><strong>Números</strong> <code>51 casos</code><br><sub>-0, NaN, Infinity, limites de inteiros seguros, 0.1 + 0.2, 1e21, strings numéricas e BigInt</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/urls.svg" width="40" height="40" alt="URLs e emails"><br><strong>URLs e emails</strong> <code>54 casos</code><br><sub>Surpresas do parser WHATWG, formatos de SSRF e open redirect, limites da RFC 5321</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/paths.svg" width="40" height="40" alt="Caminhos"><br><strong>Caminhos</strong> <code>30 casos</code><br><sub>Windows vs POSIX, UNC, nomes reservados, travessia com .., nomes em NFD</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/json.svg" width="40" height="40" alt="JSON"><br><strong>JSON</strong> <code>22 casos</code><br><sub>10000 níveis, chaves duplicadas, 2^53 + 1, __proto__, BOM</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/arrays.svg" width="40" height="40" alt="Arrays"><br><strong>Arrays</strong> <code>14 casos</code><br><sub>Buracos, length 2^32 - 1, NaN, sort padrão, grande demais para spread</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/helpers.svg" width="40" height="40" alt="Helpers"><br><strong>Helpers</strong> <code>4 funções</code><br><sub>withTimeZone, withFrozenTime, check, assertNoThrow</sub></td>
</tr>
</table>
<!-- grid:end -->

Filtre qualquer gerador por tags e escolha o fuso e o ano das datas:

```ts
dates({ tags: ['dst'] });                         // only DST gaps and overlaps
dates({ zone: 'Europe/Berlin', year: 2027 });     // any IANA zone, computed at runtime
strings({ tags: ['emoji'], exclude: ['zwj'] });   // tags match any; exclude removes
```

Os nomes de fuso são aceitos com qualquer combinação de maiúsculas e minúsculas (`'europe/berlin'` funciona), e `year` é um número inteiro de 100 a 9999. Qualquer outro valor lança um `RangeError` que diz o que estava errado.

Veja todos os casos [no site](https://kwy404.github.io/edgegoat/#catalog) ou baixe o [catalog.json](https://kwy404.github.io/edgegoat/catalog.json).

## API

| Função | O que faz |
| --- | --- |
| `dates()`, `timeZones()`, `strings()`, `numbers()`, `numericStrings()`, `bigints()`, `urls()`, `emails()`, `paths()`, `json()`, `arrays()` | Devolvem os casos. Opções: `tags`, `exclude`, além de `zone` e `year` em `dates()`. |
| `generatorFor(sample)` | Dá o nome do gerador para um tipo de valor, ou `undefined`. As strings são classificadas pelo formato: JSON, URL, email, fuso horário, número, caminho, texto simples. |
| `casesFor(sample, options?)` | Os casos para entradas parecidas com `sample`. |
| `pick(cases, ...labels)` | Mantém os casos com esses rótulos, na ordem. Lança erro se um rótulo não existir. |
| `values(cases)` | Só os valores, para laços e testes baseados em propriedades. |
| `withTimeZone(zone, fn)` | Executa `fn` com `process.env.TZ` definido e depois restaura o valor anterior, inclusive quando `fn` lança erro. Só no Node.js. |
| `withFrozenTime(date, fn)` | Congela `Date.now()` e `new Date()` enquanto `fn` executa, sem fake timers. |
| `check(fn, cases, predicate?)` | Devolve os casos em que `fn` lançou erro ou `predicate` retornou false. |
| `assertNoThrow(fn, cases)` | Lança um único erro listando todos os casos em que `fn` lançou erro. |

Tipos: `Case<T>`, `DateCase`, `CaseOptions`, `DateOptions`, `Failure<T>`, `Predicate<T, R>` e `GeneratorName`.

## Bugs que essas entradas encontraram

Bugs reais deste tipo, corrigidos nos projetos originais pelo autor do edgegoat. A biblioteca empacota as entradas que os expuseram.

| Correção | O bug | Casos |
| --- | --- | --- |
| [github/relative-time-element#384](https://github.com/github/relative-time-element/pull/384) | A verificação de "ano atual" usava UTC em vez do fuso de exibição | `dates({ tags: ['year-boundary'] })` |
| [mozilla/pdf.js#22017](https://github.com/mozilla/pdf.js/pull/22017) | `util.printf` perdia o sinal de números negativos maiores que -1 | `numbers({ tags: ['sign'] })` |
| [google/budoux#1411](https://github.com/google/budoux/pull/1411) | A segmentação partia pares substitutos | `strings({ tags: ['surrogate'] })` |
| [microsoft/vscode-js-debug#2423](https://github.com/microsoft/vscode-js-debug/pull/2423) | O truncamento no estilo `trimEnd` partia pares substitutos | `strings({ tags: ['truncation'] })` |
| [salesforce/tough-cookie#644](https://github.com/salesforce/tough-cookie/pull/644) | Um max-age infinito precisa significar "nunca expira" | `numbers({ tags: ['infinity'] })` |

## Guias

- [Testing time zones](https://kwy404.github.io/edgegoat/test-timezones-javascript.html)
- [Testing daylight saving time](https://kwy404.github.io/edgegoat/test-daylight-saving-time-jest.html)
- [Unicode strings](https://kwy404.github.io/edgegoat/unicode-test-strings.html)
- [Numbers](https://kwy404.github.io/edgegoat/javascript-number-edge-cases.html)

## Site

O [kwy404.github.io/edgegoat](https://kwy404.github.io/edgegoat/) é um show de corda bamba em quatro idiomas (English, Português, Español e 日本語): uma demo interativa que roda a sua própria função em cada caso dentro de um worker, o catálogo completo com um ingresso para cada caso e os guias. Ele é feito com [Monsoon](https://github.com/kwy404/monsoon), [Voodoo.js](https://github.com/kwy404/Voodoo.js) e [glyphfox](https://github.com/kwy404/glyphfox).

## Como contribuir

Casos novos são bem-vindos quando já quebraram código de verdade. Todo caso precisa de um `why` e, de preferência, de um link para um bug real. Veja o [CONTRIBUTING.md](https://github.com/kwy404/edgegoat/blob/main/CONTRIBUTING.md) e o [changelog](https://github.com/kwy404/edgegoat/blob/main/CHANGELOG.md).

## Mais de kwy404

<!-- more:start -->
- [Monsoon](https://kwy404.github.io/monsoon/): CSS utility-first via CDN, sem etapa de build, um tema inteiro a partir de uma única cor.
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): O framework JavaScript que começa pelo HTML: diretivas reativas e JSX em um arquivo HTML simples.
- [glyphfox](https://kwy404.github.io/glyphfox/): Ícones open source variáveis e morfáveis em grade 24, para qualquer framework.
- [breakhound](https://kwy404.github.io/breakhound/): Encontre bugs em qualquer biblioteca JavaScript ou TypeScript automaticamente, sem precisar de testes.
- [vueleap](https://kwy404.github.io/vueleap/): Migre do Vue 2 para o Vue 3 com um comando, com as flags exatas do @vue/compat que você precisa.
- [graphemely](https://kwy404.github.io/graphemely/): Trunque, fatie e conte strings com emoji com segurança, por grapheme cluster.
- [numberparrot](https://kwy404.github.io/numberparrot/): Converta strings de números e moedas localizadas de volta em números de verdade, para qualquer locale.
- [cookieowl](https://kwy404.github.io/cookieowl/): Banner de consentimento de cookies gratuito para LGPD e GDPR que realmente bloqueia rastreadores antes do consentimento.
- [installkite](https://kwy404.github.io/installkite/): Deixe qualquer site instalável e com suporte offline com um único comando.
- [a11ymedic](https://kwy404.github.io/a11ymedic/): O verificador de acessibilidade que explica cada problema e mostra a correção exata.
- [fontsketch](https://kwy404.github.io/fontsketch/): Transforme sua letra à mão em uma fonte, grátis no navegador.
- [kastor](https://kwy404.github.io/kastor/): O ORM TypeScript para PostgreSQL, MySQL, SQLite, SQL Server, Oracle, MongoDB e mais.
<!-- more:end -->

## Autor

Feito por [Alexandre Kohler](https://github.com/kwy404) ([LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)).

## Licença

[MIT](https://github.com/kwy404/edgegoat/blob/main/LICENSE) © 2026 Alexandre Kohler. Ledge, a cabra, anda pelas beiradas para que o seu código não caia delas.
