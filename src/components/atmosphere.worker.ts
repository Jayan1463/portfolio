// All fields are generated once, in world coordinates, independent of the flight.
// One world unit represents roughly 250 m.
let seed = 1463
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (x: number, y: number, t: number) => x + (y - x) * t

// Wrap only the small material texture. The much larger weather map never repeats.
function lattice(n: number) {
  const gradients = new Float32Array(n ** 3 * 3)
  const sites = new Float32Array(gradients.length)
  for (let i = 0; i < gradients.length; i += 3) {
    const a = random() * 2 * Math.PI,
      z = random() * 2 - 1,
      r = Math.sqrt(1 - z * z)
    gradients[i] = r * Math.cos(a)
    gradients[i + 1] = r * Math.sin(a)
    gradients[i + 2] = z
    for (let j = 0; j < 3; j++) sites[i + j] = 0.07 + 0.86 * random()
  }
  const index = (x: number, y: number, z: number) =>
    3 * (((x + n) % n) + n * (((y + n) % n) + n * ((z + n) % n)))
  function dot(x: number, y: number, z: number, i: number, j: number, k: number) {
    const id = index(i, j, k)
    return gradients[id] * (x - i) + gradients[id + 1] * (y - j) + gradients[id + 2] * (z - k)
  }
  function perlin(x: number, y: number, z: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z)
    const u = fade(x - i),
      v = fade(y - j),
      w = fade(z - k)
    const row = (b: number, c: number) => mix(dot(x, y, z, i, b, c), dot(x, y, z, i + 1, b, c), u)
    return mix(mix(row(j, k), row(j + 1, k), v), mix(row(j, k + 1), row(j + 1, k + 1), v), w)
  }
  function worley(x: number, y: number, z: number) {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z)
    let nearest = 1
    for (let a = i - 1; a <= i + 1; a++)
      for (let b = j - 1; b <= j + 1; b++)
        for (let c = k - 1; c <= k + 1; c++) {
          const id = index(a, b, c)
          const dx = x - a - sites[id],
            dy = y - b - sites[id + 1],
            dz = z - c - sites[id + 2]
          nearest = Math.min(nearest, dx * dx + dy * dy + dz * dz)
        }
    return 1 - Math.sqrt(nearest)
  }
  return { perlin, worley }
}

function material() {
  const n = 64
  const data = new Uint8Array(n ** 3 * 2)
  const layers = [4, 8, 16].map(lattice)
  for (let i = 0; i < n ** 3; i++) {
    const x = (i % n) / n,
      y = (Math.floor(i / n) % n) / n,
      z = Math.floor(i / (n * n)) / n
    let perlin = 0,
      cells = 0
    for (let octave = 0; octave < 3; octave++) {
      const f = 4 << octave
      const layer = layers[octave]
      perlin += layer.perlin(x * f, y * f, z * f) / (1 << octave)
      cells += layer.worley(x * f, y * f, z * f) / (1 << octave)
    }
    data[i * 2] = Math.round(255 * clamp(0.5 + perlin * 0.82))
    data[i * 2 + 1] = Math.round(255 * clamp(cells / 1.75))
  }
  return data
}

// Independent weather systems: cloud deck height, convection, elevated mist.
// Values span x [-64,64], z [-8,152]. The camera never defines the field.
function weather() {
  const map = new Uint8Array(256 * 320 * 4)
  const { perlin } = lattice(32)
  const fronts = [
    // x, z, crosswind and downwind radii, summit rise
    [-8, 11, 3.8, 3.2, 3.4],
    [10, 13, 4, 3, 3.8],
    [-5.5, 17, 3.7, 3.8, 5.1],
    [-8.2, 19, 3.8, 3.1, 4.4],
    [5.8, 21, 3.6, 4.8, 5.6],
    [8.3, 18, 3.1, 3.7, 3.6],
    [-8, 24, 5, 4, 4.7],
    [-4.3, 26, 2.8, 2.8, 3.2],
    [-3.4, 31, 2.8, 3, 3.2],
    [8.2, 33, 3.6, 4.3, 4.8],
    [15, 35, 5, 4, 4],
    [-10, 39, 4, 4, 4.7],
    [6, 43, 3.8, 3.4, 3.6],
    [-12, 49, 5, 4, 4.5],
    [12, 55, 4, 5, 5.6],
    [-14, 62, 5.5, 7, 4.6],
    [19, 70, 5, 6, 4.8],
    [-4, 77, 5, 6, 3.5],
  ]
  for (let i = 0; i < map.length; i += 4) {
    const x = (((i / 4) % 256) + 0.5) * 0.5 - 64,
      z = (Math.floor(i / 1024) + 0.5) * 0.5 - 8
    const dx = x + perlin(x * 0.16 + 16, z * 0.16 + 2, 1.9) * 1.45
    const dz = z + perlin(x * 0.13 + 16, z * 0.13 + 2, 9.2) * 1.5
    let lift = 0
    for (const [cx, cz, rx, rz, h] of fronts) {
      const d = ((dx - cx) / rx) ** 2 + ((dz - cz) / rz) ** 2
      if (d < 1) lift = Math.max(lift, h * (1 - d) ** 0.85)
    }
    const base = perlin(x * 0.074 + 12, z * 0.074 + 3, 0.6)
    const pockets = perlin(dx * 0.175 + 16, dz * 0.175 + 2, 4.23)
    const veil =
      Math.exp(-((dx - 1) ** 2 / 27 + (dz - 26) ** 2 / 4)) +
      0.68 * Math.exp(-((dx + 1) ** 2 / 61 + (dz - 38) ** 2 / 3))
    map[i] = 255 * clamp(0.46 + base * 0.74 + pockets * 0.28)
    map[i + 1] = 255 * clamp((lift + Math.max(0, base + 0.065) * 2.5 + pockets * 0.97) / 12)
    map[i + 2] = 255 * clamp(veil)
    map[i + 3] = 255 * clamp(0.55 + perlin(x * 0.06 + 12, z * 0.05 + 1, 17.3))
  }
  return map
}

// Periodic best-candidate noise. Newly assigned samples prefer the largest void.
function blueNoise() {
  const tile = new Uint8Array(4096)
  const distances = new Float32Array(4096).fill(1e4)
  const free = Array.from({ length: 4096 }, (_, i) => i)
  for (let rank = 0; rank < 4096; rank++) {
    let best = 0
    for (let i = 0; i < 24; i++) {
      const choice = Math.floor(random() * free.length)
      if (distances[free[choice]] > distances[free[best]]) best = choice
    }
    const point = free[best]
    tile[point] = rank >> 4
    free[best] = free[free.length - 1]
    free.pop()
    for (const idx of free) {
      const a = Math.abs((idx % 64) - (point % 64)),
        b = Math.abs((idx >> 6) - (point >> 6))
      distances[idx] = Math.min(distances[idx], Math.min(a, 64 - a) ** 2 + Math.min(b, 64 - b) ** 2)
    }
  }
  return tile
}

const fields = { volume: material(), map: weather(), jitter: blueNoise() }
self.postMessage(fields, { transfer: Object.values(fields).map((field) => field.buffer) })
