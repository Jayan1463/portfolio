import { useEffect, useRef } from 'react'

type Meteor = { x: number; y: number; start: number; length: number; angle: number }

// Composite light trails separately so the cloud painting stays sharp at rest.
export default function Meteors() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext('2d')
    const page = canvas.closest('.portfolio')
    if (!context || !page) return
    const ctx = context
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let width = 0, height = 0, frame = 0, timer = 0, visible = false
    let meteors: Meteor[] = []

    function paint(now: number) {
      frame = 0
      ctx.clearRect(0,0,width,height)
      meteors = meteors.filter(m => now - m.start < 1400)
      for (const m of meteors) {
        const t = Math.max(0, (now-m.start)/1400)
        const distance = m.length*(1-(1-t)**2)
        const tail = Math.min(distance, m.length*.55)*(1-t)
        ctx.save()
        ctx.translate(m.x,m.y)
        ctx.rotate(m.angle)
        ctx.translate(-distance,0)
        ctx.globalAlpha = Math.sin(Math.PI*t)**.65
        const streak = ctx.createLinearGradient(0,0,tail,0)
        streak.addColorStop(0,'#fff9de')
        streak.addColorStop(.22,'#ffd4aa')
        streak.addColorStop(1,'#b6dfff00')
        ctx.fillStyle = streak
        ctx.beginPath()
        ctx.moveTo(0,-1.25)
        ctx.lineTo(tail,0)
        ctx.lineTo(0,1.25)
        ctx.fill()
        ctx.shadowBlur = 10
        ctx.shadowColor = '#ffba72'
        ctx.fillStyle = 'white'
        ctx.beginPath()
        ctx.arc(0,0,2,0,2*Math.PI)
        ctx.fill()
        ctx.restore()
      }
      if (meteors.length) frame = requestAnimationFrame(paint)
    }

    function launch(x:number,y:number) {
      if (document.hidden || !motion.matches || !visible || meteors.length >= 5) return
      meteors.push({x,y,start:performance.now(),length:Math.min(width*.4,470),angle:-.36-Math.random()*.32})
      if (!frame) frame = requestAnimationFrame(paint)
    }
    function click(event:Event) {
      if (!(event instanceof MouseEvent) || !(event.target instanceof Element) ||
        event.target.closest('button,a,nav,dialog') || window.getSelection()?.toString()) return
      const bounds = canvas.getBoundingClientRect()
      launch(event.clientX-bounds.left,event.clientY-bounds.top)
    }
    function schedule() {
      clearTimeout(timer)
      if (!visible || !motion.matches) {
        cancelAnimationFrame(frame)
        frame = 0
        meteors = []
        ctx.clearRect(0,0,width,height)
        return
      }
      const shower = () => {
        launch(width*(.59+Math.random()*.17),height*(.04+Math.random()*.12))
        timer = window.setTimeout(shower,7000+Math.random()*4000)
      }
      timer = window.setTimeout(shower,900)
    }
    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(devicePixelRatio,1.5)
      canvas.width = width*scale
      canvas.height = height*scale
      ctx.setTransform(scale,0,0,scale,0,0)
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    resize.observe(canvas)
    observer.observe(canvas)
    page.addEventListener('click',click)
    motion.addEventListener('change',schedule)
    return () => {
      resize.disconnect()
      observer.disconnect()
      page.removeEventListener('click',click)
      motion.removeEventListener('change',schedule)
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  },[])
  return <canvas className="meteors" ref={ref}/>
}
