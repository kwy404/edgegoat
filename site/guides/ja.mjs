// Japanese guides. Each guide covers one bug class:
// the bug explained, a naive implementation that fails, and the edgegoat test that catches it.

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = (text, lang = 'js') => `<pre><code class="language-${lang}">${esc(text.trim())}</code></pre>`;
const fails = (text) => `<div class="callout callout-danger"><p class="callout-title">失敗するケース</p><p>${text}</p></div>`;
const tip = (text) => `<div class="callout callout-info"><p class="callout-title">補足</p><p>${text}</p></div>`;

export const GUIDES = [
  {
    slug: 'test-timezones-javascript.html',
    nav: 'タイムゾーン',
    title: 'JavaScriptのタイムゾーンをテストする | edgegoat',
    description:
      'UTCとずれるタイムゾーンで日付コードを実行し、ユーザーより先に年越しのバグを見つけましょう。',
    h1: 'タイムゾーンをテストする',
    about: ['JavaScript タイムゾーン テスト', 'タイムゾーン 別 テスト', 'JavaScript Date', 'Intl.DateTimeFormat', '日付 ユニットテスト'],
    lede: '日付まわりのバグの多くは、コードを書いた開発者のタイムゾーンでは見えません。対策は、UTCとずれるタイムゾーンで、そのずれが最も大きくなる瞬間（現地の午前0時と年越し）に同じアサーションを実行することです。',
    sections: [
      [
        'バグ: 「今年」をUTCで判定してしまう',
        `<p>GitHubの <code>&lt;relative-time&gt;</code> 要素は、今年の日付では年を省略し（"Mar 4"）、それ以外では年を表示します（"Mar 4, 2025"）。この判定が表示用のタイムゾーンではなくUTCで年を比較していたため、年越しの前後で年が誤って表示されたり隠れたりしました。修正は <a href="https://github.com/github/relative-time-element/pull/384">github/relative-time-element#384</a> で行われています。</p>
<p>この時間帯は短くありません。<code>2025-12-31T10:00:00Z</code> の時点でPacific/Kiritimati (UTC+14:00) はもう2026年ですが、<code>2026-01-01T03:00:00Z</code> でもニューヨークはまだ2025年です。UTCから離れたタイムゾーンでは、現地の年とUTCの年が食い違う時間帯が毎年あります。</p>`,
      ],
      [
        '失敗する素朴な実装',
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
        'このバグを見つけるedgegoatのテスト',
        `<p><code>dates({ tags: ['year-boundary'] })</code> は、タイムゾーンごとに現地の年とUTCの年が食い違う瞬間を返します。「現在時刻」をその瞬間に固定し、現地の年越しをまたいだ1時間離れた日付をフォーマットします。</p>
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
${fails('Pacific/Kiritimati、Asia/Kathmandu、Australia/Lord_Howe、America/New_York、America/Sao_Paulo、Pacific/Pago_Pago。修正するには <code>yearIn(date, zone)</code> と <code>yearIn(new Date(), zone)</code> を比較します。')}
<p>同じテストが、実行できるサンプルとしてリポジトリにあります: <a href="https://github.com/kwy404/edgegoat/tree/main/examples/real-world">examples/real-world</a>。</p>`,
      ],
      [
        'テストスイート全体を別のタイムゾーンで実行する',
        `<p>環境変数 <code>TZ</code> でNode.jsプロセスのタイムゾーンを指定できます。既存のテストスイートを、オフセットが特殊なタイムゾーンで実行してみてください。UTCでしか動かしていないスイートの多くは、どこかで失敗します。</p>
${code(`
TZ=Asia/Kathmandu npx vitest run
TZ=Pacific/Kiritimati npx jest

# Windows PowerShell
$env:TZ = 'Asia/Kathmandu'; npx vitest run`, 'sh')}
<p>CIでは、タイムゾーンごとにmatrixの項目を追加します。edgegoat自身のワークフローは、UTC、America/Sao_Paulo、Asia/Kathmanduでスイートを実行しています。</p>
${code(`
strategy:
  matrix:
    tz: [UTC, America/Sao_Paulo, Asia/Kathmandu]
env:
  TZ: \${{ matrix.tz }}`, 'yaml')}`,
      ],
      [
        '1つのテストの中でタイムゾーンを切り替える',
        `<p><code>withTimeZone(zone, fn)</code> は <code>process.env.TZ</code> を設定し、ランタイムが反映したことを確認してから <code>fn</code> を実行し、元のタイムゾーンに戻します。<code>fn</code> が例外を投げた場合や、rejectされたPromiseを返した場合も同様です。</p>
${code(`
import { withTimeZone } from 'edgegoat';

withTimeZone('Asia/Kathmandu', () => {
  new Date('2026-01-01T00:00:00Z').getTimezoneOffset(); // -345
});`)}
${tip('タイムゾーンはプロセス全体に効くため、<code>withTimeZone</code> を <code>test.concurrent</code> と組み合わせないでください。ブラウザではページ自身がタイムゾーンを変更できないため、例外が投げられます。ブラウザ自体を目的のタイムゾーンで起動してください（たとえばPlaywrightの <code>timezoneId</code> オプション）。')}`,
      ],
      [
        'どのタイムゾーンをテストするか',
        `<ul>
<li><strong>UTC</strong>: 比較の基準です。バグはここに隠れます。UTCでしか動かないCIがバグを見逃すのはこのためです。</li>
<li><strong>America/New_York</strong> と <strong>Pacific/Pago_Pago</strong> (UTC-11:00): 現地の日付がUTCより遅れます。</li>
<li><strong>Pacific/Kiritimati</strong> (UTC+14:00): 現地の日付がUTCより進みます。世界で最初に新年を迎える場所です。</li>
<li><strong>Asia/Kathmandu</strong> (UTC+05:45) と <strong>Asia/Kolkata</strong> (UTC+05:30): オフセットが1時間単位ではありません。</li>
<li><strong>Australia/Lord_Howe</strong>: 夏時間のずれが30分です。</li>
<li><strong>America/Sao_Paulo</strong>（2019年より前）: 夏時間の切り替えが午前0時だったため、00:00が存在しない日がありました。</li>
</ul>
<p><code>timeZones()</code> は、このようなタイムゾーンを18個、それぞれ注目すべき理由つきで返します。</p>`,
      ],
    ],
    faq: [
      ['実行中のNode.jsプロセスのタイムゾーンは変更できますか？', 'できます。<code>process.env.TZ</code> に代入すると、Node.jsはキャッシュしていたタイムゾーンをリセットし、以降の <code>Date</code> や <code>Intl</code> の呼び出しは新しいタイムゾーンを使います。変数を削除しても元には戻らないため、<code>withTimeZone()</code> は明示的に元の値へ戻します。'],
      ['ブラウザのテストでタイムゾーンを設定するには？', 'ページは実行時に自分のタイムゾーンを変更できません。ブラウザを目的のタイムゾーンで起動してください。Playwrightには <code>timezoneId</code> オプションがあり、Chrome DevTools Protocolには <code>Emulation.setTimezoneOverride</code> があります。'],
      ['日付のテストがローカルでは通るのにCIで失敗するのはなぜですか？', 'CIのランナーは通常UTCで動いていて、手元のマシンはそうではないため、午前0時や年越しの前後で日付がずれます。CIで <code>TZ</code> を固定し、UTCから離れたタイムゾーンをmatrixに追加してください。'],
    ],
  },
  {
    slug: 'test-daylight-saving-time-jest.html',
    nav: '夏時間',
    title: 'JestとVitestで夏時間をテストする | edgegoat',
    description:
      '夏時間の開始と終了の実際の瞬間を使って、日数、時間、間隔を加算するコードをテストします。',
    h1: '夏時間をテストする',
    about: ['JavaScript 夏時間', '夏時間 テスト', 'サマータイム 日付 バグ', 'Jest', 'Vitest', 'JavaScript Date'],
    lede: '年に2回、現地の1日が23時間または25時間になり、時計の時刻が飛ばされたり繰り返されたりします。1日を86,400,000ミリ秒として扱うコードは、1時間ずれてしまいます。',
    sections: [
      [
        'バグ: 1日はいつも24時間とは限らない',
        `<p>2026-03-08のニューヨークでは、時計が02:00から03:00に進みます。この現地の1日は23時間です。2026-11-01には02:00から01:00に戻るため、01:30が2回現れ、1日は25時間になります。リマインダー、繰り返しイベント、「明日の同じ時刻」、日付ピッカーはここで壊れます。</p>
<p>さらに変わったタイムゾーンもあります。Australia/Lord_Howeは30分ずれ、America/Sao_Paulo はかつて午前0時に切り替わっていたため、2018-11-04には現地の午前0時が存在せず、<code>new Date(2018, 10, 4)</code> は01:00を返します。</p>`,
      ],
      [
        '失敗する素朴な実装',
        code(`
// Same time tomorrow, or so it seems.
function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}`),
      ],
      [
        'このバグを見つけるedgegoatのテスト',
        `<p><code>dates({ tags: ['dst'] })</code> は、タイムゾーンごとに、夏時間開始の直前の瞬間、開始の直後の瞬間、終了時に繰り返される時刻の2回分を返します。各ケースには <code>zone</code> が含まれます。</p>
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
${fails('次の24時間が切り替えをまたぐすべてのケース。たとえば "America/New_York 2026: 1 ms before spring forward"（01:59が02:59になる）や "fall back, first 01:30"（01:30が00:30になる）です。')}
<p>修正方法は、カレンダー上の日付を動かし、時計の時刻の解決はエンジンに任せることです。</p>
${code(`
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}`)}`,
      ],
      [
        'Jestの実行全体でタイムゾーンを設定する',
        `${code(`
TZ=America/New_York npx jest`, 'sh')}
<p>または、グローバルのセットアップファイルで一度だけ設定すれば、すべてのワーカーに引き継がれます。</p>
${code(`
// jest.config.js
module.exports = { globalSetup: './jest.global-setup.js' };

// jest.global-setup.js
module.exports = async () => {
  process.env.TZ = 'America/New_York';
};`)}`,
      ],
      [
        '夏時間の切り替え時に現在日時をモックする',
        `<p>「現在時刻」を読むコードをテストするには、夏時間の切り替えの瞬間に時計を固定します。<code>withFrozenTime</code> はフェイクタイマーを必要とせず、<code>withTimeZone</code> の内側にネストできます。</p>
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
<p>Jest標準のフェイクタイマーを使う場合は、<code>jest.useFakeTimers({ now: value })</code> が同等です。</p>`,
      ],
    ],
    faq: [
      ['Jestで夏時間の切り替え時に日付をモックするには？', '<code>jest.useFakeTimers({ now: date })</code> を使うか、edgegoatの <code>withFrozenTime(date, fn)</code> を使います。後者は <code>Date</code> だけを置き換え、タイマーには触れません。<code>withTimeZone()</code> と組み合わせれば、タイムゾーンも制御できます。'],
      ['夏時間の瞬間はハードコードされていますか？', 'いいえ。edgegoatは <code>Intl.DateTimeFormat</code> でUTCオフセットを走査し、各切り替えを二分探索で分単位まで絞り込むため、ランタイムのtzデータベースと一致します。テストスイートでは、すべてのケースが実際の切り替えであることを検証しています。'],
      ['夏時間のルールが特殊なタイムゾーンはどれですか？', 'Australia/Lord_Howeは30分、Antarctica/Trollは2時間ずれます。America/Sao_Paulo は2019年まで午前0時に切り替わっていました。また、tzデータベースはEurope/Dublinを負の夏時間差でモデル化しています。'],
    ],
  },
  {
    slug: 'unicode-test-strings.html',
    nav: 'Unicode文字列',
    title: 'JavaScriptのUnicode文字列をテストする | edgegoat',
    description:
      'コードユニット単位で切る、数える、比較すると壊れる理由と、それを再現する文字列を紹介します。',
    h1: 'Unicode文字列',
    about: ['JavaScript Unicode', 'UTF-16 サロゲートペア', 'サロゲートペア 文字化け', 'JavaScript 文字列 長さ', '絵文字 途中で切れる'],
    lede: 'JavaScriptの文字列は、文字ではなくUTF-16のコードユニットの並びです。コードユニット単位で切り出し、数え、反転し、比較するコードは、いずれ絵文字を分断したり、見た目が同じ2つの文字列を別物として扱ったりします。',
    sections: [
      [
        'バグ: サロゲートペアを途中で切ってしまう',
        `<p>多くの絵文字を含む、基本多言語面（BMP）の外にある文字は、2つのコードユニット（サロゲートペア）を使います。<code>slice</code>、<code>substring</code>、<code>str[i]</code> はそれを知りません。2つの間で切ると孤立したサロゲートができ、置換文字として表示され、<code>encodeURIComponent</code> は <code>URIError</code> を投げ、テキストを受け付けないデータベースもあります。</p>
<p>この種の実際のバグは、<a href="https://github.com/google/budoux/pull/1411">google/budoux#1411</a>（サロゲートペアを分割しない）と <a href="https://github.com/microsoft/vscode-js-debug/pull/2423">microsoft/vscode-js-debug#2423</a>（trimEndでサロゲートペアを分割しない）で修正されました。</p>`,
      ],
      [
        '失敗する素朴な実装',
        code(`
function truncate(text, max) {
  return text.length <= max ? text : text.slice(0, max) + '...';
}`),
      ],
      [
        'このバグを見つけるedgegoatのテスト',
        `${code(`
import { expect, test } from 'vitest';
import { check, strings } from 'edgegoat';

test('truncate never produces malformed UTF-16', () => {
  const inputs = strings({ exclude: ['malformed'] });
  const failures = check((s) => truncate(s, 10), inputs, (out) => out.isWellFormed());
  expect(failures.map((f) => f.label)).toEqual([]);
});`)}
${fails('<code>surrogate pair cut by slice(0, 10)</code>: 絵文字はインデックス9から始まります。ほかの長さでも、ZWJの家族、国旗、肌の色のケースが壊れます。（<code>isWellFormed</code> にはNode.js 20が必要です。それより古いバージョンでは正規表現を使えます。）')}
<p>修正では、<code>Intl.Segmenter</code> で書記素クラスタ単位に走査します。</p>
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
        'strings() に含まれるもの',
        `<ul>
<li><strong>空白と不可視文字</strong>: ノーブレークスペース、全角スペース（表意文字空白）、ゼロ幅スペース、バイト順マーク、ソフトハイフン。</li>
<li><strong>絵文字と書記素</strong>: ZWJでつないだ家族、地域指示記号の国旗、肌の色の修飾子、異体字セレクタ、キーキャップ。</li>
<li><strong>サロゲート</strong>: 切り出し位置にあるペア、孤立した上位サロゲートと下位サロゲート。</li>
<li><strong>正規化</strong>: NFCとNFDのアクセント、ハングル音節と字母、積み重なった結合文字。</li>
<li><strong>双方向テキスト</strong>: ヘブライ語やアラビア語とラテン文字の混在、Trojan Sourceで使われる右から左への上書き、bidi分離文字。</li>
<li><strong>大文字小文字</strong>: トルコ語の点つきiと点なしi、ドイツ語のエスツェット、ギリシャ語の語末シグマ。</li>
<li><strong>改行と制御文字</strong>: CRLF、CR、U+2028、U+2029、NUL、垂直タブ。</li>
<li><strong>インジェクション向けの文字列</strong>: HTML、SQLの引用符、正規表現のメタ文字、テンプレートのプレースホルダー、<code>__proto__</code>。</li>
<li><strong>数字と文字体系</strong>: アラビア・インド数字と全角数字、スペースのないタイ語、幅の広いCJK文字。</li>
</ul>
<p>すべての値はソース内でエスケープを使って書かれているため、カタログでは絵文字が <code>\\u{1F600}</code> のようなコードポイントで表示され、見えないグリフが紛れ込むことはありません。タグで絞り込めます。たとえば <code>strings({ tags: ['emoji', 'bidi'] })</code> です。</p>`,
      ],
    ],
    faq: [
      ['サロゲートペアとは何ですか？', 'UTF-16は、U+FFFFを超えるコードポイントを、上位サロゲートと下位サロゲートの2つの16ビットコードユニットで表現します。JavaScriptの文字列インデックスはコードユニットを数えるため、絵文字1つの <code>length</code> は2になり、途中で切れてしまうことがあります。'],
      ['JavaScriptの文字列の文字数を数えるには？', '<code>s.length</code> はUTF-16のコードユニット数、<code>[...s].length</code> はコードポイント数、<code>[...new Intl.Segmenter().segment(s)].length</code> は書記素クラスタ数を数えます。ユーザーが「1文字」と感じる単位に一番近いのは書記素クラスタです。'],
    ],
  },
  {
    slug: 'javascript-number-edge-cases.html',
    nav: '数値',
    title: 'JavaScriptの数値のエッジケース | edgegoat',
    description:
      '2つのゼロ、自分自身と等しくない値、正確でなくなる整数。数値がフォーマットやパースを壊す仕組みを解説します。',
    h1: '数値',
    about: ['JavaScript 数値 エッジケース', 'IEEE 754', 'NaN 判定', '負のゼロ', '浮動小数点 誤差'],
    lede: 'JavaScriptの数値はIEEE 754の倍精度浮動小数点数です。そのため、2つのゼロ、自分自身と等しくない値、2つの無限大が存在し、2^53を超えると整数が正確ではなくなります。',
    sections: [
      [
        'バグ: -1と0の間で符号が消える',
        `<p>整数部と小数部を別々に出力するフォーマッタは、-1.5や0.5では動きますが、-0.5では動きません。-0.5の整数部は-0であり、<code>String(-0)</code> は <code>"0"</code> だからです。pdf.jsの <code>util.printf</code> にまさにこのバグがあり、<a href="https://github.com/mozilla/pdf.js/pull/22017">mozilla/pdf.js#22017</a> で修正されました。</p>`,
      ],
      [
        '失敗する素朴な実装',
        code(`
function formatFixed(n, digits) {
  const int = Math.trunc(n);
  const frac = Math.abs(n - int).toFixed(digits).slice(1); // ".50"
  return String(int) + frac;
}

formatFixed(-0.5, 2); // "0.50", expected "-0.50"`),
      ],
      [
        'このバグを見つけるedgegoatのテスト',
        `${code(`
import { expect, test } from 'vitest';
import { numbers } from 'edgegoat';

test.each(numbers({ tags: ['sign', 'negative'] }))('$label keeps its sign', ({ value }) => {
  expect(formatFixed(value, 2).startsWith('-')).toBe(value < 0);
});`)}
${fails('<code>-0.5</code>、<code>-0.0001</code>、<code>-1e-7</code>: いずれも-0に切り捨てられ、0と出力されます。符号を考慮する版では <code>Math.abs(n)</code> をフォーマットし、<code>n &lt; 0</code> のときにマイナス記号を前に付けます。')}`,
      ],
      [
        'Infinityは実在する値',
        `<p>Infinityは「期限なし」や「上限なし」を表す番兵値として現れます。tough-cookieは、無限のmax-ageを「期限切れにならないCookie」として扱う必要がありました（<a href="https://github.com/salesforce/tough-cookie/pull/644">salesforce/tough-cookie#644</a>）。ほかの場面ではオーバーフローします。<code>setTimeout(fn, Infinity)</code> はNode.jsでは約1ミリ秒後に発火します。32ビットに収まらない遅延は1にリセットされるためです。また、<code>JSON.stringify(Infinity)</code> は <code>"null"</code> になります。</p>`,
      ],
      [
        'numbers() に含まれるもの',
        `<ul>
<li>ゼロと符号: <code>0</code>、<code>-0</code>、<code>-0.5</code>、<code>-0.0001</code>、<code>-1e-7</code>。</li>
<li>特殊な値: <code>NaN</code>、<code>Infinity</code>、<code>-Infinity</code>。</li>
<li>限界値: <code>MAX_SAFE_INTEGER</code> とその前後、<code>MIN_SAFE_INTEGER - 1</code>、<code>MAX_VALUE</code>、<code>MIN_VALUE</code>、<code>EPSILON</code>、<code>2^31</code>、<code>2^32</code>。</li>
<li>丸めとフォーマット: <code>0.1 + 0.2</code>、<code>1.005</code>、<code>0.5</code>、<code>1e21</code>、<code>1e-7</code>。</li>
</ul>
<p><code>numericStrings()</code> は、<code>""</code>、<code>"1e3"</code>、<code>"0x1A"</code>、<code>"1,5"</code>、<code>"9007199254740993"</code> のような入力を追加します。これらでは <code>Number</code>、<code>parseInt</code>、<code>parseFloat</code> の結果が食い違います。<code>bigints()</code> はint64とuint64の限界値をカバーします。</p>`,
      ],
    ],
    faq: [
      ['JavaScriptで0.1 + 0.2が0.3にならないのはなぜですか？', '0.1も0.2も2進数では正確に表せないため、和は0.30000000000000004になります。許容誤差をつけて比較するか、金額は整数のセント（最小通貨単位）で持ってください。'],
      ['JavaScriptで安全に扱える最大の整数は？', '<code>Number.MAX_SAFE_INTEGER</code>、つまり2^53 - 1（9007199254740991）です。これを超えると連続する整数をすべて表現できなくなり、<code>2 ** 53 + 1 === 2 ** 53</code> になります。64ビットのIDにはBigIntか文字列を使ってください。'],
      ['NaNかどうかを調べるには？', '<code>Number.isNaN(x)</code> を使います。グローバルの <code>isNaN</code> は先に引数を変換するため、<code>isNaN("abc")</code> はtrueになります。また、<code>x === NaN</code> は常にfalseです。'],
      ['1e21が指数表記で出力されるのはなぜですか？', '<code>Number.prototype.toString</code> は、絶対値が1e21以上、または1e-6未満のとき指数表記に切り替わります。そのため <code>String(1e21)</code> は <code>"1e+21"</code> になり、数字だけを期待するチェックは失敗します。'],
    ],
  },
];
