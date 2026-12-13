// arrow-up ("send"): animated from Lucide "arrow-up" (ISC).
// Story — send it off: the arrow crouches (shaft shortens, head spreads), shoots up trailing a long tail and fades out
// past the top, then rises back in from below, overshoots a little and lands with the head squashed.
import { svg } from 'vulpes-icons/kit'

// the head and shaft are redrawn every key (d morph): same commands, only numbers change
const HEAD = (w = 7, top = 5) => `M${12 - w} ${top + 7}L12 ${top}L${12 + w} ${top + 7}`
const SHAFT = (tail = 19, top = 5) => `M12 ${tail}L12 ${top}`

export default {
  name: 'arrow-up',
  source: { library: 'lucide', name: 'arrow-up' },
  svg: svg([
    {
      p: 'arrow',
      o: [12, 12],
      kids: [
        { p: 'head', path: HEAD() },
        { p: 'shaft', path: SHAFT() }
      ]
    }
  ]),
  // hover: the click's opening move in small — a hop up (ease out of rest is fine here: it starts slow enough)
  hover: [
    { p: 'arrow', prop: 'y', k: [[0, 0, 'out'], [8, -3.2], [15, 0.8], [20, 0]] },
    { p: 'head', prop: 'd', k: [[0, HEAD()], [8, HEAD(6, 4.5)], [15, HEAD(7.6, 5.3)], [20, HEAD()]] },
    { p: 'shaft', prop: 'd', k: [[0, SHAFT()], [8, SHAFT(20.5)], [15, SHAFT(18.6)], [20, SHAFT()]] }
  ],
  click: [
    // crouch (9 f, accelerating) → shoot to −13 → jump to +13 while invisible → rise, overshoot, settle
    { p: 'arrow', prop: 'y', k: [[0, 0], [9, 3.4, 'in'], [20, -13], [21, 13, 'out'], [36, -2.6], [41, 0.9], [46, -0.3], [50, 0]] },
    // fade out at the top, back in from below (the jump at frame 20–21 happens while it is invisible)
    { p: 'arrow', prop: 'opacity', k: [[0, 1], [15, 1], [20, 0], [22, 0], [28, 1], [50, 1]] },
    { p: 'head', prop: 'd', k: [[0, HEAD()], [9, HEAD(8.4, 6.5)], [17, HEAD(5.4, 4.2)], [28, HEAD(6, 4.6)], [37, HEAD(8, 5.8)], [44, HEAD()]] },
    { p: 'shaft', prop: 'd', k: [[0, SHAFT()], [9, SHAFT(17.5, 6.5)], [17, SHAFT(25, 4.2)], [28, SHAFT(22, 4.6)], [37, SHAFT(18.4, 5.8)], [44, SHAFT()]] }
  ]
}
