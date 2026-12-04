// edgegoat docs site. Written by hand (not generated).
//
// 1. The try it demo at the top of the home page (edge-try), backed by a
//    worker that runs the real library (assets/try-worker.js). Cases that
//    throw fall into the net.
// 2. The case catalog (edge-lab). The rows are static HTML (indexable and
//    readable without JavaScript); the component filters them, keeps the
//    filter in the URL and prints the ticket for the picked case. Case data
//    comes from catalog.json through v-resource="cat:./catalog.json".
// 3. Small components: tabs (eg-tabs) and the language menu (eg-menu).
// 4. Page wiring: Ledge balancing against the pointer, sections fading in,
//    the command palette and the "/" hotkey.
// Every visible string comes from the JSON block #eg-i18n the build writes
// in the page language.
/* global V */
(function () {
  var SELF = (document.currentScript && document.currentScript.src) || '';
  var ROOT = SELF.replace(/site\.js(\?.*)?$/, '') || './';
  // Files loaded from here carry the same ?v= as this script, so a cached old one never meets a new page.
  var VERSION = (SELF.match(/\?.*$/) || [''])[0];
  var T = (function () {
    try { return JSON.parse(document.getElementById('eg-i18n').textContent); } catch (e) { return null; }
  })();
  if (!T) return;
  var TAGS_SHOWN = 14;
  var POINTS_SHOWN = 48;
  var BS = String.fromCharCode(92);
  var NAMES = { 0: 'NUL', 9: 'TAB', 10: 'LF', 13: 'CR', 32: 'SP', 160: 'NBSP', 173: 'SHY', 0x200B: 'ZWSP', 0x200C: 'ZWNJ', 0x200D: 'ZWJ', 0x200E: 'LRM', 0x200F: 'RLM', 0x202A: 'LRE', 0x202B: 'RLE', 0x202C: 'PDF', 0x202D: 'LRO', 0x202E: 'RLO', 0x2028: 'LS', 0x2029: 'PS', 0x2066: 'LRI', 0x2067: 'RLI', 0x2068: 'FSI', 0x2069: 'PDI', 0xFE0F: 'VS16', 0xFEFF: 'BOM' };

  // "{n} cases" with the values filled in.
  function fmt(s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && k in vars ? String(vars[k]) : m; });
  }
  function cases(n) {
    return n === 1 ? T.common['case'] : fmt(T.common.cases, { n: n });
  }

  // ASCII only JavaScript string literal: emoji and invisible characters
  // become escapes, never raw glyphs.
  function lit(s) {
    return JSON.stringify(s).replace(/[\u007f-￿]/g, function (ch) {
      return BS + 'u' + ch.charCodeAt(0).toString(16).padStart(4, '0');
    });
  }
  function quoteTags(tags) {
    return '[' + tags.map(function (t) { return "'" + t + "'"; }).join(', ') + ']';
  }
  function testBody(source) {
    return [
      "import { test, expect } from 'vitest';",
      source.imports,
      '',
      source.setup,
      '',
      "test.each(cases)('$label', ({ value }) => {",
      '  // ' + T['try'].testComment,
      '  expect(() => myFunction(value)).not.toThrow();',
      '});',
    ].join('\n');
  }

  // A tiny highlighter for the live snippets, in the same light-plus and
  // dark-plus colors Shiki uses for the static code on the site.
  var COLORS = {
    kw: ['#AF00DB', '#C586C0'],
    st: ['#0000FF', '#569CD6'],
    str: ['#A31515', '#CE9178'],
    com: ['#008000', '#6A9955'],
    num: ['#098658', '#B5CEA8'],
    fn: ['#795E26', '#DCDCAA'],
    v: ['#001080', '#9CDCFE'],
    p: ['#000000', '#D4D4D4'],
  };
  var TOKENS = /(\/\/[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")|\b(import|from|export|return)\b|\b(const|let|new|true|false|null)\b|\b(\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|(\s+)|([^\s])/g;
  function escHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function span(kind, text) {
    var c = COLORS[kind];
    return '<span style="--shiki-light:' + c[0] + ';--shiki-dark:' + c[1] + '">' + escHtml(text) + '</span>';
  }
  function hl(code) {
    if (!code) return '<span class="line"></span>';
    return code.split('\n').map(function (line) {
      var out = '';
      line.replace(TOKENS, function (m, com, str, kw, st, num, fn, v, ws) {
        if (com) out += span('com', m);
        else if (str) out += span('str', m);
        else if (kw) out += span('kw', m);
        else if (st) out += span('st', m);
        else if (num) out += span('num', m);
        else if (fn) out += span('fn', m);
        else if (v) out += span('v', m);
        else if (ws) out += m;
        else out += span('p', m);
        return m;
      });
      return '<span class="line">' + out + '</span>';
    }).join('\n');
  }

  // Turns the catalog's escaped display form back into the real string.
  function unescape(body) {
    return body.replace(/\\(u\{([0-9A-Fa-f]+)\}|u([0-9A-Fa-f]{4})|n|r|t|"|\\)/g, function (m, all, big, small) {
      if (big) return String.fromCodePoint(parseInt(big, 16));
      if (small) return String.fromCharCode(parseInt(small, 16));
      return { n: '\n', r: '\r', t: '\t', '"': '"' }[all] || BS;
    });
  }
  // The quoted part of a string value, or null when it is not a full string.
  function quoted(value) {
    var m = /^"([\s\S]*)"$/.exec(value);
    return m ? m[1] : null;
  }
  var segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('en', { granularity: 'grapheme' }) : null;
  function counted(n, one, many) {
    return fmt(n === 1 ? one : many, { n: n });
  }

  // Hyphens never start a new line (U+2011 does not break).
  function nb(s) {
    return String(s).replace(/-/g, '‑');
  }

  function fromUrl(key) {
    return String(V.url.get(key, '') || '');
  }
  function later(fn, ms) {
    var t = 0;
    return function () {
      var self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.call(self); }, ms);
    };
  }

  // Keeps a row in view inside the grid, and optionally focuses its button.
  function scrollRow(i, focus) {
    var row = document.querySelectorAll('#cases > tr')[i];
    if (!row) return;
    var box = row.closest('.lab-scroll');
    if (box && box.scrollHeight > box.clientHeight) {
      var top = row.offsetTop - (box.querySelector('thead') || row).offsetHeight;
      if (top < box.scrollTop) box.scrollTop = top;
      else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
    }
    var b = row.querySelector('.row-btn');
    if (focus && b) b.focus({ preventScroll: true });
  }

  // Roving focus for a row of tabs: arrows, Home and End.
  function tabKeys(e, list, current, set) {
    var tabs = [].slice.call(list.querySelectorAll('[role=tab]'));
    var at = current;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') at = (current + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') at = (current - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') at = 0;
    else if (e.key === 'End') at = tabs.length - 1;
    else return;
    e.preventDefault();
    set(at);
    tabs[at].focus();
  }

  // ---------------------------------------------------------------- catalog
  V.component('edge-lab', {
    state: function () {
      return {
        cat: null,
        q: fromUrl('q'),
        gen: fromUrl('gen'),
        tags: fromUrl('tags').split(',').filter(Boolean),
        want: fromUrl('case'),
        pick: -1,
        sheet: false,
        allTags: false,
        snip: 0,
        T: T,
      };
    },

    computed: {
      cases: function () {
        return this.cat && this.cat.data ? this.cat.data.cases : [];
      },
      generators: function () {
        var seen = [];
        this.cases.forEach(function (c) { if (seen.indexOf(c.generator) === -1) seen.push(c.generator); });
        return seen;
      },
      haystacks: function () {
        return this.cases.map(function (c) {
          return [c.generator, c.label, c.why, c.tags.join(' '), c.value, c.zone || ''].join(' ').toLowerCase();
        });
      },
      // Indexes of the cases that match the search box and the tag filter.
      textAndTags: function () {
        var words = this.q.toLowerCase().split(/\s+/).filter(Boolean);
        var tags = this.tags;
        var hay = this.haystacks;
        var out = [];
        this.cases.forEach(function (c, i) {
          var tagOk = !tags.length || c.tags.some(function (t) { return tags.indexOf(t) !== -1; });
          var textOk = words.every(function (w) { return hay[i].indexOf(w) !== -1; });
          if (tagOk && textOk) out.push(i);
        });
        return out;
      },
      visible: function () {
        var gen = this.gen;
        var all = this.cases;
        return this.textAndTags.filter(function (i) { return !gen || all[i].generator === gen; });
      },
      visibleSet: function () {
        return new Set(this.visible);
      },
      genCounts: function () {
        var counts = {};
        var all = this.cases;
        this.textAndTags.forEach(function (i) {
          var g = all[i].generator;
          counts[g] = (counts[g] || 0) + 1;
        });
        return counts;
      },
      // Tag counts under the search box and generator, ignoring the tag filter
      // itself, so every tag shows how many cases it would add.
      tagCounts: function () {
        var words = this.q.toLowerCase().split(/\s+/).filter(Boolean);
        var gen = this.gen;
        var hay = this.haystacks;
        var counts = {};
        this.cases.forEach(function (c, i) {
          if (gen && c.generator !== gen) return;
          if (!words.every(function (w) { return hay[i].indexOf(w) !== -1; })) return;
          c.tags.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
        });
        return counts;
      },
      sortedTags: function () {
        var counts = this.tagCounts;
        var names = Object.keys(counts);
        this.tags.forEach(function (t) { if (names.indexOf(t) === -1) names.push(t); });
        return names
          .map(function (name) { return { name: name, count: counts[name] || 0 }; })
          .sort(function (a, b) { return b.count - a.count || (a.name < b.name ? -1 : 1); });
      },
    },

    watch: {
      q: function () { this.syncUrl(); },
      gen: function () { this.syncUrl(); },
      tags: function () { this.syncUrl(); },
      pick: function () { this.syncUrl(); },
      cases: function () { this.boot(); },
      // When a filter hides the inspected case, inspect the first one left.
      visible: function (list) {
        if (!this.loaded() || this.sheet || !list.length || this.visibleSet.has(this.pick)) return;
        this.want = '';
        this.pick = list[0];
      },
    },

    mounted: function () {
      var self = this;
      document.addEventListener('edge:filter', function (e) {
        var d = e.detail || {};
        if (d.gen !== undefined) self.gen = d.gen;
        if (d.tag && self.tags.indexOf(d.tag) === -1) self.tags = self.tags.concat([d.tag]);
        var lab = document.getElementById('catalog');
        if (lab) lab.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      this.boot();
    },

    methods: {
      fmt: fmt,
      hl: hl,
      nb: nb,
      // Picks the case named in the URL, or the first visible one, once the
      // catalog has loaded, so the inspector is never empty on a wide screen.
      boot: function () {
        if (!this.loaded() || this.pick >= 0) return;
        var want = this.want;
        var i = want ? this.cases.findIndex(function (c) { return c.id === want; }) : -1;
        if (i >= 0) {
          if (!this.visibleSet.has(i)) this.reset();
          this.pick = i;
          this.$nextTick().then(function () { scrollRow(i, false); });
        } else if (this.visible.length) {
          this.want = '';
          this.pick = this.visible[0];
        }
      },
      syncUrl: function () {
        var c = this.current();
        V.url.merge({ q: this.q, gen: this.gen, tags: this.tags.join(','), 'case': c && this.want ? c.id : '' });
      },
      loaded: function () {
        return this.cases.length > 0;
      },
      isShown: function (i) {
        return !this.loaded() || this.visibleSet.has(i);
      },
      countFor: function (gen, fallback) {
        if (!this.loaded()) return fallback;
        if (!gen) return this.textAndTags.length;
        return this.genCounts[gen] || 0;
      },
      status: function (total) {
        if (!this.loaded()) return fmt(T.lab.statusAll, { n: total });
        var n = this.visible.length;
        if (!n) return T.lab.statusNone;
        return n === this.cases.length ? fmt(T.lab.statusAll, { n: n }) : fmt(T.lab.statusSome, { n: n, total: this.cases.length });
      },
      tagList: function () {
        var list = this.sortedTags;
        if (this.allTags) return list;
        var selected = this.tags;
        return list.filter(function (t, i) { return i < TAGS_SHOWN || selected.indexOf(t.name) !== -1; });
      },
      moreTags: function () {
        return this.sortedTags.length > TAGS_SHOWN;
      },
      setGen: function (gen) {
        this.gen = this.gen === gen ? '' : gen;
      },
      toggleTag: function (tag) {
        var i = this.tags.indexOf(tag);
        this.tags = i === -1 ? this.tags.concat([tag]) : this.tags.filter(function (t) { return t !== tag; });
      },
      reset: function () {
        this.q = '';
        this.gen = '';
        this.tags = [];
      },
      current: function () {
        return this.pick >= 0 ? this.cases[this.pick] || null : null;
      },
      no: function () {
        return String(this.pick + 1).padStart(3, '0');
      },
      // A click on a row: pick it, and on a narrow screen open the sheet.
      open: function (i, fromUser) {
        this.pick = i;
        if (fromUser && this.cases[i]) this.want = this.cases[i].id;
        if (fromUser && window.matchMedia('(max-width: 1023.98px)').matches) {
          this.sheet = true;
          this.$nextTick().then(function () {
            var h = document.getElementById('insp-label');
            if (h) h.focus();
          });
        }
      },
      closeSheet: function () {
        if (!this.sheet) return;
        this.sheet = false;
        var i = this.pick;
        this.$nextTick().then(function () { scrollRow(i, true); });
      },
      // Up and Down move through the visible rows from anywhere in the grid.
      keys: function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var list = this.visible;
        if (!list.length) return;
        e.preventDefault();
        var at = list.indexOf(this.pick);
        var next = at === -1 ? 0 : e.key === 'ArrowDown' ? Math.min(list.length - 1, at + 1) : Math.max(0, at - 1);
        this.pick = list[next];
        this.want = this.cases[this.pick].id;
        scrollRow(this.pick, true);
      },
      snipKeys: function (e) {
        var self = this;
        tabKeys(e, e.currentTarget.parentElement, this.snip, function (i) { self.snip = i; });
      },
      // The value as code points, for strings.
      points: function () {
        var c = this.current();
        var body = c ? quoted(c.value) : null;
        if (body === null) return [];
        return Array.from(unescape(body)).slice(0, POINTS_SHOWN).map(function (ch) {
          var cp = ch.codePointAt(0);
          var printable = cp > 32 && cp < 127;
          return { ch: printable ? ch : NAMES[cp] || '', u: 'U+' + cp.toString(16).toUpperCase().padStart(4, '0'), esc: !printable };
        });
      },
      pointsMore: function () {
        var c = this.current();
        var body = c ? quoted(c.value) : null;
        if (body === null) return '';
        var n = Array.from(unescape(body)).length;
        return n > POINTS_SHOWN ? fmt(T.lab.morePoints, { n: n - POINTS_SHOWN }) : '';
      },
      // UTF-16 length, code points and graphemes: where string bugs live.
      stats: function () {
        var c = this.current();
        if (!c) return '';
        var body = quoted(c.value);
        if (body === null) {
          var cut = /\((\d+) chars\)$/.exec(c.value);
          return cut ? fmt(T.lab.codeUnits, { n: Number(cut[1]) }) : '';
        }
        var s = unescape(body);
        var parts = [counted(s.length, T.lab.unit, T.lab.units), counted(Array.from(s).length, T.lab.point, T.lab.pointsN)];
        if (segmenter) parts.push(counted(Array.from(segmenter.segment(s)).length, T.lab.grapheme, T.lab.graphemes));
        return parts.join(', ');
      },
      filterSnippet: function () {
        if (!this.loaded()) return '';
        var self = this;
        var visible = this.visible;
        if (!visible.length) return '// ' + T.lab.noneMatch;
        var opts = this.tags.length ? '{ tags: ' + quoteTags(this.tags) + ' }' : '';
        var gens = this.gen
          ? [this.gen]
          : this.generators.filter(function (g) { return self.genCounts[g]; });
        var source = gens.length === 1
          ? gens[0] + '(' + opts + ')'
          : '[\n' + gens.map(function (g) { return '  ...' + g + '(' + opts + '),'; }).join('\n') + '\n]';
        var setup;
        if (this.q.trim()) {
          var labels = visible.map(function (i) { return '  ' + lit(self.cases[i].label) + ','; });
          setup = '// ' + fmt(T.lab.nMatching, { n: visible.length, q: this.q.trim().replace(/[^\x20-\x7e]/g, '?') }) + '\n' +
            'const labels = new Set([\n' + labels.join('\n') + '\n]);\n' +
            'const cases = ' + source + '.filter((c) => labels.has(c.label));';
        } else {
          setup = '// ' + fmt(T.lab.nCases, { n: visible.length }) + '\nconst cases = ' + source + ';';
        }
        return testBody({ imports: 'import { ' + gens.join(', ') + " } from 'edgegoat';", setup: setup });
      },
      caseSnippet: function () {
        var c = this.current();
        if (!c) return '';
        return testBody({
          imports: 'import { pick, ' + c.generator + " } from 'edgegoat';",
          setup: 'const cases = pick(' + c.generator + '(), ' + lit(c.label) + ');',
        });
      },
    },
  });

  // ---------------------------------------------------------------- try it
  // The real library runs in a module worker (assets/try-worker.js), so DST
  // scans and slow functions never block the page; a function that hangs is
  // stopped after a few seconds by terminating the worker.
  var RUN_LIMIT = 4000;
  var SHOWN = 6;
  var DEFAULT_FN = {
    strings: '(name) => name[0].toUpperCase()',
    numbers: "(n) => '$' + n.toFixed(2)",
    dates: '(d) => d.toISOString().slice(0, 10)',
    emails: "(email) => email.split('@')[1].toLowerCase()",
    urls: '(u) => new URL(u).hostname',
    paths: '(p) => p.match(/\\.([a-z0-9]+)$/i)[1]',
    json: '(text) => Object.keys(JSON.parse(text)).length',
    arrays: '(list) => list.at(-1).toString()',
    timeZones: "(tz) => Number(new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'shortOffset' }).format(0).split('GMT')[1] || 0)",
    numericStrings: '(s) => parseInt(s, 10) * 2',
    bigints: '(n) => JSON.stringify({ id: n })',
  };
  // Zones offered first in the time zone box: the tricky ones.
  var TRICKY = ['America/New_York', 'Europe/London', 'Europe/Berlin', 'America/Sao_Paulo', 'Asia/Kolkata', 'Asia/Kathmandu', 'Australia/Lord_Howe', 'Pacific/Chatham', 'Pacific/Kiritimati', 'Pacific/Apia', 'America/St_Johns', 'Africa/Casablanca', 'Asia/Tokyo', 'UTC'];
  var ZONES = (function () {
    var all = [];
    try { all = Intl.supportedValuesOf('timeZone'); } catch (e) { /* older engine */ }
    return TRICKY.concat(all.filter(function (z) { return TRICKY.indexOf(z) === -1; }));
  })();

  var worker = null;
  var seq = 0;
  var pending = {};
  function codeError(code, detail) {
    var err = new Error(detail || code);
    err.code = code;
    return err;
  }
  function settleAll(error) {
    Object.keys(pending).forEach(function (id) {
      var p = pending[id];
      delete pending[id];
      clearTimeout(p.timer);
      p.reject(error);
    });
  }
  function stopWorker(error) {
    if (worker) worker.terminate();
    worker = null;
    settleAll(error || codeError('stopped'));
  }
  function getWorker() {
    if (worker) return worker;
    worker = new Worker(ROOT + 'assets/try-worker.js' + VERSION, { type: 'module' });
    worker.onmessage = function (e) {
      var d = e.data || {};
      var p = pending[d.id];
      if (!p) return;
      delete pending[d.id];
      clearTimeout(p.timer);
      if (d.ok) p.resolve(d);
      else p.reject(codeError(d.code || 'error', d.error));
    };
    worker.onerror = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      stopWorker(codeError('noStart'));
    };
    return worker;
  }
  function ask(msg, limit) {
    return new Promise(function (resolve, reject) {
      var id = ++seq;
      msg.id = id;
      var p = { resolve: resolve, reject: reject, timer: 0 };
      pending[id] = p;
      if (limit) {
        p.timer = setTimeout(function () { stopWorker(codeError('timeout')); }, limit);
      }
      try {
        getWorker().postMessage(msg);
      } catch (error) {
        delete pending[id];
        reject(codeError('noStart'));
      }
    });
  }
  // The catalog in the page language: the translated reasons, and the
  // fallback when module workers are missing (default options only).
  var catalog = null;
  function loadCatalog() {
    catalog = catalog || fetch('catalog.json').then(function (r) { return r.json(); });
    return catalog;
  }
  function errorText(error) {
    var c = error && error.code;
    if (c === 'timeout') return fmt(T['try'].timeout, { s: RUN_LIMIT / 1000 });
    if (c === 'parse') return fmt(T['try'].parse, { msg: error.message });
    if (c === 'notFn' || c === 'noStart') return T['try'][c];
    return error && error.message ? error.message : String(error);
  }
  function optionsText(gen, tags, zone, year) {
    var parts = [];
    if (tags.length) parts.push('tags: ' + quoteTags(tags));
    if (gen === 'dates' && zone) parts.push('zone: ' + lit(zone));
    if (gen === 'dates' && year) parts.push('year: ' + Number(year));
    return parts.length ? '{ ' + parts.join(', ') + ' }' : '';
  }
  var loadKey = 0;

  V.component('edge-try', {
    state: function () {
      return {
        gen: 'strings',
        sample: '',
        detectNote: '',
        zone: '',
        zoneOpen: false,
        zoneActive: -1,
        year: '',
        tags: [],
        baseTags: [],
        cases: [],
        whys: {},
        loading: false,
        failed: '',
        all: false,
        nonce: 0,
        src: DEFAULT_FN.strings,
        edited: false,
        results: null,
        running: false,
        runNote: '',
        T: T,
      };
    },

    watch: {
      sample: function () { this.detectSoon(); },
      zone: function () { this.loadSoon(); },
      year: function (v) {
        var clean = String(v || '').replace(/\D/g, '').slice(0, 4);
        if (clean !== String(v || '')) { this.year = clean; return; }
        if (!clean || (clean.length >= 3 && Number(clean) >= 100)) this.loadSoon();
      },
    },

    mounted: function () {
      var self = this;
      loadCatalog().then(function (data) {
        var map = {};
        (data.cases || []).forEach(function (c) { map[c.generator + '|' + c.label] = c.why; });
        self.whys = map;
      }, function () { /* offline: English reasons from the worker */ });
      this.load();
    },

    methods: {
      fmt: fmt,
      hl: hl,
      nb: nb,
      detectSoon: later(function () { this.detect(); }, 180),
      loadSoon: later(function () { this.load(); }, 260),
      options: function () {
        var year = Number(this.year);
        return { tags: this.tags.slice(), zone: String(this.zone || '').trim(), year: year >= 100 && year <= 9999 ? year : '' };
      },
      choose: function (gen, fromUser) {
        if (fromUser) this.sample = '';
        if (gen === this.gen) return;
        this.gen = gen;
        this.tags = [];
        this.baseTags = [];
        this.all = false;
        this.results = null;
        this.runNote = '';
        if (!this.edited) this.src = DEFAULT_FN[gen];
        this.load();
      },
      load: function () {
        var self = this;
        var gen = this.gen;
        var key = ++loadKey;
        this.loading = true;
        this.failed = '';
        ask({ type: 'cases', gen: gen, options: this.options() })
          .then(function (d) { return d.cases; }, function (error) {
            if (error.code === 'noStart') {
              return loadCatalog().then(function (data) {
                return data.cases.filter(function (c) { return c.generator === gen; });
              });
            }
            throw error;
          })
          .then(function (list) {
            if (key !== loadKey) return;
            self.cases = list;
            self.nonce++;
            if (!self.tags.length) self.baseTags = self.topTags(list);
            if (!list.length) self.failed = T['try'].noMatch;
          }, function (error) {
            if (key !== loadKey) return;
            // A run that hung stops the worker; ask again on a fresh one.
            if (error.code === 'timeout' || error.code === 'stopped') {
              self.loadSoon();
              return;
            }
            self.cases = [];
            self.failed = errorText(error);
          })
          .then(function () { if (key === loadKey) self.loading = false; });
      },
      detect: function () {
        var self = this;
        var text = this.sample;
        if (!text.trim()) {
          this.detectNote = '';
          return;
        }
        ask({ type: 'detect', text: text }).then(function (d) {
          if (text !== self.sample) return;
          if (!d.gen) {
            self.detectNote = T['try'].noKind;
            return;
          }
          self.detectNote = fmt(T['try'].detected, { kind: T['try'].kinds[d.gen], gen: d.gen });
          self.choose(d.gen, false);
        }, function () {
          self.detectNote = '';
        });
      },
      whyOf: function (c) {
        return this.whys[this.gen + '|' + c.label] || c.why;
      },
      // The time zone combobox.
      zoneList: function () {
        var q = String(this.zone || '').trim().toLowerCase().replace(/\s+/g, '_');
        var list = q ? ZONES.filter(function (z) { return z.toLowerCase().indexOf(q) !== -1; }) : TRICKY;
        return list.slice(0, 40);
      },
      pickZone: function (z) {
        this.zone = z;
        this.zoneOpen = false;
        this.zoneActive = -1;
      },
      zoneBlur: function () {
        var self = this;
        setTimeout(function () { self.zoneOpen = false; self.zoneActive = -1; }, 120);
      },
      zoneKeys: function (e) {
        var list = this.zoneList();
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!this.zoneOpen) { this.zoneOpen = true; this.zoneActive = 0; return; }
          var n = list.length;
          if (!n) return;
          this.zoneActive = e.key === 'ArrowDown' ? (this.zoneActive + 1) % n : (this.zoneActive - 1 + n) % n;
          var item = document.getElementById('try-zone-' + this.zoneActive);
          if (item) item.scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter') {
          if (this.zoneOpen && this.zoneActive >= 0 && list[this.zoneActive]) {
            e.preventDefault();
            this.pickZone(list[this.zoneActive]);
          }
        } else if (e.key === 'Escape') {
          if (this.zoneOpen) { e.preventDefault(); this.zoneOpen = false; this.zoneActive = -1; }
          else if (this.zone) { e.preventDefault(); this.zone = ''; }
        }
      },
      // The year spinbutton.
      stepYear: function (d) {
        var y = Number(this.year) || 2026;
        this.year = String(Math.min(9999, Math.max(100, y + d)));
      },
      yearKeys: function (e) {
        var step = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
        if (!step) return;
        e.preventDefault();
        this.stepYear(step);
      },
      topTags: function (list) {
        var counts = {};
        list.forEach(function (c) { c.tags.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
        return Object.keys(counts)
          .filter(function (t) { return counts[t] < list.length; })
          .sort(function (a, b) { return counts[b] - counts[a] || (a < b ? -1 : 1); })
          .slice(0, 7);
      },
      tagList: function () {
        var list = this.baseTags.slice();
        this.tags.forEach(function (t) { if (list.indexOf(t) === -1) list.push(t); });
        return list;
      },
      toggleTag: function (t) {
        var i = this.tags.indexOf(t);
        this.tags = i === -1 ? this.tags.concat([t]) : this.tags.filter(function (x) { return x !== t; });
        this.results = null;
        this.runNote = '';
        this.load();
      },
      countText: function () {
        var n = this.cases.length;
        if (!n && !this.failed) {
          // Still loading: show the published count for this type.
          var el = document.querySelector('.eg-type[data-gen="' + this.gen + '"] .eg-type-n');
          if (el) n = Number(el.textContent);
        }
        return cases(n);
      },
      res: function (label) {
        return this.results ? this.results[label] || null : null;
      },
      status: function (label) {
        var r = this.res(label);
        return r ? r.status : 'idle';
      },
      badge: function (label) {
        var r = this.res(label);
        if (!r) return '';
        return T['try'][r.status === 'threw' ? 'threw' : r.status === 'odd' ? 'odd' : 'ok'];
      },
      noteOf: function (r) {
        if (!r || !r.note) return '';
        if (r.note.indexOf('oddText:') === 0) return fmt(T['try'].oddText, { word: r.note.slice(8) });
        return T['try'][r.note] || r.note;
      },
      // Problems first once a run is done, so the interesting cases are on top.
      shown: function () {
        var list = this.cases;
        if (this.results) {
          var rank = { threw: 0, odd: 1, ok: 2, idle: 3 };
          var self = this;
          list = list.slice().sort(function (a, b) { return rank[self.status(a.label)] - rank[self.status(b.label)]; });
        }
        return this.all ? list : list.slice(0, SHOWN);
      },
      fallen: function () {
        var map = this.results;
        if (!map) return 0;
        return Object.keys(map).filter(function (k) { return map[k].status === 'threw'; }).length;
      },
      netText: function () {
        if (!this.results) return T['try'].netEmpty;
        var n = this.fallen();
        if (!n) return fmt(T['try'].allPassed, { n: Object.keys(this.results).length });
        return T['try'].netCaught + ': ' + n;
      },
      resetSrc: function () {
        this.src = DEFAULT_FN[this.gen];
        this.edited = false;
        this.results = null;
        this.runNote = '';
      },
      run: function () {
        var self = this;
        if (this.running) return;
        this.running = true;
        this.runNote = '';
        ask({ type: 'run', gen: this.gen, options: this.options(), src: this.src }, RUN_LIMIT)
          .then(function (d) {
            var map = {};
            d.results.forEach(function (r) { map[r.label] = r; });
            self.results = map;
            self.all = false;
            self.nonce++;
            if (self.fallen()) document.dispatchEvent(new CustomEvent('edge:fall'));
          }, function (error) {
            self.results = null;
            self.runNote = errorText(error);
          })
          .then(function () { self.running = false; });
      },
      summary: function () {
        if (this.runNote) return this.runNote;
        if (!this.results) return '';
        var threw = 0;
        var odd = 0;
        var total = 0;
        var map = this.results;
        Object.keys(map).forEach(function (k) {
          total++;
          if (map[k].status === 'threw') threw++;
          else if (map[k].status === 'odd') odd++;
        });
        if (!threw && !odd) return fmt(T['try'].allPassed, { n: total });
        var parts = [];
        if (threw) parts.push(fmt(T['try'].threwN, { n: threw }));
        if (odd) parts.push(fmt(T['try'].oddN, { n: odd }));
        return fmt(T['try'].outOf, { parts: parts.join(T['try'].and), n: total });
      },
      snippet: function () {
        var opts = optionsText(this.gen, this.tags, String(this.zone || '').trim(), this.options().year);
        var fn = String(this.src || '').trim().replace(/[^\x20-\x7e\n]/g, '?') || '(value) => value';
        return [
          "import { test, expect } from 'vitest';",
          'import { ' + this.gen + " } from 'edgegoat';",
          '',
          'const myFunction = ' + fn + ';',
          '',
          'test.each(' + this.gen + '(' + opts + "))('$label', ({ value }) => {",
          '  expect(() => myFunction(value)).not.toThrow();',
          '});',
        ].join('\n');
      },
    },
  });

  // ---------------------------------------------------------------- tabs
  V.component('eg-tabs', {
    state: function () { return { tab: 0 }; },
    methods: {
      keys: function (e) {
        var self = this;
        tabKeys(e, e.currentTarget, this.tab, function (i) { self.tab = i; });
      },
    },
  });

  // ---------------------------------------------------------------- language menu
  V.component('eg-menu', {
    state: function () { return { open: false }; },
    mounted: function () {
      var self = this;
      var el = this.$el;
      document.addEventListener('click', function (e) {
        if (self.open && el && !el.contains(e.target)) self.open = false;
      });
      el.addEventListener('focusout', function (e) {
        if (self.open && e.relatedTarget && !el.contains(e.relatedTarget)) self.open = false;
      });
      // Remember a language picked by hand, so the home page stops guessing.
      el.addEventListener('click', function (e) {
        var a = e.target instanceof Element ? e.target.closest('a[data-lang]') : null;
        if (!a) return;
        try { localStorage.setItem('edgegoat:lang', a.getAttribute('data-lang')); } catch (err) { /* storage blocked */ }
      });
    },
    methods: {
      items: function () {
        return [].slice.call(this.$el.querySelectorAll('[role=menuitem]'));
      },
      focusItem: function (i) {
        var self = this;
        this.$nextTick().then(function () {
          var list = self.items();
          if (!list.length) return;
          if (i < 0) i = list.findIndex(function (a) { return a.getAttribute('aria-current'); });
          list[Math.max(0, Math.min(list.length - 1, i))].focus();
        });
      },
      toggle: function () {
        this.open = !this.open;
      },
      btnKeys: function (e) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.open = true;
          this.focusItem(e.key === 'ArrowDown' ? 0 : -1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.open = true;
          this.focusItem(99);
        } else if (e.key === 'Escape') {
          this.open = false;
        }
      },
      listKeys: function (e) {
        var list = this.items();
        var at = list.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); list[(at + 1) % list.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(at - 1 + list.length) % list.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
        else if (e.key === 'Escape' || e.key === 'Tab') {
          this.open = false;
          if (e.key === 'Escape') {
            e.preventDefault();
            var b = this.$el.querySelector('.eg-lang-btn');
            if (b) b.focus();
          }
        }
      },
    },
  });

  // ---------------------------------------------------------------- balance
  // Ledge leans against the pointer over the big top, springs back when it
  // leaves, and wobbles when a case falls into the net. With the scene
  // focused, the left and right arrows tip the wire. Off with reduced motion.
  function balance() {
    var svg = document.querySelector('svg[data-balance]');
    var tilt = svg && svg.querySelector('.eg-tilt');
    if (!tilt || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var target = 0;
    var angle = 0;
    var speed = 0;
    var raf = 0;
    function live() {
      if (!svg.classList.contains('is-live')) svg.classList.add('is-live');
      if (!raf) raf = requestAnimationFrame(step);
    }
    function step() {
      // A damped spring: the goat overshoots a little, then settles.
      speed = (speed + (target - angle) * 0.06) * 0.86;
      angle += speed;
      tilt.style.setProperty('--tilt', angle.toFixed(2) + 'deg');
      if (Math.abs(target - angle) < 0.02 && Math.abs(speed) < 0.02) { raf = 0; return; }
      raf = requestAnimationFrame(step);
    }
    svg.addEventListener('pointermove', function (e) {
      var box = svg.getBoundingClientRect();
      var x = (e.clientX - box.left) / box.width - 0.5;
      target = Math.max(-9, Math.min(9, -x * 18));
      live();
    });
    svg.addEventListener('pointerleave', function () { target = 0; live(); });
    svg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') target = Math.max(-12, target - 4);
      else if (e.key === 'ArrowRight') target = Math.min(12, target + 4);
      else if (e.key === 'Home' || e.key === 'Escape') target = 0;
      else return;
      e.preventDefault();
      live();
    });
    svg.addEventListener('blur', function () { target = 0; live(); });
    document.addEventListener('edge:fall', function () {
      speed += 4;
      live();
    });
  }

  // ---------------------------------------------------------------- reveal
  // Sections fade in as they scroll into view. Only with motion allowed, and
  // only once JavaScript runs, so nothing is ever hidden without it.
  function reveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('can-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.eg-reveal').forEach(function (el) { io.observe(el); });
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  ready(balance);
  ready(reveal);

  // ---------------------------------------------------------------- page wiring
  function openPalette() {
    var d = document.getElementById('palette');
    if (!d) return;
    var cmd = d.querySelector('.command-palette');
    if (cmd && cmd.monsoon && cmd.monsoon.command) cmd.monsoon.command.open();
    else if (!d.open) d.showModal();
  }

  document.addEventListener('click', function (e) {
    var t = e.target instanceof Element ? e.target : e.target.parentElement;
    if (!t) return;
    if (t.closest('[data-open-palette]')) {
      e.preventDefault();
      openPalette();
      return;
    }
    // The burger menu closes after a link is followed.
    var burger = t.closest('.eg-burger');
    if (burger && t.closest('a')) burger.removeAttribute('open');
    var item = t.closest('#palette .command-palette-item');
    if (!item) return;
    if (item.dataset.action === 'theme') {
      var b = document.querySelector('.eg-theme');
      if (b) b.click();
      else if (window.V && V.theme) V.theme.toggle();
      return;
    }
    // On the home page, generator and tag entries filter the catalog in place.
    if (document.getElementById('cases') && (item.dataset.gen || item.dataset.tag)) {
      e.preventDefault();
      var d = document.getElementById('palette');
      if (d && d.open) d.close();
      document.dispatchEvent(new CustomEvent('edge:filter', { detail: { gen: item.dataset.gen, tag: item.dataset.tag } }));
    }
  });

  // "/" focuses the catalog search, like most data tools.
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var el = document.activeElement;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    var q = document.getElementById('q');
    if (!q) return;
    e.preventDefault();
    q.focus();
    q.select();
  });
})();
