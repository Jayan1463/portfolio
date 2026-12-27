import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export function useScrollPace() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let scroll: Lenis | undefined
    function configure() {
      scroll?.destroy()
      scroll = undefined
      if (!motion.matches) return
      scroll = new Lenis({
        autoRaf: true,
        lerp: .065,
        wheelMultiplier: .68,
        // Leave native touch inertia, zoom and gallery scrolling alone.
        syncTouch: false,
        prevent: node => node instanceof HTMLDialogElement,
      })
    }
    function follow(event: MouseEvent) {
      if (!scroll || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.altKey || event.ctrlKey || event.shiftKey ||
          !(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      const section = link && document.getElementById(link.hash.slice(1))
      if (!link || !section) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      const travel = Math.abs(section.getBoundingClientRect().top) / innerHeight
      scroll.scrollTo(section, {
        duration: Math.min(2.6, 1.15 + .22*travel),
        easing: t => t*t*(3-2*t),
        onComplete: () => {
          const heading = section.querySelector('h1,h2')
          if (event.detail === 0 && heading instanceof HTMLElement) {
            heading.tabIndex = -1
            heading.focus({preventScroll:true})
          }
        },
      })
    }
    configure()
    motion.addEventListener('change',configure)
    document.addEventListener('click',follow)
    return () => {
      motion.removeEventListener('change',configure)
      document.removeEventListener('click',follow)
      scroll?.destroy()
    }
  },[])
}
