import { useEffect, useRef } from 'react'

// Draw once per viewport size. Each nearer contour hides the slopes behind it.
function draw(canvas: HTMLCanvasElement, stars: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.clientWidth, h = canvas.clientHeight
  const scale = Math.min(2, devicePixelRatio)
  canvas.width = w * scale
  canvas.height = h * scale
  ctx.scale(scale, scale)
  let seed = 1463
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  // Stars stay behind the planet as its position changes.
  const sky = stars.getContext('2d')
  if (!sky) return
  stars.width = canvas.width
  stars.height = canvas.height
  sky.scale(scale,scale)
  for (let i = 0; i < w*h/1350; i++) {
    const x = random()*w, y = random()*h
    const behindText = y < 105 || (x < (w < 760 ? .92 : .57)*w && y < .68*h && y > .2*h)
    const r = (random() ** 5 * 1.3 + .36) * (behindText ? .44 : 1)
    sky.fillStyle = 'rgba(206,232,255,' + (.15 + random()*.7) + ')'
    sky.beginPath()
    sky.arc(x,y,r,0,Math.PI*2)
    sky.fill()
    if (r > 1.54) {
      sky.fillRect(x-4,y-.3,8,.6)
      sky.fillRect(x-.3,y-4,.6,8)
    }
  }
  const mobile = w < 760
  const depth = mobile ? .38 : Math.min(1,w/h*.67)
  const bell = (v:number) => Math.exp(-v*v)
  const columns = Math.ceil(w/10)
  let last: number[] = []
  for (let j = 0; j <= 115; j++) {
    const z = j/115
    const row = []
    const dx = w/columns
    ctx.beginPath()
    for (let i = 0; i <= columns; i++) {
      const x = i/columns
      const u = x + .09*Math.sin(6*z+3*x) + .025*Math.sin(15*z+10*x)
      const ridge = .32*bell((u-.79)/.145)*bell((z-.35)/.29)
        + .24*bell((u-.60)/.16)*bell((z-.51)/.24)
        + .18*bell((u-1.02)/.15)*bell((z-.63)/.23)
        + .14*bell((u-.01)/.21)*bell((z-.42)/.23)
      const ripples = .037*Math.sin(19*u+z*11) + .023*Math.sin(41*x-z*13)
        + .013*Math.sin(70*u+z*24) + .005*Math.sin(130*x+z*30)
      const y = h*(.78+.33*z-depth*(ridge + ripples*(.48+ridge*2)))
      row.push(y)
      ctx.lineTo(i*dx,y)
    }
    ctx.lineTo(w,h)
    ctx.lineTo(0,h)
    ctx.closePath()
    ctx.fillStyle = '#061327'
    ctx.fill()
    const light = Math.max(0, 1 - Math.abs(z-.35)*1.55)
    ctx.strokeStyle = 'rgba(66,165,255,'+(.12+.67*light)+')'
    ctx.lineWidth = .85
    ctx.stroke()
    if (last.length) {
      ctx.beginPath()
      row.forEach((y,i) => {
        ctx.moveTo(i*dx,y)
        ctx.lineTo(i*dx,last[i])
      })
      ctx.strokeStyle = 'rgba(94,185,255,'+(.04+.34*light)+')'
      ctx.stroke()
      ctx.fillStyle = 'rgba(170,230,255,'+light+')'
      row.forEach((y,i) => {
        if (random() < .16) ctx.fillRect(i*dx-1,y-1,2,2)
      })
    }
    last = row
  }
}

export default function Terrain() {
  const ref = useRef<HTMLCanvasElement>(null)
  const stars = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const sky = stars.current!
    const observer = new ResizeObserver(() => draw(canvas,sky))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])
  return <div className="landscape">
    <canvas ref={stars} className="stars"/>
    <div className="planet"><i/><i/></div>
    <canvas ref={ref} className="terrain"/>
  </div>
}
