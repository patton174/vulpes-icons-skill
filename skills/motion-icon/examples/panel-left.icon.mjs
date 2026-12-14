// panel-left ("collapse the sidebar"): animated from Lucide "panel-left" (ISC).
// Story — the divider winds up to the right, then slides all the way left and hits the frame (the frame bulges out
// from the hit), bounces back a touch, rests; then slides home, overshoots and settles.
import { svg } from 'vulpes-icons/kit'

export default {
  name: 'panel-left',
  source: { library: 'lucide', name: 'panel-left' },
  svg: svg([
    // the frame scales around its right edge, so the left edge is the one that gets pushed out
    { p: 'frame', o: [21, 12], el: '<rect width="18" height="18" x="3" y="3" rx="2"/>' },
    { p: 'bar', o: [9, 12], el: '<path d="M9 3v18"/>' }
  ]),
  // frame 16: the bar hits the frame and stops dead — on purpose, so it is exempt from the hard-stop check
  impact: [16],
  // hover: a small slide in the click's direction (left), back with a little overshoot
  hover: [{ p: 'bar', prop: 'x', k: [[0, 0], [9, -2.8], [16, 0.6], [22, 0]] }],
  click: [
    // wind up → accelerate into the left edge (−5.4, the hit) → bounce → hold → slide home, overshoot, settle
    { p: 'bar', prop: 'x', k: [[0, 0], [6, 0.9, 'in'], [16, -5.4], [20, -4.7], [26, -4.9], [37, 0.9], [43, -0.25], [48, 0]] },
    // the hit: two linear frames (fast from the first moment), then a slow recovery
    { p: 'frame', prop: 'scale', k: [[0, [1, 1]], [16, [1, 1], 'lin'], [18, [1.045, 0.975]], [24, [0.99, 1.008]], [30, [1, 1]]] }
  ]
}
