# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.1] - 2026-12-04

### Fixed

- `dates({ year })` checks the year. A string such as `'2027'` used to hang forever while
  scanning for DST instants, `NaN` failed with an unrelated error, a fractional year was
  accepted and years 0 to 99 turned into 1900 to 1999. The year must now be a whole number
  from 100 to 9999, and anything else throws a `RangeError` that names the value.
- Time zone names are matched in any letter case. `withTimeZone('asia/kathmandu', fn)` used
  to run `fn` in a zone Node.js did not recognize (so in UTC), and `dates({ zone })` gave the
  cases a lower case zone. Both now use the canonical name, such as `Asia/Kathmandu`; an
  unknown zone still throws a `RangeError`.

### Changed

- The website is redesigned as a high wire show (Ledge on the wire, your tests as the
  safety net) and is now available in English, Portuguese, Spanish and Japanese, with a
  language menu, hreflang links and one `catalog.json` per language with the reasons
  translated. Fonts are self hosted, icons come from glyphfox, and every control (type
  picker, time zone box, year stepper, tabs, menus) is a custom accessible component.
- In the try it demo, cases that throw drop into the net and the result messages are
  translated. The case inspector prints a ticket with the value as code points.
- The README is available in Spanish and Japanese, and all four READMEs link each other.
- CI uses actions/checkout and actions/setup-node v7, tests on Node.js 24 as well, and
  fails when a translation of the site or the README is missing a string
  (`npm run check:i18n`).

## [1.1.0] - 2026-10-17

### Added

- `generatorFor(sample)` names the generator for a kind of value: `Date`, number, bigint,
  array, and strings by shape (JSON text, URL, email, IANA time zone, numeric string, path,
  plain text). Returns `undefined` when there is none.
- `casesFor(sample, options?)` returns the edge cases for inputs like `sample`, so
  `test.each(casesFor(user.email))` works without knowing the generator name.
- `pick(cases, ...labels)` keeps the named cases in order and throws on a missing label,
  so a typo never runs zero cases.
- `values(cases)` returns just the values, for loops and property based testing.

### Changed

- The documentation site is rebuilt with Monsoon and Voodoo.js 1.0.0. The home page is the
  catalog explorer: a generator rail with live counts, a searchable grid of every case and an
  inspector with the code points, the reason it breaks code and a ready `test.each`.
- A try it demo at the top of the site: pick a generator or paste a value from your code and
  see its edge cases, computed by the real library in a worker.
- Seasonal themes on the site, with Ledge in costume for each season.
- The site keeps four guides with plain titles, and both READMEs are shorter.
- Shorter package description and keywords.
- "More from kwy404" lists the newest projects.

## [1.0.0] - 2026-10-13

### Changed

- First stable release. The public API is now covered by semantic versioning: breaking changes only in a new major version.

## [0.1.1] - 2026-10-12

### Changed

- The Portuguese README moved to `i18n/README.pt-BR.md`, so the npm page shows the
  English README only. The package now ships a single README.
- README images and links use absolute URLs, so they render on npmjs.com.
- README badges for npm downloads per month and in total, and a "More from kwy404" section.
- Documentation site redesign: Voodoo.js for the interactive parts (catalog search, generator
  and tag filters, case details, install tabs, theme toggle, copy buttons, FAQ) and
  build time syntax highlighting with Shiki in VS Code Light+ and Dark+ colors.

No changes to the library API or to the cases.

## [0.1.0] - 2026-10-12

### Added

- Generators that return labeled cases (`{ label, value, why, tags }`) ready for `test.each`:
  `dates()`, `timeZones()`, `strings()`, `numbers()`, `numericStrings()`, `bigints()`,
  `urls()`, `emails()`, `paths()`, `json()` and `arrays()`.
- DST gap and overlap instants computed from `Intl` for any IANA zone, with a curated
  default set (America/New_York, America/Sao_Paulo 2018, Europe/London,
  Australia/Lord_Howe, Asia/Kathmandu, Pacific/Kiritimati, Pacific/Pago_Pago).
- Filtering by `tags` and `exclude`, plus `zone` and `year` options for `dates()`.
- Helpers: `withTimeZone()`, `withFrozenTime()`, `check()` and `assertNoThrow()`.
- ESM and CommonJS builds with type declarations, zero runtime dependencies.

[1.1.1]: https://github.com/kwy404/edgegoat/releases/tag/v1.1.1
[1.1.0]: https://github.com/kwy404/edgegoat/releases/tag/v1.1.0
[1.0.0]: https://github.com/kwy404/edgegoat/releases/tag/v1.0.0
[0.1.1]: https://github.com/kwy404/edgegoat/releases/tag/v0.1.1
[0.1.0]: https://github.com/kwy404/edgegoat/releases/tag/v0.1.0
