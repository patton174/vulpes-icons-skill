// bell: animated from Tabler Icons "bell" (MIT).
// Story — it rings: the bell tips back, then swings right and left in shrinking arcs from its top knob; the clapper
// lags behind, swinging against the bell; at each of the first two swings a sound wave (the arcs of Tabler's own
// "bell-ringing") is drawn on that side and taken back.
import { svg, herm } from 'vulpes-icons/kit'

export default {
  name: 'bell',
  source: { library: 'tabler', name: 'bell' },
  svg: svg([
    {
      p: 'bell',
      o: [12, 3],
      el: '<path d="M10 5a2 2 0 0 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"/>',
      kids: [{ p: 'clapper', o: [12, 3], el: '<path d="M9 17v1a3 3 0 0 0 6 0v-1"/>' }]
    },
    // sound waves: only during the click (not drawn at rest)
    { p: 'waveR', path: 'M21 6.727a11.05 11.05 0 0 0 -2.794 -3.727', len: true, rest0: true },
    { p: 'waveL', path: 'M3 6.727a11.05 11.05 0 0 1 2.792 -3.727', len: true, rest0: true }
  ]),
  // hover: the click's opening in small — tip back, one swing right, back, rest
  hover: [
    { p: 'bell', prop: 'rotate', k: [[0, 0], [5, -4], [12, 12], [18, -4], [24, 0]] },
    { p: 'clapper', prop: 'rotate', k: [[0, 0], [6, 3], [13, -8], [19, 5], [25, 0]] }
  ],
  click: [
    // tip back (eased key, so a hover in progress blends in), then shrinking swings with continuous speed
    { p: 'bell', prop: 'rotate', k: [[0, 0], ...herm([[6, -6, 0], [13, 22, 0], [20, -17, 0], [27, 11, 0], [33, -6, 0], [38, 3, 0], [44, 0, 0]])] },
    // the clapper lags ~2 frames and swings against the bell
    { p: 'clapper', prop: 'rotate', k: [[0, 0], ...herm([[8, 5, 0], [15, -14, 0], [22, 12, 0], [29, -8, 0], [35, 4, 0], [41, -1.5, 0], [47, 0, 0]])] },
    { p: 'waveR', prop: 'draw', k: [[0, 0], [9, 0], [15, 100], [22, 100], [28, 0]] },
    { p: 'waveL', prop: 'draw', k: [[0, 0], [16, 0], [22, 100], [29, 100], [35, 0]] }
  ]
}
