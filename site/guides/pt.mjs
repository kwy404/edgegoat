// Guias em portugues do Brasil. Cada guia cobre uma classe de bug:
// o bug explicado, uma implementacao ingenua que falha e o teste do edgegoat que o pega.

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = (text, lang = 'js') => `<pre><code class="language-${lang}">${esc(text.trim())}</code></pre>`;
const fails = (text) => `<div class="callout callout-danger"><p class="callout-title">Falha em</p><p>${text}</p></div>`;
const tip = (text) => `<div class="callout callout-info"><p class="callout-title">Nota</p><p>${text}</p></div>`;

export const GUIDES = [
  {
    slug: 'test-timezones-javascript.html',
    nav: 'Fusos horários',
    title: 'Testar fusos horários em JavaScript | edgegoat',
    description:
      'Rode código de datas em fusos que divergem do UTC e pegue o bug da virada de ano antes dos seus usuários.',
    h1: 'Testar fusos horários',
    about: ['fuso horário JavaScript', 'testar fuso horário', 'JavaScript Date', 'Intl.DateTimeFormat', 'teste unitário de datas'],
    lede: 'A maioria dos bugs de data é invisível no fuso horário de quem escreveu o código. A solução é rodar as mesmas asserções em fusos que divergem do UTC, nos instantes em que a divergência é maior: a meia-noite local e a virada de ano.',
    sections: [
      [
        'O bug: decidir "este ano" em UTC',
        `<p>O elemento <code>&lt;relative-time&gt;</code> do GitHub esconde o ano das datas do ano corrente ("Mar 4") e o mostra nas demais ("Mar 4, 2025"). A verificação comparava os anos em UTC em vez de usar o fuso horário de exibição, então perto da virada de ano o ano aparecia ou sumia de forma errada. A correção está em <a href="https://github.com/github/relative-time-element/pull/384">github/relative-time-element#384</a>.</p>
<p>A janela não é pequena. Em <code>2025-12-31T10:00:00Z</code> já é 2026 em Pacific/Kiritimati (UTC+14:00), e em <code>2026-01-01T03:00:00Z</code> ainda é 2025 em Nova York. Todo fuso diferente de UTC tem, a cada ano, horas em que o ano local e o ano em UTC não coincidem.</p>`,
      ],
      [
        'Uma implementação ingênua que falha',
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
        'O teste do edgegoat que pega o bug',
        `<p><code>dates({ tags: ['year-boundary'] })</code> devolve, para cada fuso, o instante em que o ano local e o ano em UTC divergem. Congele o "agora" nesse instante e formate uma data uma hora distante, do outro lado da virada de ano local:</p>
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
${fails('Pacific/Kiritimati, Asia/Kathmandu, Australia/Lord_Howe, America/New_York, America/Sao_Paulo e Pacific/Pago_Pago. A correção compara <code>yearIn(date, zone)</code> com <code>yearIn(new Date(), zone)</code>.')}
<p>O mesmo teste está no repositório como exemplo executável: <a href="https://github.com/kwy404/edgegoat/tree/main/examples/real-world">examples/real-world</a>.</p>`,
      ],
      [
        'Rode a suíte inteira em outro fuso horário',
        `<p>A variável de ambiente <code>TZ</code> define o fuso de um processo Node.js. Rode a suíte que você já tem em fusos com offsets incomuns: a maioria das suítes que só rodaram em UTC vai falhar em algum ponto.</p>
${code(`
TZ=Asia/Kathmandu npx vitest run
TZ=Pacific/Kiritimati npx jest

# Windows PowerShell
$env:TZ = 'Asia/Kathmandu'; npx vitest run`, 'sh')}
<p>No CI, adicione uma entrada de matriz por fuso. O workflow do próprio edgegoat roda a suíte em UTC, America/Sao_Paulo e Asia/Kathmandu:</p>
${code(`
strategy:
  matrix:
    tz: [UTC, America/Sao_Paulo, Asia/Kathmandu]
env:
  TZ: \${{ matrix.tz }}`, 'yaml')}`,
      ],
      [
        'Troque de fuso dentro de um único teste',
        `<p><code>withTimeZone(zone, fn)</code> define <code>process.env.TZ</code>, verifica que o runtime aplicou o valor, executa <code>fn</code> e restaura o fuso anterior, inclusive quando <code>fn</code> lança um erro ou devolve uma promise rejeitada.</p>
${code(`
import { withTimeZone } from 'edgegoat';

withTimeZone('Asia/Kathmandu', () => {
  new Date('2026-01-01T00:00:00Z').getTimezoneOffset(); // -345
});`)}
${tip('O fuso vale para o processo inteiro, então não combine <code>withTimeZone</code> com <code>test.concurrent</code>. No navegador a função lança um erro, porque uma página não consegue mudar o próprio fuso horário; abra o navegador já no fuso desejado (por exemplo, com a opção <code>timezoneId</code> do Playwright).')}`,
      ],
      [
        'Quais fusos horários testar',
        `<ul>
<li><strong>UTC</strong>: o controle. Os bugs se escondem aqui, e é por isso que um CI que só roda em UTC não os enxerga.</li>
<li><strong>America/New_York</strong> e <strong>Pacific/Pago_Pago</strong> (UTC-11:00): as datas locais ficam atrás do UTC.</li>
<li><strong>Pacific/Kiritimati</strong> (UTC+14:00): as datas locais ficam à frente; é o primeiro lugar a chegar no Ano Novo.</li>
<li><strong>Asia/Kathmandu</strong> (UTC+05:45) e <strong>Asia/Kolkata</strong> (UTC+05:30): offsets que não são horas inteiras.</li>
<li><strong>Australia/Lord_Howe</strong>: horário de verão que muda 30 minutos.</li>
<li><strong>America/Sao_Paulo</strong> antes de 2019: o horário de verão mudava à meia-noite, então alguns dias não tiveram 00:00.</li>
</ul>
<p><code>timeZones()</code> devolve 18 fusos assim, cada um com o motivo pelo qual é interessante.</p>`,
      ],
    ],
    faq: [
      ['Posso mudar o fuso horário de um processo Node.js em execução?', 'Sim. Ao atribuir <code>process.env.TZ</code>, o Node.js zera o fuso que mantinha em cache, e as chamadas seguintes a <code>Date</code> e <code>Intl</code> passam a usar o novo. Apagar a variável não restaura o fuso, e por isso <code>withTimeZone()</code> volta ao valor anterior de forma explícita.'],
      ['Como defino o fuso horário em testes de navegador?', 'Uma página não consegue mudar o próprio fuso em tempo de execução. Abra o navegador já no fuso desejado: o Playwright tem a opção <code>timezoneId</code>, e o Chrome DevTools Protocol tem <code>Emulation.setTimezoneOverride</code>.'],
      ['Por que meus testes de data passam local e falham no CI?', 'Os runners de CI costumam rodar em UTC e a sua máquina não, então datas perto da meia-noite ou da virada de ano caem em dias diferentes. Fixe <code>TZ</code> no CI e adicione entradas de matriz com fusos distantes do UTC.'],
    ],
  },
  {
    slug: 'test-daylight-saving-time-jest.html',
    nav: 'Horário de verão',
    title: 'Testar horário de verão no Jest e Vitest | edgegoat',
    description:
      'Use instantes reais de início e fim do horário de verão para testar código que soma dias, horas ou intervalos.',
    h1: 'Testar horário de verão',
    about: ['horário de verão JavaScript', 'testar horário de verão', 'Jest', 'Vitest', 'JavaScript Date'],
    lede: 'Duas vezes por ano um dia local tem 23 ou 25 horas, um horário de relógio é pulado ou repetido, e o código que trata um dia como 86.400.000 milissegundos se desvia em uma hora.',
    sections: [
      [
        'O bug: um dia nem sempre tem 24 horas',
        `<p>Em 2026-03-08, em Nova York, os relógios saltam das 02:00 para as 03:00. Esse dia local dura 23 horas. Em 2026-11-01 eles voltam das 02:00 para as 01:00, então 01:30 acontece duas vezes e o dia dura 25 horas. Lembretes, eventos recorrentes, "mesma hora amanhã" e seletores de data quebram aqui.</p>
<p>Alguns fusos são ainda mais estranhos: Australia/Lord_Howe muda 30 minutos, e America/Sao_Paulo mudava à meia-noite, então em 2018-11-04 a meia-noite local não existiu e <code>new Date(2018, 10, 4)</code> devolve 01:00.</p>`,
      ],
      [
        'Uma implementação ingênua que falha',
        code(`
// Same time tomorrow, or so it seems.
function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}`),
      ],
      [
        'O teste do edgegoat que pega o bug',
        `<p><code>dates({ tags: ['dst'] })</code> devolve, para cada fuso, o último instante antes do início do horário de verão, o primeiro instante depois dele e as duas ocorrências do horário repetido no fim. Cada caso traz o seu <code>zone</code>:</p>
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
${fails('todos os casos cujas próximas 24 horas cruzam uma transição, por exemplo "America/New_York 2026: 1 ms before spring forward" (01:59 vira 02:59) e "fall back, first 01:30" (01:30 vira 00:30).')}
<p>A correção é mover a data do calendário e deixar o motor resolver o horário do relógio:</p>
${code(`
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}`)}`,
      ],
      [
        'Defina o fuso horário para toda a execução do Jest',
        `${code(`
TZ=America/New_York npx jest`, 'sh')}
<p>Ou defina uma vez em um arquivo de setup global, para que todos os workers herdem:</p>
${code(`
// jest.config.js
module.exports = { globalSetup: './jest.global-setup.js' };

// jest.global-setup.js
module.exports = async () => {
  process.env.TZ = 'America/New_York';
};`)}`,
      ],
      [
        'Simule a data atual durante uma mudança de horário',
        `<p>Para testar código que lê o "agora", congele o relógio em um instante de mudança de horário. <code>withFrozenTime</code> não precisa de fake timers e pode ser aninhado dentro de <code>withTimeZone</code>:</p>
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
<p>Com os fake timers do próprio Jest, o equivalente é <code>jest.useFakeTimers({ now: value })</code>.</p>`,
      ],
    ],
    faq: [
      ['Como simulo a data no Jest durante uma mudança de horário de verão?', 'Use <code>jest.useFakeTimers({ now: date })</code> ou <code>withFrozenTime(date, fn)</code> do edgegoat, que só substitui <code>Date</code> e não mexe nos timers. Combine com <code>withTimeZone()</code> para controlar também o fuso.'],
      ['Os instantes de horário de verão são fixos no código?', 'Não. O edgegoat varre os offsets UTC com <code>Intl.DateTimeFormat</code> e faz busca binária de cada mudança até o minuto, então os instantes batem com o banco tz do runtime. A suíte de testes dele verifica que cada caso é uma transição real.'],
      ['Quais fusos têm regras de horário de verão incomuns?', 'Australia/Lord_Howe muda 30 minutos, Antarctica/Troll muda duas horas, America/Sao_Paulo trocava de horário à meia-noite até 2019, e o banco tz modela Europe/Dublin com um DST negativo.'],
    ],
  },
  {
    slug: 'unicode-test-strings.html',
    nav: 'Strings Unicode',
    title: 'Strings Unicode para testes em JavaScript | edgegoat',
    description:
      'Por que cortar, contar e comparar texto por code unit quebra, e as strings que mostram o problema.',
    h1: 'Strings Unicode',
    about: ['Unicode JavaScript', 'UTF-16', 'surrogate pairs', 'strings em JavaScript', 'emoji cortado ao meio'],
    lede: 'Strings em JavaScript são sequências de code units UTF-16, não de caracteres. Qualquer código que corta, conta, inverte ou compara texto por code unit vai, cedo ou tarde, partir um emoji ou tratar como diferentes duas strings idênticas na tela.',
    sections: [
      [
        'O bug: cortar um surrogate pair ao meio',
        `<p>Caracteres fora do Basic Multilingual Plane, incluindo a maioria dos emoji, ocupam dois code units (um surrogate pair). <code>slice</code>, <code>substring</code> e <code>str[i]</code> não sabem disso. Corte entre as duas metades e você obtém um surrogate isolado: ele aparece como caractere de substituição, <code>encodeURIComponent</code> lança <code>URIError</code> e alguns bancos de dados rejeitam o texto.</p>
<p>Bugs reais desse tipo foram corrigidos em <a href="https://github.com/google/budoux/pull/1411">google/budoux#1411</a> (não dividir surrogate pairs) e <a href="https://github.com/microsoft/vscode-js-debug/pull/2423">microsoft/vscode-js-debug#2423</a> (evitar dividir surrogate pairs no trimEnd).</p>`,
      ],
      [
        'Uma implementação ingênua que falha',
        code(`
function truncate(text, max) {
  return text.length <= max ? text : text.slice(0, max) + '...';
}`),
      ],
      [
        'O teste do edgegoat que pega o bug',
        `${code(`
import { expect, test } from 'vitest';
import { check, strings } from 'edgegoat';

test('truncate never produces malformed UTF-16', () => {
  const inputs = strings({ exclude: ['malformed'] });
  const failures = check((s) => truncate(s, 10), inputs, (out) => out.isWellFormed());
  expect(failures.map((f) => f.label)).toEqual([]);
});`)}
${fails('<code>surrogate pair cut by slice(0, 10)</code>: o emoji começa no índice 9. Outros tamanhos também quebram os casos de família ZWJ, bandeira e tom de pele. (<code>isWellFormed</code> exige Node.js 20; versões mais antigas podem usar uma regex.)')}
<p>A correção percorre os grapheme clusters com <code>Intl.Segmenter</code>:</p>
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
        'O que há em strings()',
        `<ul>
<li><strong>Espaços e caracteres invisíveis</strong>: espaço sem quebra, espaço ideográfico, espaço de largura zero, byte order mark, hífen condicional.</li>
<li><strong>Emoji e grafemas</strong>: família com ZWJ, bandeiras com regional indicators, modificadores de tom de pele, variation selectors, keycaps.</li>
<li><strong>Surrogates</strong>: um par no limite do corte, high e low surrogates isolados.</li>
<li><strong>Normalização</strong>: acentos em NFC e NFD, sílabas Hangul e jamo, marcas combinantes empilhadas.</li>
<li><strong>Texto bidirecional</strong>: hebraico e árabe misturados com latim, o override da direita para a esquerda usado pelo Trojan Source, bidi isolates.</li>
<li><strong>Maiúsculas e minúsculas</strong>: i turco com e sem ponto, o ß alemão, o sigma final grego.</li>
<li><strong>Quebras de linha e caracteres de controle</strong>: CRLF, CR, U+2028, U+2029, NUL, tabulação vertical.</li>
<li><strong>Texto com formato de injeção</strong>: HTML, aspas de SQL, metacaracteres de regex, placeholders de template, <code>__proto__</code>.</li>
<li><strong>Dígitos e escritas</strong>: dígitos árabe-índicos e de largura total, tailandês sem espaços, caracteres CJK largos.</li>
</ul>
<p>Todo valor é escrito com escapes no código-fonte, então o catálogo mostra emoji como code points, por exemplo <code>\\u{1F600}</code>, e nunca como glifos escondidos. Filtre com tags, por exemplo <code>strings({ tags: ['emoji', 'bidi'] })</code>.</p>`,
      ],
    ],
    faq: [
      ['O que é um surrogate pair?', 'O UTF-16 codifica code points acima de U+FFFF como dois code units de 16 bits, um high surrogate seguido de um low surrogate. Os índices de string do JavaScript contam code units, então um emoji tem <code>length</code> 2 e pode ser cortado ao meio.'],
      ['Como conto caracteres em uma string JavaScript?', '<code>s.length</code> conta code units UTF-16, <code>[...s].length</code> conta code points e <code>[...new Intl.Segmenter().segment(s)].length</code> conta grapheme clusters, que é o que o usuário percebe como caracteres.'],
    ],
  },
  {
    slug: 'javascript-number-edge-cases.html',
    nav: 'Números',
    title: 'Casos extremos de números em JavaScript | edgegoat',
    description:
      'Dois zeros, um valor diferente de si mesmo e inteiros que deixam de ser exatos: como números quebram formatação e parsing.',
    h1: 'Números',
    about: ['números em JavaScript', 'IEEE 754', 'NaN', 'zero negativo', 'precisão de ponto flutuante'],
    lede: 'Um número em JavaScript é um double IEEE 754. Isso traz dois zeros, um valor que não é igual a si mesmo, dois infinitos e inteiros que deixam de ser exatos depois de 2^53.',
    sections: [
      [
        'O bug: perder o sinal entre -1 e 0',
        `<p>Um formatador que imprime a parte inteira e a fração separadamente funciona para -1.5 e 0.5, mas não para -0.5: a parte inteira de -0.5 é -0, e <code>String(-0)</code> é <code>"0"</code>. O pdf.js teve exatamente esse bug em <code>util.printf</code>, corrigido em <a href="https://github.com/mozilla/pdf.js/pull/22017">mozilla/pdf.js#22017</a>.</p>`,
      ],
      [
        'Uma implementação ingênua que falha',
        code(`
function formatFixed(n, digits) {
  const int = Math.trunc(n);
  const frac = Math.abs(n - int).toFixed(digits).slice(1); // ".50"
  return String(int) + frac;
}

formatFixed(-0.5, 2); // "0.50", expected "-0.50"`),
      ],
      [
        'O teste do edgegoat que pega o bug',
        `${code(`
import { expect, test } from 'vitest';
import { numbers } from 'edgegoat';

test.each(numbers({ tags: ['sign', 'negative'] }))('$label keeps its sign', ({ value }) => {
  expect(formatFixed(value, 2).startsWith('-')).toBe(value < 0);
});`)}
${fails('<code>-0.5</code>, <code>-0.0001</code> e <code>-1e-7</code>: cada um é truncado para -0, que é impresso como 0. Uma versão que respeita o sinal formata <code>Math.abs(n)</code> e acrescenta o sinal de menos quando <code>n &lt; 0</code>.')}`,
      ],
      [
        'Infinity é um valor real',
        `<p>Infinity aparece como sentinela de "nunca expira" ou "sem limite". O tough-cookie precisou tratar um max-age infinito como um cookie que nunca expira (<a href="https://github.com/salesforce/tough-cookie/pull/644">salesforce/tough-cookie#644</a>). Em outros lugares ele estoura: <code>setTimeout(fn, Infinity)</code> dispara após cerca de 1 ms no Node.js, porque atrasos que não cabem em 32 bits são redefinidos para 1, e <code>JSON.stringify(Infinity)</code> é <code>"null"</code>.</p>`,
      ],
      [
        'O que há em numbers()',
        `<ul>
<li>Zeros e sinais: <code>0</code>, <code>-0</code>, <code>-0.5</code>, <code>-0.0001</code>, <code>-1e-7</code>.</li>
<li>Valores especiais: <code>NaN</code>, <code>Infinity</code>, <code>-Infinity</code>.</li>
<li>Limites: <code>MAX_SAFE_INTEGER</code> e seus vizinhos, <code>MIN_SAFE_INTEGER - 1</code>, <code>MAX_VALUE</code>, <code>MIN_VALUE</code>, <code>EPSILON</code>, <code>2^31</code>, <code>2^32</code>.</li>
<li>Arredondamento e formatação: <code>0.1 + 0.2</code>, <code>1.005</code>, <code>0.5</code>, <code>1e21</code>, <code>1e-7</code>.</li>
</ul>
<p><code>numericStrings()</code> acrescenta entradas como <code>""</code>, <code>"1e3"</code>, <code>"0x1A"</code>, <code>"1,5"</code> e <code>"9007199254740993"</code>, em que <code>Number</code>, <code>parseInt</code> e <code>parseFloat</code> discordam. <code>bigints()</code> cobre os limites de int64 e uint64.</p>`,
      ],
    ],
    faq: [
      ['Por que 0.1 + 0.2 não é 0.3 em JavaScript?', 'Nem 0.1 nem 0.2 têm representação binária exata, então a soma dá 0.30000000000000004. Compare com uma tolerância ou guarde valores em dinheiro como centavos inteiros.'],
      ['Qual é o maior inteiro seguro em JavaScript?', '<code>Number.MAX_SAFE_INTEGER</code>, 2^53 - 1 (9007199254740991). Acima dele, inteiros consecutivos deixam de ser todos representáveis, então <code>2 ** 53 + 1 === 2 ** 53</code>. Use BigInt ou strings para IDs de 64 bits.'],
      ['Como verifico se um valor é NaN?', 'Use <code>Number.isNaN(x)</code>. O <code>isNaN</code> global converte o argumento antes, então <code>isNaN("abc")</code> é true, e <code>x === NaN</code> é sempre false.'],
      ['Por que 1e21 é impresso em notação exponencial?', '<code>Number.prototype.toString</code> passa para notação exponencial em magnitudes a partir de 1e21 e abaixo de 1e-6, então <code>String(1e21)</code> é <code>"1e+21"</code> e verificações que esperam só dígitos falham.'],
    ],
  },
];
