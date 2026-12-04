# edgegoat site: design note

## Direction: the high wire show

Every edge case is an act on the high wire. The page is a vintage circus
bill from the age of chromolithograph posters: wood type headlines, ribbon
banners, star bursts, a striped big top and a ring of marquee bulbs. Ledge
the mountain goat is the funambulist. He walks a wire strung across the top
of the tent, a balancing pole in his hooves, and below him hangs the safety
net. The net is your test suite: the whole point of edgegoat is that the
fall happens in the net and not in production.

- The try it demo is the act itself: pick a data type (the act on the bill),
  watch its edge cases come out as performers, then run your own function.
  Cases that throw drop into the net, the ones that pass take a bow.
- The catalog lab is the printed program: a rail of acts, a playbill table of
  every case and an inspector printed as an admission ticket with a stub.
- The quick start is the rehearsal sheet, the bugs found upstream are the
  hall of fame of falls that were caught, the guides are posters on the
  wall, the FAQ is the ringmaster answering the crowd.
- Dark mode is the same big top at night: the canvas goes deep plum, the
  posters are lit by spotlight cones and the marquee bulbs glow.

## Type

- Display: Ultra, a fat slab wood type face with the weight of a poster
  headline. Used large, tracked tight, never for long text.
- Text: Manrope (variable), a calm grotesk that keeps long explanations
  readable next to the loud headlines.
- Code and case values: Victor Mono (variable), whose narrow, slightly
  handwritten italics read like the small print on a ticket.
- Japanese headings: Kaisei Decol, a decorative Mincho with poster manners;
  Japanese text falls back to the system Gothic. Kaisei Decol is subset at
  build time to the characters the Japanese pages use.

All fonts are self hosted from docs/fonts (scripts/fonts.mjs copies them from
the @fontsource packages), so the site makes no font requests to anyone.

## Palette

| role | light (poster canvas) | dark (big top at night) |
| --- | --- | --- |
| canvas | #f5ead3 | #160d1b |
| canvas, raised | #fbf4e4 | #22152a |
| ink | #26172e (ringmaster plum) | #f6ecd8 |
| ink, soft | #5b4a5e | #c3b2c4 |
| big top carmine | #c8264b | #ff6b86 |
| peacock | #0f6f83 | #5cc8db |
| sawdust gold | #e8b13a | #ffd36b |
| spotlight | #fff3cf | #ffe6a0 |

Stripes alternate carmine and canvas; paper gets a light halftone and
lithograph grain from an SVG turbulence filter. No gradients on text.

## Grid and layout

A 12 column grid inside 76rem. Sections are bills pasted on the tent wall:
a heavy plum rule frame with cut corners, a ribbon banner as the eyebrow and
a numbered act plate ("Act I", "Act II"...). No bento grid, no row of three
equal cards: acts read down the bill, the hall of fame is a wall of
handbills of different widths, guides are tall posters.

## Hero

The headline is a poster set in wood type with one word on a ribbon. To the
side, the big top cross section: striped tent canvas, two king poles, the
wire across the top with Ledge balancing on it, his pole tipped with -0 and
NaN, spotlights, marquee bulbs and the safety net below with cases already
caught in it. Directly under the headline: the act (the try it demo).

## Motion

- The goat keeps his balance against the pointer: move the pointer across
  the hero and he leans the other way, with a spring settling back. Arrow
  keys work too once the scene has focus, and nothing moves with reduced
  motion.
- The marquee bulbs chase around a frame on hover and focus.
- In the act, failing cases tumble into the net with a short drop, passing
  ones settle on the wire. Sections are pasted on the wall as they scroll
  into view (a short unroll), all off under prefers-reduced-motion.

## Signature interactions

1. Balance: the goat counterweighs the pointer.
2. The fall into the net: the try it demo makes broken cases fall.
3. Ticket inspector: picking a case in the program prints its admission
   ticket with the code points, the reason and a test ready to paste.

## Controls

No native look anywhere. The type picker is a set of toggle tickets, the
zone field is a combobox with a listbox, the year is a spin button with
custom steppers, snippet and package manager switches are ARIA tabs, the
language and theme switchers are custom buttons, scrollbars are drawn in the
palette. Text fields stay real inputs, fully restyled.
