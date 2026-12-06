import { contours } from 'd3-contour'
import fs from 'fs'
const W = 1600, H = 1000, S = 8, M = 6, nx = W / S + 1 + 2 * M, ny = H / S + 1 + 2 * M
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const morros = Array.from({ length: 20 }, () => ({ x: rnd() * W, y: rnd() * H, r: 70 + rnd() * 200, a: (rnd() < .35 ? -1 : 1) * (0.5 + rnd()) }))
const ondas = Array.from({ length: 6 }, () => ({ fx: (rnd() - .5) * 0.012, fy: (rnd() - .5) * 0.012, p: rnd() * 6.28, a: 0.03 + rnd() * 0.05 }))
const v = new Float64Array(nx * ny)
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const x = (i - M) * S, y = (j - M) * S
  let z = 0
  for (const m of morros) z += m.a * Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / (2 * m.r * m.r))
  for (const o of ondas) z += o.a * Math.sin(x * o.fx + y * o.fy + o.p)
  v[j * nx + i] = z
}
let mn = Infinity, mx = -Infinity
for (const z of v) { mn = Math.min(mn, z); mx = Math.max(mx, z) }
const n = 22
const niveis = Array.from({ length: n }, (_, k) => mn + (mx - mn) * (k + .5) / n)
const cs = contours().size([nx, ny]).thresholds(niveis)(Array.from(v))
const chaikin = (pts, it) => {
  for (let t = 0; t < it; t++) {
    const out = []
    for (let k = 0; k < pts.length - 1; k++) {
      const [a, b] = [pts[k], pts[k + 1]]
      out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75])
    }
    out.push(out[0]); pts = out
  }
  return pts
}
let d = ''
for (const c of cs) for (const poly of c.coordinates) for (const ring of poly) {
  if (ring.length < 8) continue
  const pts = chaikin(ring.map(([x, y]) => [(x - M) * S, (y - M) * S]), 2)
  const simp = pts.filter((p, k) => k % 3 === 0 || k === pts.length - 1)
  d += 'M' + simp.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L')
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><path d="${d}" fill="none" stroke="#9aa0b4" stroke-opacity=".16" stroke-width="1.1" stroke-linejoin="round"/></svg>`
fs.writeFileSync(process.argv[2], svg)
console.log((svg.length / 1024).toFixed(0) + ' KB')
