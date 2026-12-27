import { useEffect, useRef } from 'react'
import Meteors from './Meteors'
import Terrain from './Terrain'

export default function Scenery({clouds}: {clouds: boolean}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const layer = ref.current!
    const page = layer.parentElement!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let frame = 0
    let range = 1
    function render() {
      frame = 0
      const progress = Math.max(0,Math.min(1,window.scrollY/range))
      const depth = Math.sin(Math.PI*progress)
      // The landscape opens up at the intro and again at Contact.
      const shade = Math.min(1,progress*10,(1-progress)*13)
      layer.style.setProperty('--shade',String(shade))
      layer.style.setProperty('--depth',String(motion.matches ? depth : 0))
      layer.style.setProperty('--pan',String(motion.matches ? Math.sin(2*Math.PI*progress) : 0))
    }
    function requestRender() {
      if (!frame) frame = requestAnimationFrame(render)
    }
    function resize() {
      range = Math.max(1,page.offsetHeight-innerHeight)
      requestRender()
    }
    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse') return
      layer.style.setProperty('--x',String(event.clientX/innerWidth-.5))
      layer.style.setProperty('--y',String(event.clientY/innerHeight-.5))
    }
    function reset() {
      layer.style.removeProperty('--x')
      layer.style.removeProperty('--y')
      requestRender()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(page)
    window.addEventListener('resize',resize)
    window.addEventListener('scroll',requestRender,{passive:true})
    page.addEventListener('pointermove',move)
    page.addEventListener('pointerleave',reset)
    motion.addEventListener('change',reset)
    resize()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize',resize)
      window.removeEventListener('scroll',requestRender)
      page.removeEventListener('pointermove',move)
      page.removeEventListener('pointerleave',reset)
      motion.removeEventListener('change',reset)
    }
  },[])
  return <div className="scenery" ref={ref} aria-hidden="true">
    {clouds ? <div className="evening"><div className="cloud-bank"/></div> : <Terrain/>}
    <Meteors/>
  </div>
}
