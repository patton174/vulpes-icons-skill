// settings: animated from Lucide "settings" (ISC).
// Story — tighten and spin: the gear twists back and gets pressed small, then whips round a full turn with an
// overshoot (a full turn looks the same as rest), growing while it spins; the hub pulses against it like a loaded axle.
import { svg, herm } from 'vulpes-icons/kit'

export default {
  name: 'settings',
  source: { library: 'lucide', name: 'settings' },
  svg: svg([
    {
      p: 'gear',
      o: [12, 12],
      el: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/>'
    },
    { p: 'hub', o: [12, 12], el: '<circle cx="12" cy="12" r="3"/>' }
  ]),
  // six teeth: turned by any multiple of 60° the gear looks exactly like rest (hover may end at 60°, click at 360°)
  sym: { gear: 60 },
  hover: [
    // twist back softly (ease in-out from rest, not "out": that would leap), then one tooth forward with an overshoot
    { p: 'gear', prop: 'rotate', k: [[0, 0], [5, -10], [18, 72], [23, 56], [27, 60]] },
    { p: 'hub', prop: 'scale', k: [[0, 100], [6, 130], [14, 85], [22, 100]] }
  ],
  click: [
    // twist back to rest (an ordinary eased key, so a hover in progress hands over gently), then herm samples every
    // frame from [frame, angle, degrees per frame]: speed is continuous — 7 frames to reach 22°/frame, then a long
    // deceleration past 360° to 372°, back to 354°, 362°, settle at 360°
    { p: 'gear', prop: 'rotate', k: [[0, 0], ...herm([[9, -28, 0], [16, 60, 22], [34, 372, 0], [42, 354, 0], [48, 362, 0], [53, 360, 0]])] },
    { p: 'gear', prop: 'scale', k: [[0, 100], [9, 86], [24, 114], [38, 104], [46, 98], [54, 100]] },
    { p: 'hub', prop: 'scale', k: [[0, 100], [9, 145], [22, 60], [36, 125], [44, 92], [52, 100]] }
  ]
}
