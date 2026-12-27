import fragment from './flight.frag?raw'

type Target = { progress: number; x: number; y: number }
type Fields = { volume: Uint8Array; map: Uint8Array; jitter: Uint8Array }
let fields: Promise<Fields> | undefined

// Generating the material should never block layout, navigation or touch input.
function prepare() {
  return (fields ??= new Promise<Fields>((resolve, reject) => {
    const worker = new Worker(new URL('./atmosphere.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (event) => {
      resolve(event.data)
      worker.terminate()
    }
    worker.onerror = (event) => {
      reject(new Error(event.message))
      worker.terminate()
      fields = undefined
    }
  }))
}

const vertex = `#version 300 es
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2,gl_VertexID & 2);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`

function link(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  const log = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader))
  gl.deleteProgram(program)
  throw new Error('Cloud shader failed: ' + log?.join(' '))
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
const bell = (x: number) => Math.exp(-x * x)

// The same progress always returns the same camera. Apply a uniform wind
// translation to the world by tracing from the eye in air-relative coordinates.
function camera(p: number, x: number, y: number, seconds: number, eye: Float32Array, basis: Float32Array) {
  const z = 50 * (0.72 * p + 0.28 * smooth(p))
  eye[0] =
    1.05 * Math.sin(z * 0.152) + 0.35 * Math.sin(z * 0.29) + x * 0.42 - 0.42 * Math.sin(seconds * 0.013)
  eye[1] =
    6.45 - 2.22 * bell((z - 25) / 6) - 1.91 * bell((z - 38) / 2.5) + 0.21 * Math.cos(0.23 * z) + y * 0.22
  eye[2] = z
  const yaw = 0.057 * Math.cos(0.15 * z) + x * 0.041
  const pitch = -0.145 + 0.098 * bell((z - 16) / 8) + 0.093 * bell((z - 36) / 5) + y * 0.036
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    a = Math.cos(pitch),
    b = Math.sin(pitch)
  basis[0] = c
  basis[1] = 0
  basis[2] = -s
  basis[3] = -s * b
  basis[4] = a
  basis[5] = -c * b
  basis[6] = s * a
  basis[7] = b
  basis[8] = c * a
}

function renderer(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, target: Target, data: Fields) {
  const program = link(gl)
  gl.useProgram(program)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  const loc = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = {
    resolution: loc('resolution'),
    historyScale: loc('historyScale'),
    eye: loc('eye'),
    basis: loc('basis'),
    lastEye: loc('lastEye'),
    lastBasis: loc('lastBasis'),
    phase: loc('daylightPhase'),
    sample: loc('samplePhase'),
    reuse: loc('reuse'),
    quality: loc('quality'),
  }
  const textures: WebGLTexture[] = []
  function texture(unit: number, type: number, repeat = false) {
    const tex = gl.createTexture()!
    textures.push(tex)
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(type, tex)
    gl.texParameteri(type, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(type, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(type, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    gl.texParameteri(type, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    return tex
  }
  texture(0, gl.TEXTURE_3D, true)
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, 64, 64, 64, 0, gl.RG, gl.UNSIGNED_BYTE, data.volume)
  texture(1, gl.TEXTURE_2D)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 320, 0, gl.RGBA, gl.UNSIGNED_BYTE, data.map)
  texture(2, gl.TEXTURE_2D)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, data.jitter)
  ;['material', 'weather', 'blueNoise', 'history'].forEach((key, i) => gl.uniform1i(loc(key), i))
  const buffers = [0, 1].map(() => ({ texture: texture(3, gl.TEXTURE_2D), fbo: gl.createFramebuffer()! }))
  const eye = new Float32Array(3),
    basis = new Float32Array(9)
  const previous = new Float32Array(3),
    rotation = new Float32Array(9)
  let frame = 0,
    last = 0,
    time = 0,
    write = 0,
    valid = false,
    phase = 0
  let progress = clamp(target.progress),
    x = 0,
    y = 0,
    velocity = 0
  let budget = 1,
    cost = 1 / 60,
    stableTime = 0,
    renderWidth = 1,
    renderHeight = 1
  let allocated = false
  function release() {
    cancelAnimationFrame(frame)
    observer.disconnect()
    for (const buffer of buffers) gl.deleteFramebuffer(buffer.fbo)
    for (const tex of textures) gl.deleteTexture(tex)
    gl.deleteProgram(program)
    canvas.classList.remove('ready')
  }
  // Reserve both history surfaces once at the maximum supported resolution.
  // Adjust only the drawn rectangle under load, keeping the previous frame.
  function setBudget(next: number) {
    budget = next
    renderWidth = Math.max(1, Math.round(canvas.width * Math.sqrt(budget)))
    renderHeight = Math.max(1, Math.round(canvas.height * Math.sqrt(budget)))
    gl.viewport(0, 0, renderWidth, renderHeight)
    gl.uniform2f(uniforms.resolution, renderWidth, renderHeight)
    stableTime = 0
    cost = 1 / 60
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    const mobile = w < 760 || matchMedia('(pointer:coarse)').matches
    const ceiling = mobile ? 690000 : 1160000
    const pixels = Math.min(w * h * Math.min(devicePixelRatio, 1.6) ** 2, ceiling)
    const ratio = Math.sqrt(pixels / (w * h))
    const width = Math.max(1, Math.round(w * ratio)),
      height = Math.max(1, Math.round(h * ratio))
    gl.uniform1f(uniforms.quality, mobile ? 0.45 : 1)
    if (allocated && width === canvas.width && height === canvas.height) return
    canvas.width = width
    canvas.height = height
    setBudget(budget)
    for (const buffer of buffers) {
      gl.bindTexture(gl.TEXTURE_2D, buffer.texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer.fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, buffer.texture, 0)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        release()
        canvas.classList.add('fallback')
        return false
      }
    }
    allocated = true
    valid = false
    return true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  if (resize() === false) return
  function draw(now: number) {
    const interval = Math.max(0, (now - last) * 0.001)
    const dt = Math.min(0.075, interval)
    const delta = target.progress - progress
    const moving =
      Math.abs(delta) > 0.00006 ||
      Math.abs(velocity) > 0.0001 ||
      Math.abs(target.x - x) + Math.abs(target.y - y) > 0.004
    if (last && moving && interval < 0.1) {
      // Ignore isolated late frames. Recover more slowly to avoid oscillation.
      cost += (Math.min(interval, 0.04) - cost) * 0.1
      stableTime += dt
      if (stableTime > 0.4 && cost > 0.0205 && budget > 0.36) {
        setBudget(Math.max(0.36, budget * 0.8))
      } else if (stableTime > 2.5 && cost < 0.0176 && budget < 1) {
        setBudget(Math.min(1, budget * 1.12))
      }
    }
    if (last && !moving && interval < 0.031 && valid) {
      frame = requestAnimationFrame(draw)
      return
    }
    last = now
    time += dt
    // Critically damped spring, integrated analytically at variable frame times.
    const spring = 10,
      decay = Math.exp(-spring * dt)
    const v = velocity - spring * delta
    const next = target.progress + (-delta + v * dt) * decay
    velocity = (velocity - spring * v * dt) * decay
    const old = progress
    progress = clamp(next)
    x += (target.x - x) * (1 - Math.exp(-dt * 3))
    y += (target.y - y) * (1 - Math.exp(-dt * 3))
    camera(progress, x, y, time, eye, basis)
    const travel = Math.hypot(eye[0] - previous[0], eye[1] - previous[1], eye[2] - previous[2])
    const weight = valid ? 0.84 * Math.exp(-travel * 1.75 - Math.abs(progress - old) * 6) : 0
    gl.uniform3fv(uniforms.eye, eye)
    gl.uniform3fv(uniforms.lastEye, previous)
    gl.uniformMatrix3fv(uniforms.basis, false, basis)
    gl.uniformMatrix3fv(uniforms.lastBasis, false, rotation)
    gl.uniform1f(uniforms.phase, progress)
    gl.uniform1f(uniforms.reuse, weight)
    gl.uniform1f(uniforms.sample, phase)
    phase = (phase + 0.61803398875) % 1
    gl.bindTexture(gl.TEXTURE_2D, buffers[1 - write].texture)
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffers[write].fbo)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null)
    gl.blitFramebuffer(
      0,
      0,
      renderWidth,
      renderHeight,
      0,
      0,
      canvas.width,
      canvas.height,
      gl.COLOR_BUFFER_BIT,
      budget === 1 ? gl.NEAREST : gl.LINEAR,
    )
    gl.uniform2f(uniforms.historyScale, renderWidth / canvas.width, renderHeight / canvas.height)
    if (!valid) canvas.classList.add('ready')
    valid = true
    previous.set(eye)
    rotation.set(basis)
    write = 1 - write
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return release
}

export function startFlight(canvas: HTMLCanvasElement, target: Target) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false })
  if (!gl) return
  let stopped = false,
    dispose: (() => void) | undefined
  prepare()
    .then((data) => {
      if (!stopped && !gl.isContextLost()) dispose = renderer(gl, canvas, target, data)
    })
    .catch((error) => {
      if (!stopped) {
        console.error(error)
        canvas.classList.add('fallback')
      }
    })
  return () => {
    stopped = true
    dispose?.()
  }
}
