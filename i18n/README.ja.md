<p align="right"><a href="https://github.com/kwy404/edgegoat/blob/main/README.md">English</a> | <a href="https://github.com/kwy404/edgegoat/blob/main/i18n/README.pt-BR.md">Português (Brasil)</a> | <a href="https://github.com/kwy404/edgegoat/blob/main/i18n/README.es.md">Español</a> | <strong>日本語</strong></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/banner-dark.svg">
    <img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/banner.svg" width="880" alt="崖っぷちに立つ山羊のLedgeが描かれたedgegoatのバナー">
  </picture>
</p>

<h1 align="center">edgegoat</h1>

<p align="center"><strong>コードを壊す入力を、そのままテストに使える形で。</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/edgegoat"><img height="20" src="https://img.shields.io/npm/v/edgegoat.svg?color=2E9C8A" alt="npmのバージョン"></a>
  <a href="https://www.npmjs.com/package/edgegoat"><img height="20" src="https://img.shields.io/npm/dm/edgegoat?color=2E9C8A" alt="npmの月間ダウンロード数"></a>
  <a href="https://github.com/kwy404/edgegoat/actions/workflows/ci.yml"><img height="20" src="https://github.com/kwy404/edgegoat/actions/workflows/ci.yml/badge.svg" alt="CIの状態"></a>
  <a href="https://github.com/kwy404/edgegoat/blob/main/LICENSE"><img height="20" src="https://img.shields.io/badge/license-MIT-2E9C8A.svg" alt="MITライセンス"></a>
</p>

edgegoatは、JavaScriptコードを壊すことが知られている入力を集めた、厳選された<!-- total -->284<!-- /total -->件のセットです。タイムゾーンごとに計算した実際の夏時間の切り替わり、Pacific/Kiritimatiの元日、1970年より前の日付、サロゲートペア、`-0`、Windowsのパス、深くネストしたJSON、疎な配列などを含みます。すべてのケースにラベルと1行の理由が付いているので、そのまま`test.each`に渡せます。依存パッケージはなく、ESMとCommonJSの両方に対応し、TypeScriptの型定義も含まれています。

**ブラウザで試す:** [ウェブサイト](https://kwy404.github.io/edgegoat/)でデータ型を選ぶとエッジケースが表示されます。それらを自分の関数に対して実行できます。

```ts
import { test, expect } from 'vitest';
import { dates, withTimeZone } from 'edgegoat';

test.each(dates({ tags: ['dst'] }))('$label', ({ value, zone }) => {
  withTimeZone(zone, () => expect(addDays(value, 1).getHours()).toBe(value.getHours()));
});
```

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/demo.svg" width="760" alt="ターミナルのアニメーション: 単純なisSameYearは通常の日付では通るが、Pacific/KiritimatiとAmerica/New_Yorkの元日のケースで失敗する">
</p>

## インストール

```sh
npm install --save-dev edgegoat
```

Node.js 18以降、または最新のブラウザで動作します(`withTimeZone`にはNode.jsが必要です)。

## 使い方

各ジェネレーターは`{ label, value, why, tags }`のオブジェクトの配列を返します。タイムゾーン固有の日付ケースには`zone`も含まれます。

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

Vitest、Jest、node:test、Mochaの実行可能なサンプルは[`examples/`](https://github.com/kwy404/edgegoat/blob/main/examples)にあります。

## 収録内容

<!-- grid:start -->
<table>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/dates.svg" width="40" height="40" alt="日付"><br><strong>日付</strong> <code>46 ケース</code><br><sub>夏時間の欠落と重複、7 つのゾーンの元日、うるう日、1970 年以前、2038 年、10000 年</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/time-zones.svg" width="40" height="40" alt="タイムゾーン"><br><strong>タイムゾーン</strong> <code>18 ケース</code><br><sub>厳選した IANA ゾーン: +05:45、+14:00、-11:00、30 分の夏時間、深夜の夏時間</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/strings.svg" width="40" height="40" alt="文字列"><br><strong>文字列</strong> <code>49 ケース</code><br><sub>絵文字、サロゲートペア、NFC と NFD、双方向テキスト、見えない空白、トルコ語の i、改行</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/numbers.svg" width="40" height="40" alt="数値"><br><strong>数値</strong> <code>51 ケース</code><br><sub>-0、NaN、Infinity、安全な整数の限界、0.1 + 0.2、1e21、数値文字列と BigInt</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/urls.svg" width="40" height="40" alt="URL とメール"><br><strong>URL とメール</strong> <code>54 ケース</code><br><sub>WHATWG パーサーの落とし穴、SSRF とオープンリダイレクトの形、RFC 5321 の上限</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/paths.svg" width="40" height="40" alt="パス"><br><strong>パス</strong> <code>30 ケース</code><br><sub>Windows と POSIX、UNC、予約名、ディレクトリトラバーサル、NFD のファイル名</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/json.svg" width="40" height="40" alt="JSON"><br><strong>JSON</strong> <code>22 ケース</code><br><sub>10000 階層、重複キー、2^53 + 1、__proto__、BOM</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/arrays.svg" width="40" height="40" alt="配列"><br><strong>配列</strong> <code>14 ケース</code><br><sub>穴、length 2^32 - 1、NaN の判定、既定の sort、spread できない大きさ</sub></td>
<td width="33%" valign="top"><img src="https://cdn.jsdelivr.net/gh/kwy404/edgegoat@main/assets/icons/helpers.svg" width="40" height="40" alt="ヘルパー"><br><strong>ヘルパー</strong> <code>4 関数</code><br><sub>withTimeZone、withFrozenTime、check、assertNoThrow</sub></td>
</tr>
</table>
<!-- grid:end -->

どのジェネレーターもタグで絞り込めます。日付ではタイムゾーンと年も指定できます。

```ts
dates({ tags: ['dst'] });                         // only DST gaps and overlaps
dates({ zone: 'Europe/Berlin', year: 2027 });     // any IANA zone, computed at runtime
strings({ tags: ['emoji'], exclude: ['zwj'] });   // tags match any; exclude removes
```

タイムゾーン名は大文字小文字を区別せずに照合されます(`'europe/berlin'`でも動作します)。`year`は100から9999までの整数です。それ以外の値は、何が問題だったかを示す`RangeError`を投げます。

すべてのケースは[ウェブサイト](https://kwy404.github.io/edgegoat/#catalog)で確認できます。[catalog.json](https://kwy404.github.io/edgegoat/catalog.json)のダウンロードも可能です。

## API

| 関数 | 説明 |
| --- | --- |
| `dates()`, `timeZones()`, `strings()`, `numbers()`, `numericStrings()`, `bigints()`, `urls()`, `emails()`, `paths()`, `json()`, `arrays()` | ケースを返します。オプションは`tags`と`exclude`で、`dates()`には`zone`と`year`もあります。 |
| `generatorFor(sample)` | 値の種類に対応するジェネレーター名を返します。該当がなければ`undefined`です。文字列は形で分類されます: JSON、URL、メールアドレス、タイムゾーン、数値、パス、プレーンテキスト。 |
| `casesFor(sample, options?)` | `sample`のような入力に対するケースを返します。 |
| `pick(cases, ...labels)` | 指定したラベルのケースを順番どおりに残します。存在しないラベルがあると例外を投げます。 |
| `values(cases)` | 値だけを返します。ループやプロパティベーステスト向けです。 |
| `withTimeZone(zone, fn)` | `process.env.TZ`を設定して`fn`を実行し、その後で元に戻します。`fn`が例外を投げた場合も同様です。Node.js専用です。 |
| `withFrozenTime(date, fn)` | `fn`の実行中だけ`Date.now()`と`new Date()`を固定します。フェイクタイマーは使いません。 |
| `check(fn, cases, predicate?)` | `fn`が例外を投げた、または`predicate`がfalseを返したケースを返します。 |
| `assertNoThrow(fn, cases)` | `fn`が例外を投げたすべてのケースを列挙した、1つのエラーを投げます。 |

型: `Case<T>`、`DateCase`、`CaseOptions`、`DateOptions`、`Failure<T>`、`Predicate<T, R>`、`GeneratorName`。

## これらの入力が見つけたバグ

この種の実際のバグで、edgegoatの作者が各プロジェクトで修正したものです。ライブラリには、それらを露呈させた入力がまとめられています。

| 修正 | バグ | ケース |
| --- | --- | --- |
| [github/relative-time-element#384](https://github.com/github/relative-time-element/pull/384) | 現在の年の判定が、表示用のタイムゾーンではなくUTCを使っていた | `dates({ tags: ['year-boundary'] })` |
| [mozilla/pdf.js#22017](https://github.com/mozilla/pdf.js/pull/22017) | `util.printf`が-1より大きい負の数の符号を失っていた | `numbers({ tags: ['sign'] })` |
| [google/budoux#1411](https://github.com/google/budoux/pull/1411) | 分割処理がサロゲートペアを分断していた | `strings({ tags: ['surrogate'] })` |
| [microsoft/vscode-js-debug#2423](https://github.com/microsoft/vscode-js-debug/pull/2423) | `trimEnd`方式の切り詰めがサロゲートペアを分断していた | `strings({ tags: ['truncation'] })` |
| [salesforce/tough-cookie#644](https://github.com/salesforce/tough-cookie/pull/644) | 無限大のmax-ageは「期限切れにならない」を意味する必要がある | `numbers({ tags: ['infinity'] })` |

## ガイド

- [Testing time zones](https://kwy404.github.io/edgegoat/test-timezones-javascript.html)
- [Testing daylight saving time](https://kwy404.github.io/edgegoat/test-daylight-saving-time-jest.html)
- [Unicode strings](https://kwy404.github.io/edgegoat/unicode-test-strings.html)
- [Numbers](https://kwy404.github.io/edgegoat/javascript-number-edge-cases.html)

## ウェブサイト

[kwy404.github.io/edgegoat](https://kwy404.github.io/edgegoat/)は、4言語(English、Português、Español、日本語)で綱渡りを見せるサイトです。自分の関数をワーカー上で全ケースに対して実行できるデモ、ケースごとにチケットが付いた完全なケースカタログ、そしてガイドがあります。[Monsoon](https://github.com/kwy404/monsoon)、[Voodoo.js](https://github.com/kwy404/Voodoo.js)、[glyphfox](https://github.com/kwy404/glyphfox)で作られています。

## コントリビュート

実際にコードを壊したことのある新しいケースを歓迎します。すべてのケースには`why`が必要で、できれば実際のバグへのリンクも添えてください。[CONTRIBUTING.md](https://github.com/kwy404/edgegoat/blob/main/CONTRIBUTING.md)と[changelog](https://github.com/kwy404/edgegoat/blob/main/CHANGELOG.md)を参照してください。

## kwy404のその他のプロジェクト

<!-- more:start -->
- [Monsoon](https://kwy404.github.io/monsoon/): CDN から使えるユーティリティファーストの CSS。ビルド不要で、1 色からテーマ全体を生成。
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): HTML ファーストの JavaScript フレームワーク。素の HTML ファイルでリアクティブなディレクティブと JSX が使えます。
- [glyphfox](https://kwy404.github.io/glyphfox/): 24 グリッドで作られた、可変でモーフィングできるオープンソースのアイコン。どのフレームワークでも使えます。
- [breakhound](https://kwy404.github.io/breakhound/): テストを書かなくても、あらゆる JavaScript / TypeScript ライブラリのバグを自動で見つけます。
- [vueleap](https://kwy404.github.io/vueleap/): コマンド 1 つで Vue 2 から Vue 3 へ移行。必要な @vue/compat のフラグも正確に示します。
- [graphemely](https://kwy404.github.io/graphemely/): 絵文字を含む文字列を、書記素クラスターごとに安全に切り詰め、分割し、数えます。
- [numberparrot](https://kwy404.github.io/numberparrot/): ロケールごとに書式化された数値や通貨の文字列を、本物の数値に戻します。どのロケールにも対応。
- [cookieowl](https://kwy404.github.io/cookieowl/): LGPD と GDPR に対応した無料の Cookie 同意バナー。同意の前にトラッカーを本当にブロックします。
- [installkite](https://kwy404.github.io/installkite/): コマンド 1 つで、どんなウェブサイトもインストール可能でオフライン対応に。
- [a11ymedic](https://kwy404.github.io/a11ymedic/): すべての問題を説明し、正確な修正方法まで示すアクセシビリティチェッカー。
- [fontsketch](https://kwy404.github.io/fontsketch/): あなたの手書き文字をフォントに。ブラウザー上で無料。
- [kastor](https://kwy404.github.io/kastor/): PostgreSQL、MySQL、SQLite、SQL Server、Oracle、MongoDB などに対応する TypeScript ORM。
<!-- more:end -->

## 作者

[Alexandre Kohler](https://github.com/kwy404)が作りました([LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/))。

## ライセンス

[MIT](https://github.com/kwy404/edgegoat/blob/main/LICENSE) © 2026 Alexandre Kohler. 山羊のLedgeが崖っぷちを歩くので、あなたのコードは落ちずにすみます。
