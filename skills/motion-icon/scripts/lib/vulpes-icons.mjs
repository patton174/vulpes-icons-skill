// ../vulpes-icons/packages/core/dist/kit.js
var part = (p) => {
  if (p.path) {
    const extra = (p.len ? ' pathLength="1"' : "") + (p.rest0 ? ' stroke-dasharray="0 2" stroke-opacity="0"' : "");
    return `<path data-p="${p.p}" d="${p.path}"${extra}/>`;
  }
  const o = p.o ?? [12, 12];
  return `<g data-p="${p.p}" style="transform-box:view-box;transform-origin:${o[0]}px ${o[1]}px"${p.hidden ? ' opacity="0"' : ""}>${p.el ?? ""}${(p.kids ?? []).map(part).join("")}</g>`;
};
var svg = (parts) => parts.map(part).join("");
var stagger = (ps, prop, k, gap, from = 0) => ps.map((p, i) => ({ p, prop, k, delay: from + i * gap }));
var H = (x0, y, x1) => `M${x0} ${y}L${x1} ${y}`;
var r3 = (v) => Math.round(v * 1e3) / 1e3;
function herm(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [f0, p0, v0] = pts[i];
    const [f1, p1, v1] = pts[i + 1];
    const h = f1 - f0;
    for (let f = f0; f < f1; f++) {
      const t = (f - f0) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([f, r3((2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * v0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * h * v1), "lin"]);
    }
  }
  const last = pts[pts.length - 1];
  out.push([last[0], last[1], "lin"]);
  return out;
}
function herm2(pts) {
  const a = herm(pts.map(([f, v, d]) => [f, v[0], d[0]]));
  const b = herm(pts.map(([f, v, d]) => [f, v[1], d[1]]));
  return a.map(([f, x], i) => [f, [x, b[i][1]], "lin"]);
}
var turn = (pts) => herm(pts).map(([f, th]) => [f, [r3(Math.cos(th * Math.PI / 180)), 1], "lin"]);

// ../vulpes-icons/packages/core/dist/path.js
var ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
function parsePath(d) {
  const out = [];
  let i = 0;
  const n = d.length;
  const skip = () => {
    while (i < n && /[\s,]/.test(d[i]))
      i++;
  };
  const num2 = () => {
    skip();
    const m = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(d.slice(i));
    if (!m)
      throw new Error(`bad path data near "${d.slice(i, i + 12)}"`);
    i += m[0].length;
    return Number(m[0]);
  };
  const flag = () => {
    skip();
    const ch = d[i++];
    if (ch !== "0" && ch !== "1")
      throw new Error(`bad arc flag near "${d.slice(i - 1, i + 11)}"`);
    return Number(ch);
  };
  let cmd = "";
  while (true) {
    skip();
    if (i >= n)
      break;
    if (/[a-zA-Z]/.test(d[i]))
      cmd = d[i++];
    else if (!cmd)
      throw new Error("path data must start with a command");
    const lc = cmd.toLowerCase();
    if (!(lc in ARGS))
      throw new Error(`unknown path command "${cmd}"`);
    if (lc === "z") {
      out.push({ c: cmd, v: [] });
      continue;
    }
    const v = [];
    for (let a = 0; a < ARGS[lc]; a++)
      v.push(lc === "a" && (a === 3 || a === 4) ? flag() : num2());
    out.push({ c: cmd, v });
    if (cmd === "m")
      cmd = "l";
    else if (cmd === "M")
      cmd = "L";
  }
  return out;
}
function absSegs(segs) {
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  return segs.map(({ c, v }) => {
    const rel = c !== c.toUpperCase();
    const C = c.toUpperCase();
    const w = v.slice();
    if (rel) {
      if (C === "H")
        w[0] += x;
      else if (C === "V")
        w[0] += y;
      else if (C === "A") {
        w[5] += x;
        w[6] += y;
      } else
        for (let k = 0; k < w.length; k += 2)
          w[k] += x, w[k + 1] += y;
    }
    if (C === "Z")
      x = sx, y = sy;
    else if (C === "H")
      x = w[0];
    else if (C === "V")
      y = w[0];
    else {
      x = w[w.length - 2];
      y = w[w.length - 1];
      if (C === "M")
        sx = x, sy = y;
    }
    return { c: C, v: w };
  });
}
var fmt = (v) => String(+v.toFixed(4));
var serialize = (segs) => segs.map(({ c, v }) => c + v.map(fmt).join(" ")).join("");
var ABS = /* @__PURE__ */ new Map();
function absolutize(d) {
  let r = ABS.get(d);
  if (r === void 0) {
    r = serialize(absSegs(parsePath(d)));
    ABS.set(d, r);
  }
  return r;
}
var attr = (a, k, dflt = 0) => a[k] === void 0 ? dflt : parseFloat(a[k]);
function shapeToPath(tag, a) {
  switch (tag) {
    case "path":
      return a.d ?? null;
    case "circle":
    case "ellipse": {
      const cx = attr(a, "cx");
      const cy = attr(a, "cy");
      const rx = tag === "circle" ? attr(a, "r") : attr(a, "rx");
      const ry = tag === "circle" ? rx : attr(a, "ry");
      return `M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}Z`;
    }
    case "line":
      return `M${attr(a, "x1")} ${attr(a, "y1")}L${attr(a, "x2")} ${attr(a, "y2")}`;
    case "polyline":
    case "polygon": {
      const p = (a.points ?? "").trim().split(/[\s,]+/).map(Number);
      if (p.length < 2)
        return null;
      let s = `M${p[0]} ${p[1]}`;
      for (let k = 2; k + 1 < p.length; k += 2)
        s += `L${p[k]} ${p[k + 1]}`;
      return tag === "polygon" ? s + "Z" : s;
    }
    case "rect": {
      const x = attr(a, "x");
      const y = attr(a, "y");
      const w = attr(a, "width");
      const h = attr(a, "height");
      let rx = a.rx !== void 0 ? attr(a, "rx") : a.ry !== void 0 ? attr(a, "ry") : 0;
      let ry = a.ry !== void 0 ? attr(a, "ry") : rx;
      rx = Math.min(rx, w / 2);
      ry = Math.min(ry, h / 2);
      if (!rx || !ry)
        return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
    }
  }
  return null;
}
var STEPS = 24;
function arcPoints(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
  if (!rx || !ry)
    return [[x2, y2]];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const c = Math.cos(phi * Math.PI / 180);
  const s = Math.sin(phi * Math.PI / 180);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const x1p = c * dx + s * dy;
  const y1p = -s * dx + c * dy;
  const lam = x1p * x1p / (rx * rx) + y1p * y1p / (ry * ry);
  if (lam > 1)
    rx *= Math.sqrt(lam), ry *= Math.sqrt(lam);
  const num2 = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const co = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num2 / den));
  const cxp = co * rx * y1p / ry;
  const cyp = -co * ry * x1p / rx;
  const cx = c * cxp - s * cyp + (x1 + x2) / 2;
  const cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!fs && dt > 0)
    dt -= 2 * Math.PI;
  if (fs && dt < 0)
    dt += 2 * Math.PI;
  const k = Math.max(4, Math.ceil(Math.abs(dt) / (Math.PI / 2) * STEPS));
  const out = [];
  for (let j = 1; j <= k; j++) {
    const t = t1 + dt * j / k;
    out.push([c * rx * Math.cos(t) - s * ry * Math.sin(t) + cx, s * rx * Math.cos(t) + c * ry * Math.sin(t) + cy]);
  }
  out[out.length - 1] = [x2, y2];
  return out;
}
function walkPath(d) {
  const segs = absSegs(parsePath(d));
  const pts = [];
  const jump = [];
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let pc = null;
  let pq = null;
  const add = (p, isJump = false) => {
    pts.push(p);
    jump.push(isJump);
  };
  for (const { c, v } of segs) {
    let nc = null;
    let nq = null;
    if (c === "M") {
      add([v[0], v[1]], pts.length > 0);
      [x, y] = [v[0], v[1]];
      [sx, sy] = [x, y];
    } else if (c === "L" || c === "H" || c === "V" || c === "Z") {
      const nx = c === "L" ? v[0] : c === "H" ? v[0] : c === "Z" ? sx : x;
      const ny = c === "L" ? v[1] : c === "V" ? v[0] : c === "Z" ? sy : y;
      if (!pts.length)
        add([x, y]);
      add([nx, ny]);
      [x, y] = [nx, ny];
    } else if (c === "C" || c === "S") {
      const c1 = c === "C" ? [v[0], v[1]] : pc ? [2 * x - pc[0], 2 * y - pc[1]] : [x, y];
      const c2 = c === "C" ? [v[2], v[3]] : [v[0], v[1]];
      const e = c === "C" ? [v[4], v[5]] : [v[2], v[3]];
      if (!pts.length)
        add([x, y]);
      for (let j = 1; j <= STEPS; j++) {
        const t = j / STEPS;
        const u = 1 - t;
        add([u * u * u * x + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * e[0], u * u * u * y + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * e[1]]);
      }
      nc = c2;
      [x, y] = e;
    } else if (c === "Q" || c === "T") {
      const q = c === "Q" ? [v[0], v[1]] : pq ? [2 * x - pq[0], 2 * y - pq[1]] : [x, y];
      const e = c === "Q" ? [v[2], v[3]] : [v[0], v[1]];
      if (!pts.length)
        add([x, y]);
      for (let j = 1; j <= STEPS; j++) {
        const t = j / STEPS;
        const u = 1 - t;
        add([u * u * x + 2 * u * t * q[0] + t * t * e[0], u * u * y + 2 * u * t * q[1] + t * t * e[1]]);
      }
      nq = q;
      [x, y] = e;
    } else if (c === "A") {
      if (!pts.length)
        add([x, y]);
      for (const p of arcPoints(x, y, v[0], v[1], v[2], v[3], v[4], v[5], v[6]))
        add(p);
      [x, y] = [v[5], v[6]];
    }
    pc = nc;
    pq = nq;
  }
  const acc = [];
  let total = 0;
  pts.forEach((p, k) => {
    if (k > 0 && !jump[k])
      total += Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]);
    acc.push(total);
  });
  return { pts, acc, jump, total };
}
function pointAt(w, frac) {
  if (!w.pts.length)
    return [0, 0];
  const L = Math.max(0, Math.min(1, frac)) * w.total;
  let lo = 0;
  let hi = w.acc.length - 1;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (w.acc[mid] < L)
      lo = mid + 1;
    else
      hi = mid;
  }
  if (lo === 0)
    return w.pts[0];
  const a = w.acc[lo - 1];
  const b = w.acc[lo];
  if (w.jump[lo] || b === a)
    return w.pts[lo - 1];
  const t = (L - a) / (b - a);
  const p = w.pts[lo - 1];
  const q = w.pts[lo];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}

// ../vulpes-icons/packages/core/dist/plan.js
var FPS = 60;
var FRAME_MS = 1e3 / FPS;
var BLEND = 10;
var BEZ = { io: [0.3, 0, 0.7, 1], out: [0.15, 0, 0.25, 1], in: [0.6, 0, 0.85, 0.4] };
var EASES = { io: "cubic-bezier(.3,0,.7,1)", out: "cubic-bezier(.15,0,.25,1)", in: "cubic-bezier(.6,0,.85,.4)", lin: "linear" };
var spanOf = (tracks) => Math.max(0, ...tracks.map((t) => (t.delay ?? 0) + t.k[t.k.length - 1][0]));
function cssVal(prop, v) {
  switch (prop) {
    case "rotate":
      return ["rotate", `${v}deg`];
    case "scale":
      return ["scale", Array.isArray(v) ? `${v[0]} ${v[1]}` : String(v / 100)];
    case "x":
      return ["translate", `${v}px 0px`];
    case "y":
      return ["translate", `0px ${v}px`];
    case "move":
      return ["translate", `${v[0]}px ${v[1]}px`];
    case "opacity":
      return ["opacity", String(v)];
    case "width":
      return ["width", `${v}px`];
    case "draw":
      return ["stroke-dasharray", `${v / 100} 2`];
    default:
      return ["d", `path("${v}")`];
  }
}
var cssProps = (prop) => prop === "draw" ? ["stroke-dasharray", "stroke-opacity"] : prop === "x" || prop === "y" || prop === "move" ? ["translate"] : [prop];
function planTracks(tracks, pinned) {
  const out = [];
  for (const t of tracks) {
    const end = t.k[t.k.length - 1][0];
    const delay = t.delay ?? 0;
    const fill = pinned ? "both" : "backwards";
    const skipFirst = !!pinned && cssProps(t.prop).some((p) => pinned.has(`${t.p}|${p}`));
    let frames = t.k.map(([fr, v, e]) => ({ offset: fr / end, value: cssVal(t.prop, v)[1], easing: EASES[e ?? "io"] }));
    if (skipFirst)
      frames = frames.slice(1);
    out.push({ p: t.p, css: cssVal(t.prop, t.k[0][1])[0], frames, delay, duration: end, fill });
    if (t.prop !== "draw")
      continue;
    let op = t.k.map(([fr, v], i) => {
      const next = t.k[i + 1]?.[1];
      const n = v;
      const easing2 = next === void 0 ? "linear" : n <= 0 && next > 0 ? "steps(1, jump-start)" : n > 0 && next <= 0 ? "steps(1, jump-end)" : "linear";
      return { offset: fr / end, value: n > 0 ? "1" : "0", easing: easing2 };
    });
    if (skipFirst)
      op = op.slice(1);
    out.push({ p: t.p, css: "stroke-opacity", frames: op, delay, duration: end, fill });
  }
  return out;
}
var CARRY = { rotate: "rotate", scale: "scale", x: "translate", y: "translate", move: "translate", opacity: "opacity", d: "d", width: "width" };
var NUM = /-?\d*\.?\d+(?:e-?\d+)?/g;
var nums = (s) => (s.match(NUM) ?? []).map(Number);
function norm(css, s) {
  if (s == null || s === "" || s === "none")
    return css === "scale" ? [1, 1] : css === "translate" ? [0, 0] : css === "opacity" ? [1] : css === "rotate" ? [0] : [];
  const n = nums(s);
  if (css === "translate")
    return [n[0] ?? 0, n[1] ?? 0];
  if (css === "scale")
    return [n[0] ?? 1, n[1] ?? n[0] ?? 1];
  if (css === "rotate" || css === "opacity")
    return [n[0] ?? 0];
  return n;
}
function fillCss(css, n, tpl) {
  if (css === "rotate")
    return `${n[0]}deg`;
  if (css === "translate")
    return `${n[0]}px ${n[1]}px`;
  if (css === "scale")
    return `${n[0]} ${n[1]}`;
  if (css === "opacity")
    return String(n[0]);
  let i = 0;
  return tpl.replace(NUM, () => String(+n[i++].toFixed(4)));
}
function ease(name, x) {
  if (name === "lin")
    return x;
  return bezier(BEZ[name ?? "io"], x);
}
function bezier(b, x) {
  let lo = 0;
  let hi = 1;
  let t = x;
  for (let i = 0; i < 30; i++) {
    t = (lo + hi) / 2;
    const bx = 3 * (1 - t) * (1 - t) * t * b[0] + 3 * (1 - t) * t * t * b[2] + t * t * t;
    if (bx < x)
      lo = t;
    else
      hi = t;
  }
  return 3 * (1 - t) * (1 - t) * t * b[1] + 3 * (1 - t) * t * t * b[3] + t * t * t;
}
function quinticPeak(x0, V0) {
  let m = 0;
  for (let i = 0; i <= 20; i++) {
    const s = i / 20;
    m = Math.max(m, Math.abs(x0 * (-60 * s + 180 * s * s - 120 * s ** 3) + V0 * (-36 * s + 96 * s * s - 60 * s ** 3)));
  }
  return m;
}
function planCarry(tracks, carry, sym) {
  const effects = [];
  const pins = [];
  for (const t0 of tracks) {
    const t = t0.prop === "d" ? { ...t0, k: t0.k.map(([f, v, e]) => e ? [f, absolutize(v), e] : [f, absolutize(v)]) } : t0;
    const css = CARRY[t.prop] ?? cssProps(t.prop)[0];
    const c = carry.get(`${t.p}|${css}`);
    if (!c) {
      effects.push(...planTracks([t]));
      continue;
    }
    const tplOf = (v) => cssVal(t.prop, v)[1];
    const vals = t.k.map(([, v]) => norm(css, tplOf(v)));
    if (!CARRY[t.prop] || vals.some((v) => v.length !== c.cur.length)) {
      const pinned = /* @__PURE__ */ new Set();
      for (const p of cssProps(t.prop)) {
        const r = carry.get(`${t.p}|${p}`);
        if (!r)
          continue;
        pins.push({ p: t.p, css: p, value: r.raw });
        pinned.add(`${t.p}|${p}`);
      }
      effects.push(...planTracks([t], new Set(cssProps(t.prop).map((p) => `${t.p}|${p}`))));
      continue;
    }
    const D = t.delay ?? 0;
    const k = t.k;
    const at = (g) => {
      const u = g - D;
      if (u <= k[0][0])
        return vals[0];
      for (let i = 0; i < k.length - 1; i++) {
        if (u <= k[i + 1][0]) {
          const w = ease(k[i][2], (u - k[i][0]) / (k[i + 1][0] - k[i][0]));
          return vals[i].map((x, n) => x + (vals[i + 1][n] - x) * w);
        }
      }
      return vals[vals.length - 1];
    };
    const b0 = at(0);
    const b1 = at(1);
    const S = css === "rotate" ? sym?.[t.p] ?? 0 : 0;
    const v0 = c.vel.map((v, n) => (v - (b1[n] - b0[n])) * BLEND);
    const x0 = c.cur.map((x, n) => {
      const d = x - b0[n];
      if (!S)
        return d;
      const near = d - S * Math.round(d / S);
      return [near - S, near, near + S].reduce((a, b) => quinticPeak(b, v0[n]) < quinticPeak(a, v0[n]) ? b : a);
    });
    const off = (g) => {
      const s = Math.min(1, g / BLEND);
      const s3 = s * s * s;
      const s4 = s3 * s;
      const s5 = s4 * s;
      return x0.map((x, n) => x * (1 - 10 * s3 + 15 * s4 - 6 * s5) + v0[n] * (s - 6 * s3 + 8 * s4 - 3 * s5));
    };
    const j = k.findIndex(([f], i) => i > 0 && D + f >= BLEND);
    const G = j < 0 ? Math.max(BLEND, D + k[k.length - 1][0]) : D + k[j][0];
    const last = j < 0 ? G : D + k[k.length - 1][0];
    const tpl = tplOf(k[0][1]);
    const frames = [];
    for (let g = 0; g < G; g++) {
      const b = at(g);
      const o = off(g);
      frames.push({ offset: g / last, value: fillCss(css, b.map((x, n) => x + o[n]), tpl), easing: "linear" });
    }
    if (j < 0)
      frames.push({ offset: 1, value: fillCss(css, at(G), tpl), easing: "linear" });
    else
      for (const [f, v, e] of k.slice(j))
        frames.push({ offset: (D + f) / last, value: tplOf(v), easing: EASES[e ?? "io"] });
    effects.push({ p: t.p, css, frames, delay: 0, duration: last, fill: "both" });
  }
  return { effects, pins };
}
function planRelay(hover, click, carry, sym) {
  const covered = new Set(click.flatMap((t) => cssProps(t.prop).map((p) => `${t.p}|${p}`)));
  const back = hover.filter((t) => !cssProps(t.prop).every((p) => covered.has(`${t.p}|${p}`))).map((t) => ({ ...t, delay: 0, k: [[0, t.k[0][1]], [8, t.k[0][1]]] }));
  const a = planCarry(click, carry, sym);
  const b = planCarry(back, carry, sym);
  return { effects: [...a.effects, ...b.effects], pins: [...a.pins, ...b.pins], frames: Math.max(spanOf(click), BLEND) };
}
var carryKeys = (effects) => [...new Map(effects.map((e) => [`${e.p}|${e.css}`, [e.p, e.css]])).values()];
function makeCarry(keys, now, before) {
  const out = /* @__PURE__ */ new Map();
  for (const [p, css] of keys) {
    const raw = now(p, css);
    const c = norm(css, raw);
    const b = norm(css, before(p, css));
    out.set(`${p}|${css}`, { css, raw, cur: c, vel: c.map((x, i) => b.length === c.length ? x - b[i] : 0) });
  }
  return out;
}

// ../vulpes-icons/packages/core/dist/sim.js
var TAG = /<(\/?)([\w:-]+)((?:\s+[\w:-]+\s*=\s*"[^"]*")*)\s*(\/?)>/g;
function parseSvg(markup) {
  const root = { tag: "svg", a: { fill: "none", stroke: "currentColor" }, kids: [], parent: null, o: [0, 0], inClip: false };
  let cur = root;
  for (const m of markup.matchAll(TAG)) {
    const [, close, tag, attrs, self] = m;
    if (close) {
      if (cur.parent)
        cur = cur.parent;
      continue;
    }
    const a = {};
    for (const am of attrs.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g))
      a[am[1]] = am[2];
    if (tag === "svg") {
      for (const k of ["fill", "stroke", "stroke-width"])
        if (a[k] !== void 0)
          root.a[k] = a[k];
      if (!self)
        continue;
      continue;
    }
    const om = /transform-origin\s*:\s*(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?/.exec(a.style ?? "");
    const n = { tag, a, kids: [], parent: cur, o: om ? [+om[1], +om[2]] : [0, 0], inClip: cur.inClip || tag === "clipPath" || tag === "defs" || tag === "mask" };
    cur.kids.push(n);
    if (!self)
      cur = n;
  }
  return root;
}
function nodes(root) {
  const out = [];
  const walk = (n) => {
    for (const k of n.kids) {
      out.push(k);
      walk(k);
    }
  };
  walk(root);
  return out;
}
var EASE_CACHE = /* @__PURE__ */ new Map();
function easing(s) {
  let f = EASE_CACHE.get(s);
  if (f)
    return f;
  const m = /cubic-bezier\(([^)]+)\)/.exec(s);
  if (m) {
    const b = m[1].split(",").map(Number);
    f = (x) => bezier(b, x);
  } else if (s.startsWith("steps(1, jump-start)"))
    f = () => 1;
  else if (s.startsWith("steps(1, jump-end)"))
    f = (x) => x >= 1 ? 1 : 0;
  else
    f = (x) => x;
  EASE_CACHE.set(s, f);
  return f;
}
function lerp(css, from, to, w) {
  if (w <= 0)
    return from;
  if (w >= 1 && css !== "stroke-opacity")
    return to;
  const fix = (s) => css === "scale" && nums(s).length === 1 ? `${s} ${s}` : s;
  const a = fix(from);
  const b = nums(fix(to));
  let i = 0;
  return a.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (x) => String(+x + ((b[i++] ?? +x) - +x) * w));
}
var REST = { rotate: "0deg", scale: "1 1", translate: "0px 0px", opacity: "1" };
function valueAt(e, t, base) {
  const local = t - e.delay;
  let p;
  if (local < 0)
    p = 0;
  else if (local >= e.duration) {
    if (e.fill !== "both")
      return void 0;
    p = 1;
  } else
    p = local / e.duration;
  const fr = e.frames[0].offset > 0 ? [{ offset: 0, value: base ?? REST[e.css] ?? "", easing: "linear" }, ...e.frames] : e.frames;
  let i = 0;
  while (i < fr.length - 1 && fr[i + 1].offset <= p)
    i++;
  if (i >= fr.length - 1)
    return fr[fr.length - 1].value;
  const a = fr[i];
  const b = fr[i + 1];
  return lerp(e.css, a.value, b.value, easing(a.easing)((p - a.offset) / (b.offset - a.offset)));
}
function stylesAt(effects, t, pins = []) {
  const out = new Map(pins.map((x) => [`${x.p}|${x.css}`, x.value]));
  const base = new Map(out);
  for (const e of effects) {
    const v = valueAt(e, t, base.get(`${e.p}|${e.css}`));
    if (v !== void 0)
      out.set(`${e.p}|${e.css}`, v);
  }
  return out;
}
var mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
var ID = [1, 0, 0, 1, 0, 0];
var WALKS = /* @__PURE__ */ new Map();
var walkOf = (d) => {
  let w = WALKS.get(d);
  if (!w) {
    w = walkPath(d);
    WALKS.set(d, w);
  }
  return w;
};
var DRAWABLE = /* @__PURE__ */ new Set(["path", "circle", "ellipse", "line", "rect", "polyline", "polygon"]);
function draw(root, st) {
  const out = [];
  const get = (n, css) => n.a["data-p"] ? st.get(`${n.a["data-p"]}|${css}`) : void 0;
  const inherit = (n, k) => {
    for (let e = n; e; e = e.parent)
      if (e.a[k] !== void 0)
        return e.a[k];
    return void 0;
  };
  const byId = new Map(nodes(root).filter((n) => n.a.id).map((n) => [n.a.id, n]));
  const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const visit = (n, m, op, clips) => {
    let mm = m;
    const p = n.a["data-p"];
    if (p) {
      const tr = norm2(get(n, "translate"), 0);
      const sc = norm2(get(n, "scale"), 1);
      const r = (nums(get(n, "rotate") ?? "0")[0] ?? 0) * (Math.PI / 180);
      const [ox, oy] = n.o;
      const c = Math.cos(r);
      const s = Math.sin(r);
      const local = mul(mul(mul(mul([1, 0, 0, 1, ox + tr[0], oy + tr[1]], [c, s, -s, c, 0, 0]), [sc[0], 0, 0, sc[1], 0, 0]), attrMatrix(n.a.transform)), [1, 0, 0, 1, -ox, -oy]);
      mm = mul(m, local);
    } else if (n.a.transform)
      mm = mul(m, attrMatrix(n.a.transform));
    const o = get(n, "opacity") ?? n.a.opacity;
    const op2 = op * (o === void 0 ? 1 : +o);
    let cl = clips;
    const ref = /url\(#([^)]+)\)/.exec(n.a["clip-path"] ?? "");
    const cp = ref ? byId.get(ref[1]) : void 0;
    if (cp) {
      const polys = cp.kids.map((k) => shapeToPath(k.tag, k.a)).filter((d) => !!d).map((d) => walkOf(d).pts.map((q) => apply(mm, q)));
      cl = [...clips, polys];
    }
    if (!n.inClip && DRAWABLE.has(n.tag)) {
      let d;
      if (n.tag === "path") {
        const dv = get(n, "d");
        d = dv ? dv.replace(/^path\("|"\)$/g, "") : n.a.d ?? null;
      } else if (n.tag === "rect") {
        const w = get(n, "width");
        d = shapeToPath("rect", w ? { ...n.a, width: String(nums(w)[0]) } : n.a);
      } else
        d = shapeToPath(n.tag, n.a);
      if (d) {
        const so = get(n, "stroke-opacity") ?? inherit(n, "stroke-opacity");
        const fill = inherit(n, "fill") ?? "black";
        const stroke = inherit(n, "stroke") ?? "none";
        out.push({ node: n, walk: walkOf(d), m: mm, opacity: op2, strokeOpacity: so === void 0 ? 1 : +so, filled: fill !== "none", stroked: stroke !== "none", clips: cl });
      }
    }
    for (const k of n.kids)
      visit(k, mm, op2, cl);
  };
  for (const k of root.kids)
    visit(k, ID, 1, []);
  return out;
}
function attrMatrix(t) {
  let m = ID;
  if (!t)
    return m;
  for (const [, fn, args] of t.matchAll(/(matrix|translate|scale|rotate)\s*\(([^)]*)\)/g)) {
    const v = nums(args);
    if (fn === "matrix")
      m = mul(m, v.slice(0, 6));
    else if (fn === "translate")
      m = mul(m, [1, 0, 0, 1, v[0] ?? 0, v[1] ?? 0]);
    else if (fn === "scale")
      m = mul(m, [v[0] ?? 1, 0, 0, v[1] ?? v[0] ?? 1, 0, 0]);
    else {
      const r = (v[0] ?? 0) * Math.PI / 180;
      const [cx, cy] = [v[1] ?? 0, v[2] ?? 0];
      m = mul(mul(mul(m, [1, 0, 0, 1, cx, cy]), [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]), [1, 0, 0, 1, -cx, -cy]);
    }
  }
  return m;
}
function norm2(s, dflt) {
  if (!s)
    return [dflt, dflt];
  const n = nums(s);
  return [n[0] ?? dflt, n[1] ?? n[0] ?? dflt];
}
function pt(d, frac) {
  const [x, y] = pointAt(d.walk, frac);
  return [d.m[0] * x + d.m[2] * y + d.m[4], d.m[1] * x + d.m[3] * y + d.m[5]];
}
function inside(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi)
      c = !c;
  }
  return c;
}
var unclipped = (d, x, y) => d.clips.every((polys) => polys.some((p) => inside(x, y, p)));
var shrink = (d) => Math.sqrt(Math.abs(d.m[0] * d.m[3] - d.m[1] * d.m[2]));

// ../vulpes-icons/packages/core/dist/safe.js
var NUM2 = "-?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?";
var isNum = (v) => typeof v === "number" && Number.isFinite(v);
var num = new RegExp(`^${NUM2}$`, "i");
var nums2 = new RegExp(`^\\s*${NUM2}(?:[\\s,]+${NUM2})*\\s*$`, "i");
var PATH = /^[MmLlHhVvCcSsQqTtAaZz\d\s.,eE+-]*$/;
var TRANSFORM = new RegExp(`^(?:\\s*(?:matrix|translate|scale|rotate|skewX|skewY)\\(\\s*${NUM2}(?:[\\s,]+${NUM2})*\\s*\\)\\s*)+$`, "i");
var PART = /^[a-z][a-z0-9-]{0,39}$/i;
var CLIP_ID = /^mi-[a-z0-9-]{1,40}$/;
var KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var GITHUB_LOGIN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
var AGENT_NAME = /^[A-Za-z0-9][\w .+-]{0,39}$/;
var TAGS = /* @__PURE__ */ new Set(["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "clipPath", "defs"]);
var word = (...w) => (v) => w.includes(v);
var ATTRS = {
  "data-p": (v) => PART.test(v),
  id: (v) => CLIP_ID.test(v),
  d: (v) => PATH.test(v),
  points: (v) => nums2.test(v),
  pathLength: (v) => num.test(v),
  ...Object.fromEntries(["x", "y", "width", "height", "rx", "ry", "cx", "cy", "r", "x1", "y1", "x2", "y2", "opacity", "stroke-opacity", "fill-opacity", "stroke-width", "stroke-dashoffset"].map((k) => [k, (v) => num.test(v)])),
  "stroke-dasharray": (v) => v === "none" || nums2.test(v),
  fill: word("none", "currentColor"),
  stroke: word("none", "currentColor"),
  "stroke-linecap": word("butt", "round", "square"),
  "stroke-linejoin": word("miter", "round", "bevel"),
  "fill-rule": word("nonzero", "evenodd"),
  "clip-rule": word("nonzero", "evenodd"),
  transform: (v) => TRANSFORM.test(v),
  "clip-path": (v) => /^url\(#mi-[a-z0-9-]{1,40}\)$/.test(v),
  style: (v) => v.split(";").filter((s) => s.trim()).every((decl) => {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/.exec(decl);
    if (!m)
      return false;
    if (m[1] === "transform-box")
      return m[2] === "view-box" || m[2] === "fill-box";
    if (m[1] === "transform-origin")
      return new RegExp(`^${NUM2}(?:px)?\\s+${NUM2}(?:px)?$`, "i").test(m[2]);
    return false;
  })
};
var TOKEN = /\s*<(\/?)([A-Za-z]+)((?:\s+[A-Za-z][\w:-]*="[^"<>&]*")*)\s*(\/?)>/y;
function checkMarkup(svg2) {
  const out = [];
  if (svg2.length > 5e4)
    return [`markup is ${svg2.length} characters (at most 50000)`];
  const stack = [];
  const ids = /* @__PURE__ */ new Set();
  const refs = /* @__PURE__ */ new Set();
  TOKEN.lastIndex = 0;
  let at = 0;
  while (at < svg2.length) {
    TOKEN.lastIndex = at;
    const m = TOKEN.exec(svg2);
    if (!m) {
      if (svg2.slice(at).trim())
        out.push(`markup: unexpected "${svg2.slice(at, at + 24).replace(/\s+/g, " ")}\u2026" at character ${at} (only elements with double-quoted attributes; no text, comments or entities)`);
      break;
    }
    at = TOKEN.lastIndex;
    const [, close, tag, attrs, self] = m;
    if (!TAGS.has(tag)) {
      out.push(`markup: <${tag}> is not allowed (only ${[...TAGS].join(", ")})`);
      continue;
    }
    if (close) {
      if (attrs || self)
        out.push(`markup: malformed </${tag}>`);
      if (stack.pop() !== tag)
        out.push(`markup: </${tag}> does not close the open element`);
      continue;
    }
    const seen2 = /* @__PURE__ */ new Set();
    for (const a of attrs.matchAll(/([A-Za-z][\w:-]*)="([^"]*)"/g)) {
      const [, k, v] = a;
      if (seen2.has(k))
        out.push(`markup: <${tag}> has ${k} twice`);
      seen2.add(k);
      const ok = ATTRS[k];
      if (!ok)
        out.push(`markup: attribute ${k} is not allowed`);
      else if (!ok(v))
        out.push(`markup: ${k}="${v.slice(0, 40)}" is not allowed`);
      if (k === "id") {
        if (tag !== "clipPath")
          out.push("markup: only a <clipPath> may have an id");
        ids.add(v);
      }
      if (k === "clip-path")
        refs.add(v.slice(5, -1));
    }
    if (!self)
      stack.push(tag);
  }
  if (stack.length)
    out.push(`markup: <${stack.join(">, <")}> not closed`);
  for (const r of refs)
    if (!ids.has(r))
      out.push(`markup: clip-path points to #${r}, which is not in the icon`);
  return out;
}
var KEYS = /* @__PURE__ */ new Set(["name", "source", "svg", "hover", "click", "sym", "handoff", "impact", "spin", "strokeWidth", "optical", "credit", "derive", "derivedFrom"]);
var PROPS = /* @__PURE__ */ new Set(["rotate", "scale", "x", "y", "move", "opacity", "d", "draw", "width"]);
var EASES2 = /* @__PURE__ */ new Set(["io", "out", "in", "lin"]);
var LIBRARIES = /* @__PURE__ */ new Set(["lucide", "tabler", "heroicons", "iconoir", "feather"]);
var MAX_FRAME = 600;
var isFrame = (f) => isNum(f) && f >= 0 && f <= MAX_FRAME;
var plainText = (v, max) => typeof v === "string" && v.length <= max && !/[<>"&\\`*\u0000-\u001f]/.test(v);
function checkTracks(kind, tracks, out) {
  if (!Array.isArray(tracks))
    return void out.push(`${kind} must be a list of tracks`);
  if (tracks.length > 200)
    out.push(`${kind} has ${tracks.length} tracks (at most 200)`);
  for (const t of tracks.slice(0, 200)) {
    if (!t || typeof t !== "object") {
      out.push(`${kind}: a track is not an object`);
      continue;
    }
    const where = `${kind} ${String(t.p).slice(0, 40)}.${String(t.prop).slice(0, 20)}`;
    for (const k of Object.keys(t))
      if (!["p", "prop", "k", "delay"].includes(k))
        out.push(`${where}: unknown field ${k.slice(0, 20)}`);
    if (typeof t.p !== "string" || !PART.test(t.p))
      out.push(`${where}: part name must match ${PART}`);
    if (typeof t.prop !== "string" || !PROPS.has(t.prop))
      out.push(`${where}: prop must be one of ${[...PROPS].join(", ")}`);
    if (t.delay !== void 0 && !isFrame(t.delay))
      out.push(`${where}: delay must be a frame count 0\u2013${MAX_FRAME}`);
    if (!Array.isArray(t.k) || t.k.length > 400) {
      out.push(`${where}: keys must be a list of at most 400`);
      continue;
    }
    for (const key of t.k) {
      if (!Array.isArray(key) || key.length < 2 || key.length > 3 || !isFrame(key[0])) {
        out.push(`${where}: a key must be [frame, value, ease?] with frame 0\u2013${MAX_FRAME}`);
        break;
      }
      const v = key[1];
      const okValue = t.prop === "d" ? typeof v === "string" && v.length <= 4e3 && PATH.test(v) : isNum(v) || Array.isArray(v) && v.length === 2 && v.every(isNum);
      if (!okValue) {
        out.push(`${where}: value at frame ${key[0]} is not allowed`);
        break;
      }
      if (key.length === 3 && !EASES2.has(key[2])) {
        out.push(`${where}: ease must be one of ${[...EASES2].join(", ")}`);
        break;
      }
    }
  }
}
function checkData(def) {
  const out = [];
  if (!def || typeof def !== "object" || Array.isArray(def))
    return ["an icon must be an object"];
  const d = def;
  for (const k of Object.keys(d))
    if (!KEYS.has(k))
      out.push(`unknown field ${k.slice(0, 30)}`);
  if (typeof d.name !== "string" || !KEBAB.test(d.name) || d.name.length > 60)
    out.push("name must be kebab-case (a-z, 0-9, single hyphens)");
  const src = d.source;
  if (src !== void 0) {
    if (!src || typeof src !== "object")
      out.push("source must be { library, name }");
    else {
      for (const k of Object.keys(src))
        if (!["library", "name", "modified"].includes(k))
          out.push(`source: unknown field ${k.slice(0, 20)}`);
      if (!LIBRARIES.has(src.library))
        out.push(`source.library must be one of ${[...LIBRARIES].join(", ")}`);
      if (typeof src.name !== "string" || !KEBAB.test(src.name))
        out.push("source.name must be kebab-case");
      if (src.modified !== void 0 && !plainText(src.modified, 200))
        out.push("source.modified must be plain text (at most 200 characters)");
    }
  }
  const credit = d.credit;
  if (credit !== void 0) {
    if (!credit || typeof credit !== "object")
      out.push("credit must be { github, agent? }");
    else {
      for (const k of Object.keys(credit))
        if (!["github", "agent"].includes(k))
          out.push(`credit: unknown field ${k.slice(0, 20)}`);
      if (typeof credit.github !== "string" || !GITHUB_LOGIN.test(credit.github))
        out.push("credit.github must be a GitHub login");
      if (credit.agent !== void 0 && (typeof credit.agent !== "string" || !AGENT_NAME.test(credit.agent)))
        out.push("credit.agent must be a short name (letters, digits, spaces, . + - _)");
    }
  }
  if (d.derive !== void 0) {
    const v = d.derive;
    if (!v || typeof v !== "object" || typeof v.from !== "string" || !KEBAB.test(v.from))
      out.push("derive must be { from, rotate?, mirror? }");
    else {
      for (const k of Object.keys(v))
        if (!["from", "rotate", "mirror"].includes(k))
          out.push(`derive: unknown field ${k.slice(0, 20)}`);
      if (v.rotate !== void 0 && ![90, -90, 180, -180, 270].includes(v.rotate))
        out.push("derive.rotate must be 90, -90, 180 or 270");
      if (v.mirror !== void 0 && v.mirror !== "x" && v.mirror !== "y")
        out.push("derive.mirror must be 'x' or 'y'");
    }
    if (d.svg !== void 0 || d.hover !== void 0 || d.click !== void 0)
      out.push("a derived icon has no svg, hover or click of its own");
    return out;
  }
  if (typeof d.svg !== "string")
    out.push("svg must be a string");
  else
    out.push(...checkMarkup(d.svg));
  checkTracks("hover", d.hover, out);
  checkTracks("click", d.click, out);
  if (d.strokeWidth !== void 0 && !(isNum(d.strokeWidth) && d.strokeWidth > 0 && d.strokeWidth <= 4))
    out.push("strokeWidth must be a number 0\u20134");
  if (d.handoff !== void 0 && typeof d.handoff !== "boolean")
    out.push("handoff must be true or false");
  for (const k of ["impact", "spin"])
    if (d[k] !== void 0 && !(Array.isArray(d[k]) && d[k].length <= 50 && d[k].every(isFrame)))
      out.push(`${k} must be a list of frames`);
  if (d.sym !== void 0 && !(d.sym && typeof d.sym === "object" && Object.entries(d.sym).every(([p, a]) => PART.test(p) && isNum(a))))
    out.push("sym must map part names to angles");
  const o = d.optical;
  if (o !== void 0 && !(o && typeof o === "object" && Object.keys(o).every((k) => ["s", "dx", "dy"].includes(k)) && isNum(o.s) && o.s > 0.5 && o.s < 2 && isNum(o.dx) && isNum(o.dy)))
    out.push("optical must be { s (0.5\u20132), dx, dy }");
  return out;
}

// ../vulpes-icons/packages/core/dist/qa.js
var QUALITY = {
  hover: { minFrames: 20, minPeak: 2.5 },
  click: { minFrames: 40, minPeak: 5 },
  hard: { jump: 1.2, ratio: 0.5 },
  /** grid units a still picture may deviate from the prototype */
  tolerance: 0.05
};
var REST2 = { rotate: 0, scale: 100, x: 0, y: 0, opacity: 1, draw: 100 };
var shape = (d) => parsePath(d).map((s) => s.c.toUpperCase()).join("");
var sameNums = (a, b) => {
  const x = absolutize(a).match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const y = absolutize(b).match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  return x.length === y.length && x.every((v, i) => Math.abs(+v - +y[i]) < 1e-3);
};
function lint(def) {
  const out = [];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(def.name))
    out.push(`name "${def.name}" should be kebab-case`);
  const root = parseSvg(def.svg);
  const parts = /* @__PURE__ */ new Map();
  for (const n of nodes(root)) {
    const p = n.a["data-p"];
    if (!p)
      continue;
    if (parts.has(p))
      out.push(`part "${p}" appears twice`);
    parts.set(p, n);
  }
  for (const [kind, tracks] of [["hover", def.hover], ["click", def.click]]) {
    const span = spanOf(tracks);
    const min = QUALITY[kind].minFrames;
    if (span < min)
      out.push(`${kind} lasts ${span} frames (needs \u2265 ${min})`);
    const busy = /* @__PURE__ */ new Map();
    for (const t of tracks) {
      const where = `${kind} ${t.p}.${t.prop}`;
      const n = parts.get(t.p);
      if (!n) {
        out.push(`${where}: no part data-p="${t.p}"`);
        continue;
      }
      if (!t.k.length) {
        out.push(`${where}: no keys`);
        continue;
      }
      if (t.k[0][0] !== 0)
        out.push(`${where}: first key must be at frame 0`);
      for (let i = 1; i < t.k.length; i++)
        if (t.k[i][0] <= t.k[i - 1][0])
          out.push(`${where}: frames must increase (key ${i})`);
      if (t.prop === "draw" && n.a.pathLength !== "1")
        out.push(`${where}: a drawn part needs pathLength="1" (part {len: true})`);
      if (t.prop === "d" && n.tag !== "path")
        out.push(`${where}: d only works on a <path> part`);
      if (t.prop === "width" && n.tag !== "rect")
        out.push(`${where}: width only works on a <rect> part`);
      if (t.prop === "d" && n.a.d) {
        for (const k of t.k)
          if (shape(String(k[1])) !== shape(n.a.d))
            out.push(`${where}: path at frame ${k[0]} has different commands than the part (${shape(String(k[1]))} vs ${shape(n.a.d)})`);
      }
      const css = t.prop === "x" || t.prop === "y" || t.prop === "move" ? "translate" : t.prop;
      const key = `${t.p}|${css}`;
      if (busy.has(key))
        out.push(`${where}: ${busy.get(key)} already animates ${css} of "${t.p}" \u2014 merge them (x + y \u2192 move)`);
      busy.set(key, `${t.p}.${t.prop}`);
      let hidden = false;
      for (let e = n; e; e = e.parent)
        if (e.a.opacity === "0")
          hidden = true;
      const isRest = (v) => {
        if (hidden && t.prop === "opacity")
          return v === 0;
        if (t.prop === "d")
          return typeof v === "string" && !!n.a.d && sameNums(v, n.a.d);
        if (t.prop === "width")
          return v === +n.a.width;
        if (t.prop === "move")
          return Array.isArray(v) && v[0] === 0 && v[1] === 0;
        if (t.prop === "scale")
          return Array.isArray(v) ? v[0] === 1 && v[1] === 1 : v === 100;
        if (t.prop === "draw" && n.a["stroke-opacity"] === "0")
          return v === 0;
        return v === REST2[t.prop];
      };
      const unseen = hidden && t.prop !== "opacity";
      const first = t.k[0][1];
      const last = t.k[t.k.length - 1][1];
      const symEnd = t.prop === "rotate" && typeof last === "number" && last !== 0 && last % (def.sym?.[t.p] ?? 90) === 0;
      if (!unseen && !isRest(first))
        out.push(`${where}: frame 0 must be the rest value (got ${JSON.stringify(first)})`);
      if (!unseen && !symEnd && !def.handoff && !isRest(last))
        out.push(`${where}: last frame must be the rest value (got ${JSON.stringify(last)})`);
    }
  }
  if (def.handoff) {
    const ends = new Set(def.click.map((t) => (t.delay ?? 0) + t.k[t.k.length - 1][0]));
    if (ends.size > 1)
      out.push(`handoff: every click track must end on the same frame (got ${[...ends].join(", ")})`);
  }
  return out;
}
var PEAK_TAGS = /* @__PURE__ */ new Set(["path", "circle", "line", "rect", "ellipse", "polyline"]);
var STEP_TAGS = /* @__PURE__ */ new Set(["path", "circle"]);
var seen = (d) => d.opacity * (d.filled ? 1 : d.strokeOpacity) >= 0.1;
function samples(ds, tags, n) {
  const out = [];
  for (const d of ds) {
    if (!tags.has(d.node.tag))
      continue;
    for (let i = 0; i <= n; i++) {
      const [x, y] = pt(d, i / n);
      out.push({ node: d.node, t: i / n, x, y });
    }
  }
  return out;
}
function displacement(root, rest, st) {
  const by = new Map(draw(root, st).map((d) => [d.node, d]));
  let best = 0;
  for (const r of rest) {
    const d = by.get(r.node);
    if (!d || !seen(d))
      continue;
    const [x, y] = pt(d, r.t);
    best = Math.max(best, Math.hypot(x - r.x, y - r.y));
  }
  return best;
}
function visPts(root, st) {
  const out = [];
  for (const d of draw(root, st)) {
    if (!STEP_TAGS.has(d.node.tag))
      continue;
    const op = shrink(d) < 0.2 ? 0 : d.opacity;
    for (let i = 0; i <= 32; i++) {
      const [x, y] = pt(d, i / 32);
      out.push([x, y, op]);
    }
  }
  return out;
}
function step(prev, cur, scale) {
  let mx = 0;
  cur.forEach((c, i) => {
    const q = prev[i];
    if (q && c[2] > 0.1 && q[2] > 0.1)
      mx = Math.max(mx, Math.hypot(c[0] - q[0], c[1] - q[1]));
  });
  return +(mx * scale).toFixed(2);
}
var nSeen = (v) => v.filter((q) => q[2] > 0.1).length;
var LAST = 0.01 / FRAME_MS;
var scaleOf = (def) => def.optical?.s ?? 1;
function measure(def, root, kind) {
  const tracks = def[kind];
  const sc = scaleOf(def);
  const effects = planTracks(tracks);
  const end = spanOf(tracks);
  const rest = samples(draw(root, /* @__PURE__ */ new Map()), PEAK_TAGS, 64);
  let peak = 0;
  let at = 0;
  for (let f = 1; f <= end; f++) {
    const h = displacement(root, rest, stylesAt(effects, f)) * sc;
    if (h > peak)
      peak = h, at = f;
  }
  const steps = [0];
  const vis = [];
  let prev = visPts(root, /* @__PURE__ */ new Map());
  vis.push(nSeen(prev));
  for (let f = 1; f <= end; f++) {
    const cur = visPts(root, stylesAt(effects, f - (f === end ? LAST : 0)));
    steps.push(step(prev, cur, sc));
    vis.push(nSeen(cur));
    prev = cur;
  }
  const symEnd = new Set(tracks.filter((t) => t.prop === "rotate" && t.k[t.k.length - 1][1] !== 0 && t.k[t.k.length - 1][1] % (def.sym?.[t.p] ?? 90) === 0).map((t) => (t.delay ?? 0) + t.k[t.k.length - 1][0]));
  const impact = new Set(kind === "click" ? def.impact ?? [] : []);
  const spin = new Set(kind === "click" ? def.spin ?? [] : []);
  const label = (f, k) => impact.has(f) ? "impact" : spin.has(f) ? "spin" : k;
  const jerks = [];
  const H2 = QUALITY.hard;
  for (let f = 1; f < steps.length; f++) {
    if (symEnd.has(f) || symEnd.has(f - 1))
      continue;
    const a = steps[f - 1];
    const b = steps[f];
    const c = steps[f + 1] ?? 0;
    const sameStop = vis[f] === (vis[f + 1] ?? vis[f]) && vis[f - 1] === vis[f];
    const sameStart = vis[f - 1] === vis[f] && (f < 2 || vis[f - 2] === vis[f - 1]);
    if (b - c >= H2.jump && c <= b * H2.ratio && sameStop && !symEnd.has(f + 1))
      jerks.push({ f, kind: label(f, "hard stop"), v: b, next: c });
    if (b - a >= H2.jump && a <= b * H2.ratio && sameStart)
      jerks.push({ f, kind: label(f, "hard start"), v: b, next: a });
  }
  return { frames: end, peak: +peak.toFixed(2), at, steps, jerks };
}
function computedRest(root, p, css) {
  const n = nodes(root).find((x) => x.a["data-p"] === p);
  if (!n)
    return "";
  if (css === "d")
    return n.a.d ? `path("${absolutize(n.a.d)}")` : "none";
  if (css === "width")
    return n.a.width ? `${n.a.width}px` : "auto";
  if (css === "stroke-dasharray")
    return n.a["stroke-dasharray"] ?? "none";
  if (css === "stroke-opacity")
    return n.a["stroke-opacity"] ?? "1";
  if (css === "opacity")
    return n.a.opacity ?? "1";
  return "none";
}
function readAt(root, effects, f) {
  const st = stylesAt(effects, f);
  return (p, css) => {
    const v = st.get(`${p}|${css}`);
    if (v === void 0)
      return computedRest(root, p, css);
    return css === "d" ? `path("${absolutize(v.replace(/^path\("|"\)$/g, ""))}")` : v;
  };
}
function relayRun(def, root, hf) {
  const sc = scaleOf(def);
  const light = planTracks(def.hover);
  const steps = [0];
  const vis = [];
  let prev = visPts(root, /* @__PURE__ */ new Map());
  vis.push(nSeen(prev));
  const meas = (st) => {
    const cur = visPts(root, st);
    steps.push(step(prev, cur, sc));
    vis.push(nSeen(cur));
    prev = cur;
  };
  for (let f = 1; f <= hf; f++)
    meas(stylesAt(light, f));
  const keys = carryKeys(light);
  const carry = makeCarry(keys, readAt(root, light, hf), readAt(root, light, Math.max(0, hf - 1)));
  const plan = planRelay(def.hover, def.click, carry, def.sym);
  const pins = plan.pins;
  prev = visPts(root, stylesAt(plan.effects, 0, pins));
  for (let f = 1; f <= 12; f++)
    meas(stylesAt(plan.effects, f, pins));
  return { steps, vis };
}
var relaySteps = (def, hf) => relayRun(def, parseSvg(def.svg), hf).steps;
function relay(def, root) {
  const out = [];
  const H2 = QUALITY.hard;
  for (const hf of [2, 4, 6, 8, 10, 12, 14, 16]) {
    const { steps, vis } = relayRun(def, root, hf);
    for (let f = Math.max(1, hf - 1); f < hf + 10; f++) {
      const a = steps[f - 1];
      const b = steps[f];
      const c = steps[f + 1];
      const same = vis[f - 1] === vis[f] && vis[f] === vis[f + 1];
      if (!same || c === void 0)
        continue;
      if (b - c >= H2.jump && c <= b * H2.ratio)
        out.push({ after: hf, f: f - hf, kind: "hard stop", v: b, next: c });
      else if (b - a >= H2.jump && a <= b * H2.ratio)
        out.push({ after: hf, f: f - hf, kind: "hard start", v: b, next: a });
    }
  }
  return out;
}
function segDist(x, y, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
function hausdorff(a, b) {
  const n = (k) => k.reduce((s, l) => s + l.length, 0);
  if (!n(a) || !n(b))
    return n(a) || n(b) ? Infinity : 0;
  const near = (x, y, q) => {
    let best = Infinity;
    for (const l of q) {
      if (l.length === 1)
        best = Math.min(best, Math.hypot(x - l[0][0], y - l[0][1]));
      for (let i = 1; i < l.length && best > 1e-4; i++)
        best = Math.min(best, segDist(x, y, l[i - 1], l[i]));
      if (best <= 1e-4)
        break;
    }
    return best;
  };
  const one = (p, q) => {
    let worst = 0;
    for (const line of p) {
      worst = Math.max(worst, near(line[0][0], line[0][1], q));
      for (let i = 1; i < line.length; i++) {
        const [x0, y0] = line[i - 1];
        const [x1, y1] = line[i];
        const k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 8));
        for (let j = 1; j <= k; j++)
          worst = Math.max(worst, near(x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k, q));
      }
    }
    return worst;
  };
  return Math.max(one(a, b), one(b, a));
}
var inkOf = (ds) => {
  const out = [];
  for (const d of ds) {
    if (!seen(d) || !d.stroked && !d.filled || !d.walk.pts.length)
      continue;
    const g = (x, y) => [d.m[0] * x + d.m[2] * y + d.m[4], d.m[1] * x + d.m[3] * y + d.m[5]];
    const all = d.walk.pts.map(([x, y]) => g(x, y));
    const xs = all.map((p) => p[0]);
    const ys = all.map((p) => p[1]);
    const ext = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    if (d.walk.total * shrink(d) < 0.05 || d.filled && !d.stroked && ext <= 2.5) {
      const c = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
      if (unclipped(d, c[0], c[1]))
        out.push([c]);
      continue;
    }
    let line = [];
    const flush = () => {
      if (line.length)
        out.push(line);
      line = [];
    };
    all.forEach((p, i) => {
      if (d.walk.jump[i])
        flush();
      if (!d.clips.length)
        return void line.push(p);
      const q = i > 0 && !d.walk.jump[i] ? all[i - 1] : p;
      const k = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) * 8));
      for (let j = i > 0 && !d.walk.jump[i] ? 1 : 0; j <= k; j++) {
        const x = q[0] + (p[0] - q[0]) * j / k;
        const y = q[1] + (p[1] - q[1]) * j / k;
        if (unclipped(d, x, y))
          line.push([x, y]);
        else
          flush();
      }
    });
    flush();
  }
  return out;
};
var inkOfSvg = (markup) => inkOf(draw(parseSvg(markup), /* @__PURE__ */ new Map()));
function checkIcon(def, o = {}) {
  const unsafe = checkData(def);
  if (unsafe.length) {
    const none = { frames: 0, peak: 0, at: 0, steps: [], jerks: [] };
    return { name: String(def?.name ?? "?"), ok: false, hover: none, click: none, relay: [], still: null, end: 0, lint: unsafe, problems: unsafe };
  }
  const lintIssues = lint(def);
  const root = parseSvg(def.svg);
  const hover = measure(def, root, "hover");
  const click = measure(def, root, "click");
  const relayIssues = o.quick ? [] : relay(def, root);
  const restInk = inkOf(draw(root, /* @__PURE__ */ new Map()));
  const still = o.prototype ? +hausdorff(restInk, inkOfSvg(o.prototype)).toFixed(3) : null;
  const endInk = inkOf(draw(root, stylesAt(planTracks(def.click), spanOf(def.click) - LAST)));
  const end = +hausdorff(restInk, endInk).toFixed(3);
  const problems = [...lintIssues];
  const fmt2 = (j) => `frame ${j.f}${j.after !== void 0 ? ` after a ${j.after}-frame hover` : ""}: ${j.kind} (${j.v} \u2192 ${j.next} units/frame)`;
  for (const [kind, r] of [["hover", hover], ["click", click]]) {
    if (r.peak < QUALITY[kind].minPeak)
      problems.push(`${kind}: moves at most ${r.peak} units (needs \u2265 ${QUALITY[kind].minPeak})`);
    for (const j of r.jerks)
      if (j.kind === "hard stop" || j.kind === "hard start")
        problems.push(`${kind}: ${fmt2(j)}`);
  }
  for (const j of relayIssues)
    problems.push(`hand-over: ${fmt2(j)}`);
  if (still !== null && still > QUALITY.tolerance && !def.source?.modified)
    problems.push(`still picture differs from the prototype by up to ${still} units`);
  if (end > QUALITY.tolerance)
    problems.push(`click ends ${end} units away from the still picture`);
  return { name: def.name, ok: problems.length === 0, hover, click, relay: relayIssues, still, end, lint: lintIssues, problems };
}
function formatReport(r) {
  const lines = [`${r.ok ? "PASS" : "FAIL"} ${r.name}`];
  lines.push(`  hover ${r.hover.frames} frames, peak ${r.hover.peak} at frame ${r.hover.at}   click ${r.click.frames} frames, peak ${r.click.peak} at frame ${r.click.at}`);
  lines.push(`  still vs prototype: ${r.still === null ? "not compared" : r.still}   click end vs still: ${r.end}`);
  const ok = [...r.hover.jerks, ...r.click.jerks].filter((j) => j.kind === "impact" || j.kind === "spin");
  if (ok.length)
    lines.push(`  allowed: ${ok.map((j) => `${j.kind} at frame ${j.f}`).join(", ")}`);
  for (const p of r.problems)
    lines.push(`  \u2717 ${p}`);
  return lines.join("\n");
}

// ../vulpes-icons/packages/core/dist/render.js
function iconBody(def, uid, optical = false) {
  const body = !uid || !def.svg.includes("<clipPath") ? def.svg : def.svg.replace(/ id="([^"]+)"/g, ` id="$1-${uid}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${uid})`);
  const o = optical ? def.optical : void 0;
  if (!o || o.s === 1 && !o.dx && !o.dy)
    return body;
  return `<g data-optical transform="translate(${12 + o.dx} ${12 + o.dy}) scale(${o.s}) translate(-12 -12)" style="stroke-width:calc(var(--vi-stroke) / ${o.s})">${body}</g>`;
}
function svgAttrs(def, o = {}) {
  const size = o.size ?? 24;
  const px = typeof size === "number" ? size : parseFloat(size) || 24;
  const sw = Number(o.strokeWidth ?? def.strokeWidth ?? 2);
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: String(size),
    height: String(size),
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: o.color ?? "currentColor",
    "stroke-width": String(o.absoluteStrokeWidth ? +(sw * 24 / px).toFixed(4) : sw),
    ...o.optical && def.optical ? { style: `--vi-stroke:${o.absoluteStrokeWidth ? +(sw * 24 / px).toFixed(4) : sw}` } : {},
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    // the story may draw past the 24 × 24 box (a layer falling in, an arrow leaving): never clip it
    overflow: "visible",
    class: ["vulpes-icon", `vulpes-icon-${def.name}`, o.className].filter(Boolean).join(" "),
    "data-motion-icon": def.name,
    "aria-hidden": "true"
  };
}
var esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function renderIcon(def, o = {}) {
  const a = svgAttrs(def, o);
  return `<svg ${Object.entries(a).map(([k, v]) => `${k}="${esc(v)}"`).join(" ")}>${iconBody(def, o.uid, o.optical)}</svg>`;
}
export {
  AGENT_NAME,
  FRAME_MS,
  GITHUB_LOGIN,
  H,
  QUALITY,
  absolutize,
  checkData,
  checkIcon,
  checkMarkup,
  formatReport,
  herm,
  herm2,
  iconBody,
  inkOfSvg,
  lint,
  nodes,
  parsePath,
  parseSvg,
  part,
  planTracks,
  r3,
  relaySteps,
  renderIcon,
  spanOf,
  stagger,
  svg,
  svgAttrs,
  turn,
  walkPath
};
