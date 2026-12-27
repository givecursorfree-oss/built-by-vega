import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Minus,Plus,type LucideIcon} from 'lucide-react'

type Props={
 items:readonly (readonly [string,string,LucideIcon])[]
 start:(name:string)=>void
}

export function Services({items,start}:Props){
 const [selected,select]=useState(0)
 const film=useRef<HTMLVideoElement>(null)
 useEffect(()=>{
  function follow(){
   const match=location.hash.match(/^#service(\d+)$/)
   if(match && items[+match[1]])select(+match[1])
  }
  follow()
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[items])
 useEffect(()=>{
  const video=film.current
  if(!video)return
  video.muted=true
  video.defaultMuted=true
  video.playsInline=true
  video.loop=true
  video.controls=false
  video.disablePictureInPicture=true
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(reduce)return
  const play=()=>{video.play().catch(()=>{})}
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting)play()
   else video.pause()
  },{threshold:.35})
  observer.observe(video)
  play()
  return ()=>observer.disconnect()
 },[])
 return <section id="services" aria-labelledby="sv-title">
  <div className="wrap section">
   <h2 id="sv-title">Our <em>Services</em></h2>
   <div className="sv-layout">
    <figure>
     <div className="sv-film">
      <video ref={film} src="vega.mp4?v=1227" poster="services-poster.jpg?v=1227" muted autoPlay loop playsInline preload="auto" controls={false} disablePictureInPicture disableRemotePlayback controlsList="nodownload nofullscreen noremoteplayback" onContextMenu={e=>e.preventDefault()}
       aria-label="From Ideas to Reality, a 28-second Built by Vega film"/>
     </div>
    </figure>
    <div className="sv-list">
     {items.map(([name,copy,Icon],i)=>{
      const active=selected===i
      return <div className="sv-row" key={name} id={'service'+i}>
       <h3><button aria-expanded={active} aria-controls={'sv-panel'+i} onClick={()=>select(active?-1:i)}>
        <Icon size={22} strokeWidth={1.6}/>{name}{active?<Minus/>:<Plus/>}
       </button></h3>
       <div hidden={!active} id={'sv-panel'+i}>
        <p>{copy}</p>
        <button className="sv-start" onClick={()=>start(name)}>Start a Project <ArrowUpRight size={16}/></button>
       </div>
      </div>
     })}
    </div>
   </div>
  </div>
 </section>
}
