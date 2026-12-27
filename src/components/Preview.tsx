import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, X, ZoomIn, ZoomOut } from 'lucide-react'
import workflow from '../assets/ci.yml?raw'

const galleries = {
  trail: [['final-route-ready.jpg','Route planner'],['final-route-details.jpg','Route details']],
  nexo: [['dashboard.webp','System overview'],['analytics.webp','System analytics']],
  kealvi: [['01-overview.webp','Workspace overview'],['02-poll-templates.webp','Poll templates']],
  pipeline: [['pipeline.png','Deployed page'],['','GitHub Actions workflow']],
}

export default function Preview({id, name}: {id: keyof typeof galleries, name: string}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const images = galleries[id]
  const [file, label] = images[index]
  function change(direction: number) {
    setIndex(current => (current+direction+images.length)%images.length)
    setZoom(false)
    viewport.current?.scrollTo(0,0)
  }
  return <div className={'preview '+id}>
    <button className="open-preview" aria-label={'Explore '+name} onClick={()=>dialog.current?.showModal()}>
      {images.slice(0,id==='trail'?2:1).map(([src,alt]) =>
        <img key={src} loading="lazy" decoding="async" src={'/work/'+src} alt={alt}/>)}
      <span><Expand size={17}/> {id==='pipeline'?'View workflow & page':'View screens'}</span>
    </button>
    <dialog ref={dialog} aria-label={name+' preview'} onClose={()=>{setZoom(false); setIndex(0); viewport.current?.scrollTo(0,0)}}
      onKeyDown={e=>{if(e.key==='ArrowRight') change(1); if(e.key==='ArrowLeft') change(-1)}}>
      <div className="bar">
        <strong>{name}</strong>
        {file && <button aria-label={zoom?'Zoom out':'Zoom in'} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>}
        <button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      <div ref={viewport} className={'screen'+(zoom?' zoom':'')}>
        {file ? <img loading="lazy" src={'/work/'+file} alt={label}/> : <pre>{workflow}</pre>}
      </div>
      <div className="bar">
        <button aria-label="Previous view" onClick={()=>change(-1)}><ArrowLeft/></button>
        <span aria-live="polite">{label} · {index+1}/{images.length}</span>
        <button aria-label="Next view" onClick={()=>change(1)}><ArrowRight/></button>
      </div>
    </dialog>
  </div>
}
