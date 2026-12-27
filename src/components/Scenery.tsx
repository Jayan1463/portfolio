import { useEffect, useRef } from 'react'
import Meteors from './Meteors'
import { startFlight } from './flight'
import Terrain from './Terrain'

export default function Scenery({clouds}: {clouds: boolean}) {
  const ref = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const layer = ref.current!
    const page = layer.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const sky = canvas.current
    const target = {progress:0,x:0,y:0}
    let stop: (()=>void) | undefined
    let frame = 0
    let range = 1
    function render() {
      frame = 0
      const progress = Math.max(0,Math.min(1,window.scrollY/range))
      const depth = Math.sin(Math.PI*progress)
      target.progress = progress
      if (sky) return
      layer.style.setProperty('--depth',String(motion.matches ? depth : 0))
      layer.style.setProperty('--pan',String(motion.matches ? Math.sin(2*Math.PI*progress) : 0))
    }
    function requestRender() {
      // Flight reads this scalar on its own animation frame.
      if (sky) {
        render()
        return
      }
      if (!frame) frame = requestAnimationFrame(render)
    }
    function resize() {
      range = Math.max(1,page.offsetHeight-innerHeight)
      requestRender()
    }
    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse') return
      target.x = event.clientX/innerWidth-.5
      target.y = .5-event.clientY/innerHeight
      if (sky) return
      layer.style.setProperty('--x',String(event.clientX/innerWidth-.5))
      layer.style.setProperty('--y',String(event.clientY/innerHeight-.5))
    }
    function reset() {
      target.x = target.y = 0
      layer.style.removeProperty('--x')
      layer.style.removeProperty('--y')
      requestRender()
    }
    function start() {
      stop?.()
      stop = undefined
      reset()
      if (sky && motion.matches) stop = startFlight(sky,target)
      sky?.classList.toggle('fallback',!stop)
    }
    function lost(event:Event) {
      event.preventDefault()
      sky?.classList.add('fallback')
      stop?.()
      stop = undefined
    }
    const observer = new ResizeObserver(resize)
    observer.observe(page)
    window.addEventListener('resize',resize)
    window.addEventListener('scroll',requestRender,{passive:true})
    page.addEventListener('pointermove',move)
    page.addEventListener('pointerleave',reset)
    motion.addEventListener('change',start)
    sky?.addEventListener('webglcontextlost',lost)
    sky?.addEventListener('webglcontextrestored',start)
    resize()
    target.progress = window.scrollY/range
    start()
    return () => {
      stop?.()
      sky?.removeEventListener('webglcontextlost',lost)
      sky?.removeEventListener('webglcontextrestored',start)
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize',resize)
      window.removeEventListener('scroll',requestRender)
      page.removeEventListener('pointermove',move)
      page.removeEventListener('pointerleave',reset)
      motion.removeEventListener('change',start)
    }
  },[clouds])
  return <div className="scenery" ref={ref} aria-hidden="true">
    {clouds ? <div className="evening"><canvas className="flight" ref={canvas}/></div> : <Terrain/>}
    <Meteors/>
  </div>
}
