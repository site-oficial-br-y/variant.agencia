// Mapa do céu real: estrelas mais brilhantes (RA em horas, Dec em graus, magnitude)
// e o cálculo de onde cada uma estava no céu de uma cidade numa data e hora.

type E = [string, number, number, number]
const ESTRELAS: E[] = [
  ['Sirius', 6.752, -16.716, -1.46], ['Canopus', 6.399, -52.696, -0.74], ['Arcturus', 14.261, 19.182, -0.05], ['Alfa Centauri', 14.66, -60.834, -0.27],
  ['Vega', 18.616, 38.784, 0.03], ['Capella', 5.278, 45.998, 0.08], ['Rigel', 5.242, -8.202, 0.13], ['Procyon', 7.655, 5.225, 0.34],
  ['Achernar', 1.629, -57.237, 0.46], ['Betelgeuse', 5.919, 7.407, 0.5], ['Hadar', 14.064, -60.373, 0.61], ['Altair', 19.846, 8.868, 0.76],
  ['Acrux', 12.443, -63.099, 0.77], ['Aldebaran', 4.599, 16.509, 0.85], ['Antares', 16.49, -26.432, 0.96], ['Spica', 13.42, -11.161, 0.97],
  ['Pollux', 7.755, 28.026, 1.14], ['Fomalhaut', 22.961, -29.622, 1.16], ['Deneb', 20.69, 45.28, 1.25], ['Mimosa', 12.795, -59.689, 1.25],
  ['Regulus', 10.139, 11.967, 1.35], ['Adhara', 6.977, -28.972, 1.5], ['Castor', 7.577, 31.888, 1.58], ['Gacrux', 12.519, -57.113, 1.63],
  ['Shaula', 17.56, -37.104, 1.63], ['Bellatrix', 5.419, 6.35, 1.64], ['Elnath', 5.438, 28.608, 1.65], ['Miaplacidus', 9.22, -69.717, 1.68],
  ['Alnilam', 5.604, -1.202, 1.69], ['Alnair', 22.137, -46.961, 1.74], ['Alnitak', 5.679, -1.943, 1.77], ['Alioth', 12.9, 55.96, 1.76],
  ['Dubhe', 11.062, 61.751, 1.79], ['Mirfak', 3.405, 49.861, 1.79], ['Wezen', 7.14, -26.393, 1.83], ['Sargas', 17.622, -42.998, 1.86],
  ['Kaus Australis', 18.403, -34.385, 1.85], ['Avior', 8.375, -59.51, 1.86], ['Alkaid', 13.792, 49.313, 1.85], ['Menkalinan', 5.992, 44.948, 1.9],
  ['Atria', 16.811, -69.028, 1.91], ['Alhena', 6.628, 16.399, 1.92], ['Peacock', 20.427, -56.735, 1.94], ['Delta Velorum', 8.745, -54.709, 1.95],
  ['Mirzam', 6.378, -17.956, 1.98], ['Alphard', 9.46, -8.659, 1.98], ['Polaris', 2.53, 89.264, 1.98], ['Hamal', 2.12, 23.463, 2.0],
  ['Algieba', 10.333, 19.842, 2.08], ['Diphda', 0.727, -17.987, 2.04], ['Nunki', 18.921, -26.297, 2.05], ['Menkent', 14.111, -36.37, 2.06],
  ['Mirach', 1.162, 35.621, 2.07], ['Alpheratz', 0.14, 29.09, 2.06], ['Rasalhague', 17.582, 12.56, 2.08], ['Kochab', 14.845, 74.156, 2.08],
  ['Saiph', 5.796, -9.67, 2.09], ['Denebola', 11.818, 14.572, 2.13], ['Algol', 3.136, 40.956, 2.12], ['Tiaki', 22.711, -46.885, 2.07],
  ['Muhlifain', 12.692, -48.96, 2.17], ['Naos', 8.06, -40.003, 2.21], ['Aspidiske', 9.285, -59.275, 2.21], ['Suhail', 9.133, -43.433, 2.21],
  ['Alphecca', 15.578, 26.715, 2.22], ['Mizar', 13.399, 54.925, 2.23], ['Sadr', 20.37, 40.257, 2.23], ['Schedar', 0.675, 56.537, 2.24],
  ['Eltanin', 17.943, 51.489, 2.24], ['Mintaka', 5.533, -0.299, 2.25], ['Caph', 0.153, 59.15, 2.28], ['Dschubba', 16.006, -22.622, 2.29],
  ['Larawag', 16.836, -34.293, 2.29], ['Alfa Lupi', 14.699, -47.388, 2.3], ['Eta Centauri', 14.592, -42.158, 2.31], ['Epsilon Centauri', 13.665, -53.466, 2.3],
  ['Merak', 11.031, 56.382, 2.37], ['Ankaa', 0.438, -42.306, 2.4], ['Girtab', 17.708, -39.03, 2.39], ['Enif', 21.736, 9.875, 2.39],
  ['Scheat', 23.063, 28.083, 2.42], ['Sabik', 17.173, -15.725, 2.43], ['Phecda', 11.897, 53.695, 2.44], ['Aludra', 7.401, -29.303, 2.45],
  ['Markeb', 9.368, -55.011, 2.47], ['Gama Cassiopeia', 0.945, 60.717, 2.47], ['Zeta Centauri', 13.926, -47.288, 2.55], ['Zosma', 11.235, 20.524, 2.56],
  ['Gienah', 12.263, -17.542, 2.58], ['Ascella', 19.043, -29.88, 2.6], ['Delta Centauri', 12.139, -50.722, 2.6], ['Zubeneschamali', 15.283, -9.383, 2.61],
  ['Acrab', 16.091, -19.806, 2.62], ['Unukalhai', 15.738, 6.426, 2.63], ['Kraz', 12.573, -23.397, 2.65], ['Ruchbah', 1.43, 60.235, 2.68],
  ['Lesath', 17.513, -37.296, 2.69], ['Kaus Media', 18.35, -29.828, 2.7], ['Zubenelgenubi', 14.848, -16.042, 2.75], ['Delta Crucis', 12.252, -58.749, 2.79],
  ['Kaus Borealis', 18.466, -25.421, 2.81], ['Tau Scorpii', 16.598, -28.216, 2.82], ['Alcyone', 3.791, 24.105, 2.87], ['Tejat', 6.383, 22.514, 2.88],
  ['Pi Scorpii', 15.981, -26.114, 2.89], ['Sigma Scorpii', 16.353, -25.593, 2.89], ['Algorab', 12.498, -16.515, 2.95], ['Epsilon Leonis', 9.764, 23.774, 2.98],
  ['Alnasl', 18.097, -30.424, 2.99], ['Iota Scorpii', 17.793, -40.127, 2.99], ['Minkar', 12.169, -22.62, 3.0], ['Zeta Tauri', 5.627, 21.143, 3.0],
  ['Mu Scorpii', 16.864, -38.047, 3.0], ['Mebsuta', 6.732, 25.131, 3.06], ['Phi Sagittarii', 18.761, -26.991, 3.17], ['Megrez', 12.257, 57.033, 3.31],
  ['Tau Sagittarii', 19.116, -27.671, 3.32], ['Eta Scorpii', 17.202, -43.239, 3.33], ['Chertan', 11.237, 15.43, 3.33], ['Segin', 1.907, 63.67, 3.38],
  ['Meissa', 5.585, 9.934, 3.39], ['Wasat', 7.335, 21.982, 3.53], ['Ain', 4.477, 19.18, 3.53], ['Epsilon Crucis', 12.356, -60.401, 3.59],
  ['Zeta Scorpii', 16.91, -42.362, 3.6], ['Gama Tauri', 4.33, 15.628, 3.65], ['Eta Leonis', 10.122, 16.763, 3.5], ['Rasalas', 9.879, 26.007, 3.88],
]

const L = (a: string, b: string) => [a, b] as const
const CONSTELACOES: { nome: string; linhas: (readonly [string, string])[] }[] = [
  { nome: 'Cruzeiro do Sul', linhas: [L('Acrux', 'Gacrux'), L('Mimosa', 'Delta Crucis')] },
  { nome: 'Órion', linhas: [L('Betelgeuse', 'Bellatrix'), L('Betelgeuse', 'Alnitak'), L('Bellatrix', 'Mintaka'), L('Mintaka', 'Alnilam'), L('Alnilam', 'Alnitak'), L('Alnitak', 'Saiph'), L('Mintaka', 'Rigel'), L('Betelgeuse', 'Meissa'), L('Bellatrix', 'Meissa')] },
  { nome: 'Escorpião', linhas: [L('Acrab', 'Dschubba'), L('Dschubba', 'Pi Scorpii'), L('Dschubba', 'Sigma Scorpii'), L('Sigma Scorpii', 'Antares'), L('Antares', 'Tau Scorpii'), L('Tau Scorpii', 'Larawag'), L('Larawag', 'Mu Scorpii'), L('Mu Scorpii', 'Zeta Scorpii'), L('Zeta Scorpii', 'Eta Scorpii'), L('Eta Scorpii', 'Sargas'), L('Sargas', 'Iota Scorpii'), L('Iota Scorpii', 'Girtab'), L('Girtab', 'Shaula'), L('Shaula', 'Lesath')] },
  { nome: 'Sagitário', linhas: [L('Alnasl', 'Kaus Media'), L('Kaus Media', 'Kaus Australis'), L('Kaus Australis', 'Alnasl'), L('Kaus Media', 'Kaus Borealis'), L('Kaus Borealis', 'Phi Sagittarii'), L('Phi Sagittarii', 'Nunki'), L('Nunki', 'Tau Sagittarii'), L('Tau Sagittarii', 'Ascella'), L('Ascella', 'Phi Sagittarii'), L('Ascella', 'Kaus Australis')] },
  { nome: 'Cão Maior', linhas: [L('Mirzam', 'Sirius'), L('Sirius', 'Adhara'), L('Adhara', 'Wezen'), L('Wezen', 'Aludra'), L('Sirius', 'Wezen')] },
  { nome: 'Leão', linhas: [L('Regulus', 'Eta Leonis'), L('Eta Leonis', 'Algieba'), L('Algieba', 'Rasalas'), L('Rasalas', 'Epsilon Leonis'), L('Algieba', 'Zosma'), L('Zosma', 'Denebola'), L('Denebola', 'Chertan'), L('Chertan', 'Regulus')] },
  { nome: 'Gêmeos', linhas: [L('Castor', 'Pollux'), L('Castor', 'Mebsuta'), L('Mebsuta', 'Tejat'), L('Pollux', 'Wasat'), L('Wasat', 'Alhena')] },
  { nome: 'Touro', linhas: [L('Aldebaran', 'Gama Tauri'), L('Gama Tauri', 'Ain'), L('Ain', 'Elnath'), L('Aldebaran', 'Zeta Tauri')] },
  { nome: 'Centauro', linhas: [L('Alfa Centauri', 'Hadar'), L('Hadar', 'Epsilon Centauri'), L('Epsilon Centauri', 'Zeta Centauri'), L('Zeta Centauri', 'Eta Centauri'), L('Epsilon Centauri', 'Muhlifain'), L('Muhlifain', 'Delta Centauri'), L('Zeta Centauri', 'Menkent')] },
  { nome: 'Ursa Maior', linhas: [L('Dubhe', 'Merak'), L('Merak', 'Phecda'), L('Phecda', 'Megrez'), L('Megrez', 'Dubhe'), L('Megrez', 'Alioth'), L('Alioth', 'Mizar'), L('Mizar', 'Alkaid')] },
  { nome: 'Cassiopeia', linhas: [L('Caph', 'Schedar'), L('Schedar', 'Gama Cassiopeia'), L('Gama Cassiopeia', 'Ruchbah'), L('Ruchbah', 'Segin')] },
  { nome: 'Corvo', linhas: [L('Gienah', 'Algorab'), L('Algorab', 'Kraz'), L('Kraz', 'Minkar'), L('Minkar', 'Gienah')] },
]

const rad = Math.PI / 180

function juliano(ms: number) { return ms / 86400000 + 2440587.5 }

function altAz(raH: number, decD: number, lst: number, lat: number) {
  const H = (lst - raH * 15) * rad, d = decD * rad, f = lat * rad
  const alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H))
  const az = Math.atan2(-Math.sin(H) * Math.cos(d), Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H))
  return { alt: alt / rad, az: (az / rad + 360) % 360 }
}

// Projeção azimutal: zênite no centro, horizonte na borda. Norte em cima, Leste à esquerda (como quem olha pra cima).
function projeta(alt: number, az: number) {
  const r = (90 - alt) / 90
  return { x: 50 - 46 * r * Math.sin(az * rad), y: 50 - 46 * r * Math.cos(az * rad) }
}

export function fusoBrasil(lon: number) { return lon < -66.8 ? -5 : lon < -57.5 ? -4 : -3 }

const FASES = ['Lua nova', 'Lua crescente', 'Quarto crescente', 'Lua crescente gibosa', 'Lua cheia', 'Lua minguante gibosa', 'Quarto minguante', 'Lua minguante']

const CORES: Record<string, string> = {
  Betelgeuse: '#ffb07a', Antares: '#ff9a6b', Aldebaran: '#ffc08a', Arcturus: '#ffd29a', Pollux: '#ffd9a8', Mirach: '#ffc59a', Alphard: '#ffcf9e', Gacrux: '#ffb38a', Dubhe: '#ffdcaa', Enif: '#ffc796', Kochab: '#ffcf9a',
  Rigel: '#bcd3ff', Spica: '#b8ccff', Achernar: '#bcd0ff', Hadar: '#c2d4ff', Acrux: '#c4d6ff', Mimosa: '#c0d2ff', Regulus: '#cfdcff', Vega: '#d6e2ff', Bellatrix: '#c4d6ff', Alnilam: '#c2d4ff', Alnitak: '#c4d6ff', Mintaka: '#c8d8ff', Shaula: '#c4d6ff', Adhara: '#c6d6ff', Sirius: '#dfe8ff', Canopus: '#fff6e6', Capella: '#fff1cf', Procyon: '#fff7e8',
}

export interface CeuReal {
  estrelas: { x: number; y: number; mag: number; nome: string; cor: string }[]
  via: { x: number; y: number; forca: number }[][]
  linhas: { x1: number; y1: number; x2: number; y2: number }[]
  rotulos: { x: number; y: number; nome: string }[]
  lua: { x: number; y: number; visivel: boolean; ilum: number; crescendo: boolean; fase: string }
}

export function calculaCeu(dataISO: string, hora: string, lat: number, lon: number): CeuReal {
  const [h, m] = (hora || '21:00').split(':').map(Number)
  const local = new Date(dataISO + 'T00:00:00Z').getTime() + ((h || 0) * 60 + (m || 0)) * 60000
  const ms = local - fusoBrasil(lon) * 3600000
  const jd = juliano(ms)
  const d = jd - 2451545
  const gmst = 280.46061837 + 360.98564736629 * d
  const lst = ((gmst + lon) % 360 + 360) % 360

  const pos = new Map<string, { x: number; y: number; alt: number }>()
  const estrelas: CeuReal['estrelas'] = []
  for (const [nome, ra, dec, mag] of ESTRELAS) {
    const { alt, az } = altAz(ra, dec, lst, lat)
    if (alt < 0) continue
    const p = projeta(alt, az)
    pos.set(nome, { ...p, alt })
    estrelas.push({ ...p, mag, nome, cor: CORES[nome] || '#fff8ee' })
  }
  const linhas: CeuReal['linhas'] = []
  const rotulos: CeuReal['rotulos'] = []
  for (const c of CONSTELACOES) {
    const pts: { x: number; y: number }[] = []
    for (const [a, b] of c.linhas) {
      const pa = pos.get(a), pb = pos.get(b)
      if (pa && pb) { linhas.push({ x1: pa.x, y1: pa.y, x2: pb.x, y2: pb.y }); pts.push(pa, pb) }
    }
    if (pts.length >= 4) {
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length, cy = Math.max(...pts.map(p => p.y))
      rotulos.push({ x: cx, y: Math.min(94, cy + 4), nome: c.nome === 'Órion' && pos.has('Alnilam') ? 'Órion · Três Marias' : c.nome })
    }
  }

  // Lua (precisão de ~1°, suficiente para o desenho) e fase pela elongação com o Sol.
  const Lm = 218.316 + 13.176396 * d, Mm = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d
  const lonL = Lm + 6.289 * Math.sin(Mm * rad), latL = 5.128 * Math.sin(F * rad)
  const g = 357.529 + 0.98560028 * d
  const lonS = 280.459 + 0.98564736 * d + 1.915 * Math.sin(g * rad) + 0.02 * Math.sin(2 * g * rad)
  const eps = 23.439 * rad
  const raL = Math.atan2(Math.sin(lonL * rad) * Math.cos(eps) - Math.tan(latL * rad) * Math.sin(eps), Math.cos(lonL * rad)) / rad
  const decL = Math.asin(Math.sin(latL * rad) * Math.cos(eps) + Math.cos(latL * rad) * Math.sin(eps) * Math.sin(lonL * rad)) / rad
  const lp = altAz(((raL + 360) % 360) / 15, decL, lst, lat)
  const elong = ((lonL - lonS) % 360 + 360) % 360
  const ilum = (1 - Math.cos(elong * rad)) / 2
  const fase = FASES[Math.round(elong / 45) % 8]
  const pl = projeta(Math.max(lp.alt, 0), lp.az)

  // Via Láctea: plano galáctico (b = 0) convertido para o céu local
  const aN = 192.85948 * rad, dN = 27.12825 * rad, lN = 122.93192
  const via: CeuReal['via'] = []
  let trecho: CeuReal['via'][number] = []
  for (let l = 0; l <= 360; l += 4) {
    const dl = (lN - l) * rad
    const dec = Math.asin(Math.cos(dN) * Math.cos(dl))
    const ra = aN + Math.atan2(Math.sin(dl), -Math.sin(dN) * Math.cos(dl))
    const { alt, az } = altAz((((ra / rad) % 360) + 360) % 360 / 15, dec / rad, lst, lat)
    if (alt > -25) {
      const p = projeta(alt, az)
      const dc = Math.min(l, 360 - l)
      trecho.push({ ...p, forca: 0.35 + 0.65 * Math.max(0, 1 - dc / 70) })
    } else if (trecho.length) { via.push(trecho); trecho = [] }
  }
  if (trecho.length) via.push(trecho)

  return { estrelas, linhas, rotulos, via, lua: { ...pl, visivel: lp.alt > 0, ilum, crescendo: elong < 180, fase } }
}
