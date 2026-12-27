import {useCallback,useEffect,useId,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent} from 'react'

type FooterLink={label:string,href?:string,onClick?:()=>void}
type FooterColumn={title:string,links:FooterLink[]}

const NOISE="url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.65 0'/></filter><rect width='180' height='180' filter='url(%23n)'/></svg>\")"

const CSS=`
.gf-root{container-type:inline-size;container-name:gf;position:relative;overflow:hidden;background:#07080c;color:#f4f4f5;-webkit-font-smoothing:antialiased}
.gf-root *,.gf-root *::before,.gf-root *::after{box-sizing:border-box}
.gf-glow{position:absolute;inset:0;z-index:0;pointer-events:none;isolation:isolate;-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 24%);mask-image:linear-gradient(180deg,transparent 0%,#000 24%)}
.gf-glow-motion{position:absolute;inset:0;transform-origin:50% 100%;transition:opacity 1.8s var(--gf-ease),transform 2.4s var(--gf-ease)}
.gf-root[data-glow-in='false'] .gf-glow-motion{opacity:.15;transform:translateY(12%) scaleY(.8)}
.gf-glow-base{position:absolute;inset:0;transform-origin:50% 100%}
.gf-blob{position:absolute;border-radius:50%;mix-blend-mode:screen;will-change:transform}
.gf-blob-a{left:-14%;bottom:-40%;width:70%;height:95%;opacity:.55}
.gf-blob-b{right:-16%;bottom:-36%;width:66%;height:88%;opacity:.5}
.gf-grain{position:absolute;inset:0;background-size:180px 180px;opacity:.18;mix-blend-mode:overlay;-webkit-mask-image:radial-gradient(130% 120% at 50% 100%,#000 0%,#000 38%,transparent 78%);mask-image:radial-gradient(130% 120% at 50% 100%,#000 0%,#000 38%,transparent 78%)}
.gf-root[data-drift='true'] .gf-blob-a{animation:gf-drift-a 19s ease-in-out infinite alternate}
.gf-root[data-drift='true'] .gf-blob-b{animation:gf-drift-b 25s ease-in-out infinite alternate}
.gf-root[data-drift='true'] .gf-glow-base{animation:gf-breathe 11s ease-in-out infinite}
@keyframes gf-drift-a{0%{transform:translate3d(-4%,3%,0) scale(1)}50%{transform:translate3d(8%,-4%,0) scale(1.15)}100%{transform:translate3d(-1%,1%,0) scale(.95)}}
@keyframes gf-drift-b{0%{transform:translate3d(5%,1%,0) scale(1.06)}50%{transform:translate3d(-9%,-5%,0) scale(.93)}100%{transform:translate3d(2%,3%,0) scale(1.12)}}
@keyframes gf-breathe{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.05);opacity:1}}
.gf-inner{position:relative;z-index:1;display:flex;justify-content:center;padding:140px 32px calc(32px + env(safe-area-inset-bottom,0px))}
.gf-card{position:relative;isolation:isolate;overflow:hidden;width:100%;max-width:1360px;background:#0c0d12;border:1px solid rgba(255,255,255,.12);border-radius:28px;padding:56px;box-shadow:inset 0 1px 0 0 rgba(255,255,255,.05),0 40px 120px -40px color-mix(in srgb,var(--gf-middle) 55%,transparent),0 30px 60px -30px rgba(0,0,0,.6)}
.gf-card-light{position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(620px circle at var(--gf-cx,50%) var(--gf-cy,0px),color-mix(in srgb,#fff 6%,transparent),transparent 70%);opacity:0;transition:opacity .7s var(--gf-ease)}
.gf-edge{position:absolute;inset:-1px;z-index:2;pointer-events:none;border-radius:inherit;padding:1px;background:radial-gradient(360px circle at var(--gf-cx,50%) var(--gf-cy,0px),color-mix(in srgb,var(--gf-core) 95%,white),transparent 70%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:0;transition:opacity .7s var(--gf-ease)}
.gf-topline{position:absolute;top:0;left:0;right:0;height:1px;z-index:2;pointer-events:none;background:linear-gradient(90deg,transparent 6%,color-mix(in srgb,var(--gf-core) 45%,rgba(255,255,255,.5)) 50%,transparent 94%);opacity:.75}
.gf-topline::after{content:"";position:absolute;left:20%;right:20%;top:0;height:28px;background:radial-gradient(50% 100% at 50% 0%,color-mix(in srgb,var(--gf-core) 14%,transparent),transparent);pointer-events:none}
.gf-card[data-hover='true'] .gf-card-light,.gf-card[data-hover='true'] .gf-edge{opacity:1}
.gf-grid{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1.5fr) repeat(3,minmax(0,1fr));column-gap:32px;row-gap:48px;align-items:start}
.gf-brand{min-width:0}
.gf-brand-link{display:inline-flex;align-items:center;gap:12px;max-width:100%;color:#f4f4f5;text-decoration:none;border-radius:8px}
.gf-logo{display:block;flex:none;height:42px;width:auto}
.gf-brand-name{font:600 16px/1.3 var(--font-ui);letter-spacing:-.03em;white-space:nowrap}
.gf-brand-name b{font-weight:700}
.gf-col{min-width:0;display:flex;flex-direction:column;gap:20px}
.gf-col-title{margin:0;color:#f4f4f5;font:600 14px/1.4 var(--font-ui);letter-spacing:-.01em}
.gf-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:flex-start;gap:12px}
.gf-list li{margin:0;padding:0;max-width:100%}
.gf-link{position:relative;display:inline-flex;align-items:center;max-width:100%;color:#a1a1aa;text-decoration:none;border-radius:4px;font:500 14px/1.5 var(--font-ui);transition:color .35s var(--gf-ease),opacity .35s var(--gf-ease)}
.gf-label{position:relative;display:inline-block;max-width:100%;transition:transform .5s var(--gf-ease)}
.gf-label-text{display:block;overflow-wrap:anywhere}
.gf-dot{position:absolute;left:0;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:var(--gf-accent);box-shadow:0 0 12px 1px var(--gf-accent);opacity:0;transform:scale(.2);transition:opacity .3s var(--gf-ease),transform .5s var(--gf-ease)}
.gf-link:focus-visible,.gf-brand-link:focus-visible,.gf-top:focus-visible{color:#fff;outline:none;box-shadow:0 0 0 2px #0c0d12,0 0 0 4px color-mix(in srgb,var(--gf-accent) 80%,transparent)}
.gf-link:focus-visible .gf-dot{opacity:1;transform:scale(1)}
.gf-link:focus-visible .gf-label{transform:translateX(13px)}
.gf-root[data-dim='true'] .gf-card:has(.gf-link:focus-visible) .gf-link:not(:focus-visible){opacity:.42}
.gf-bottom{position:relative;z-index:1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-top:96px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12)}
.gf-copy{margin:0;color:#a1a1aa;font:500 14px/1.5 var(--font-ui)}
.gf-top{appearance:none;display:inline-flex;align-items:center;gap:10px;height:38px;margin:0;padding:0 7px 0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.03);color:#a1a1aa;cursor:pointer;font:500 14px/1 var(--font-ui);white-space:nowrap;transition:color .35s var(--gf-ease),border-color .35s var(--gf-ease),background-color .35s var(--gf-ease)}
.gf-top-icon{position:relative;display:inline-block;flex:none;width:24px;height:24px;border-radius:50%;overflow:hidden;background:rgba(255,255,255,.09)}
.gf-arrow{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transition:transform .5s var(--gf-ease)}
.gf-arrow-2{transform:translateY(100%)}
.gf-wm-wrap{position:relative;z-index:1;margin-top:48px;margin-bottom:-56px;pointer-events:none;user-select:none}
.gf-wm{position:relative;display:block;margin-top:-.08em;text-align:center;white-space:nowrap;line-height:1;font-family:var(--font-ui);font-weight:700;transition:transform 1.6s var(--gf-ease),opacity 1.1s var(--gf-ease),filter 1.3s var(--gf-ease)}
.gf-root[data-wm-in='false'] .gf-wm{transform:translateY(45%);opacity:0;filter:blur(14px)}
.gf-wm-base,.gf-wm-hi{display:block;color:transparent;-webkit-text-fill-color:transparent;-webkit-background-clip:text;background-clip:text}
.gf-wm-base{-webkit-text-stroke:1px color-mix(in srgb,#fff 8%,transparent)}
.gf-wm-hi{position:absolute;inset:0;opacity:0;transition:opacity .7s var(--gf-ease)}
.gf-card[data-hover='true'] .gf-wm-hi{opacity:1}
.gf-wm-measure{position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;line-height:1;font-family:var(--font-ui);font-weight:700}
.gf-wm-link{position:absolute;inset:-.1em 0 0;z-index:3;pointer-events:auto;border-radius:12px}
.gf-link,.gf-brand-link,.gf-top,.gf-wm-link{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.gf-top:active,.gf-brand-link:active{transform:scale(.97)}
.gf-link:active{color:#fff}
@media (hover:hover) and (pointer:fine){
.gf-link:hover{color:#fff}
.gf-link:hover .gf-dot{opacity:1;transform:scale(1)}
.gf-link:hover .gf-label{transform:translateX(13px)}
.gf-top:hover{color:#fff;border-color:rgba(255,255,255,.26);background:rgba(255,255,255,.07)}
.gf-top:hover .gf-arrow{transform:translateY(-100%)}
.gf-top:hover .gf-arrow-2{transform:translateY(0)}
.gf-root[data-dim='true'] .gf-card:has(.gf-link:hover) .gf-link:not(:hover){opacity:.42}
}
@container gf (max-width:999px){
.gf-inner{padding:min(140px,120px) 24px calc(24px + env(safe-area-inset-bottom,0px))}
.gf-card{padding:40px}
.gf-grid{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:24px;row-gap:40px}
.gf-brand{grid-column:1/-1}
.gf-bottom{margin-top:64px}
.gf-wm-wrap{margin-top:36px;margin-bottom:-40px}
}
@container gf (max-width:639px){
.gf-inner{padding:96px 12px calc(12px + env(safe-area-inset-bottom,0px))}
.gf-card{padding:28px 22px}
.gf-grid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;row-gap:36px}
.gf-bottom{margin-top:48px;padding-top:20px}
.gf-wm-wrap{margin-top:28px;margin-bottom:-28px}
}
@media (prefers-reduced-motion:reduce){
.gf-root *{animation:none!important;transition-duration:.01ms!important}
.gf-root .gf-wm,.gf-root .gf-glow-motion{opacity:1!important;transform:none!important;filter:none!important}
}
`

function ArrowUp(){
 return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 10V2M6 2L2.5 5.5M6 2L9.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
}

function FooterAnchor({item}:{item:FooterLink}){
 const body=<><span className="gf-dot" aria-hidden="true"/><span className="gf-label"><span className="gf-label-text">{item.label}</span></span></>
 if(!item.href) return <span className="gf-link">{body}</span>
 return <a className="gf-link" href={item.href} onClick={item.onClick}>{body}</a>
}

export function GlowFooter({columns, homeHref='#home'}:{columns:FooterColumn[], homeHref?:string}){
 const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const rootRef=useRef<HTMLElement>(null)
 const cardRef=useRef<HTMLDivElement>(null)
 const wmWrapRef=useRef<HTMLDivElement>(null)
 const wmRef=useRef<HTMLDivElement>(null)
 const measureRef=useRef<HTMLSpanElement>(null)
 const pointer=useRef({cx:0,cy:0,mx:0,my:0,frame:0})
 const reduce=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches
 const [glowIn,setGlowIn]=useState(reduce)
 const [wmIn,setWmIn]=useState(reduce)
 const [fontSize,setFontSize]=useState<number|null>(null)
 const word='vega'

 useEffect(()=>{
  if(reduce || typeof IntersectionObserver==='undefined'){setGlowIn(true);setWmIn(true);return}
  const root=rootRef.current, wrap=wmWrapRef.current
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(entry.target===root && entry.isIntersecting){setGlowIn(true);observer.unobserve(entry.target)}
    if(entry.target===wrap && entry.intersectionRatio>=.25){setWmIn(true);observer.unobserve(entry.target)}
   }
  },{threshold:[0,.25,.5]})
  if(root) observer.observe(root)
  if(wrap) observer.observe(wrap)
  else setWmIn(true)
  return ()=>observer.disconnect()
 },[reduce])

 useLayoutEffect(()=>{
  const wrap=wmWrapRef.current, measure=measureRef.current
  if(!wrap || !measure) return
  let frame=0, alive=true
  const fit=()=>{
   frame=0
   if(!alive) return
   const available=wrap.clientWidth, measured=measure.offsetWidth
   if(available<=0 || measured<=0) return
   const next=Math.max(16,Math.round(available/measured*200*.995*10)/10)
   setFontSize(prev=>prev!==null && Math.abs(prev-next)<.5?prev:next)
  }
  const schedule=()=>{if(!frame) frame=requestAnimationFrame(fit)}
  fit()
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null
  observer?.observe(wrap)
  observer?.observe(measure)
  document.fonts?.ready?.then(schedule)
  return ()=>{alive=false;if(frame) cancelAnimationFrame(frame);observer?.disconnect()}
 },[])

 const flushPointer=useCallback(()=>{
  const p=pointer.current
  p.frame=0
  const el=cardRef.current
  if(el){el.style.setProperty('--gf-cx',p.cx.toFixed(1)+'px');el.style.setProperty('--gf-cy',p.cy.toFixed(1)+'px')}
  const wm=wmRef.current
  if(wm){wm.style.setProperty('--gf-mx',p.mx.toFixed(1)+'px');wm.style.setProperty('--gf-my',p.my.toFixed(1)+'px')}
 },[])

 const onPointerMove=useCallback((event:PointerEvent<HTMLDivElement>)=>{
  if(event.pointerType==='touch') return
  const el=cardRef.current
  if(!el) return
  const rect=el.getBoundingClientRect()
  const scale=rect.width>0?el.offsetWidth/rect.width:1
  const p=pointer.current
  p.cx=(event.clientX-rect.left)*scale
  p.cy=(event.clientY-rect.top)*scale
  const wm=wmRef.current
  if(wm){
   const box=wm.getBoundingClientRect()
   p.mx=(event.clientX-box.left)*scale
   p.my=(event.clientY-box.top)*scale
  }
  if(el.getAttribute('data-hover')!=='true') el.setAttribute('data-hover','true')
  if(!p.frame) p.frame=requestAnimationFrame(flushPointer)
 },[flushPointer])

 const onPointerLeave=useCallback(()=>{cardRef.current?.setAttribute('data-hover','false')},[])
 useEffect(()=>()=>{if(pointer.current.frame) cancelAnimationFrame(pointer.current.frame)},[])

 const year=new Date().getFullYear()
 const wmStyle:CSSProperties={
  fontSize:fontSize!==null?fontSize+'px':'calc(100cqw * 0.28)',
  letterSpacing:'-.06em',
  lineHeight:1,
  marginBottom:'-0.286em'
 }
 const measureStyle:CSSProperties={fontSize:200,letterSpacing:'-.06em'}
 const wmBase='linear-gradient(180deg, color-mix(in srgb, #fff 14%, transparent) 0%, color-mix(in srgb, #fff 2.1%, transparent) 90%)'
 const wmHi='radial-gradient(circle 0.85em at var(--gf-mx, -100em) var(--gf-my, -100em), var(--gf-core) 0%, color-mix(in srgb, var(--gf-middle) 70%, transparent) 40%, transparent 72%)'

 return <footer ref={rootRef} className="gf-root" data-drift={reduce?'false':'true'} data-dim="true" data-glow-in={glowIn?'true':'false'} data-wm-in={wmIn?'true':'false'} style={{'--gf-ease':'cubic-bezier(0.22, 1, 0.36, 1)','--gf-core':'#8ea2ff','--gf-middle':'#254dfa','--gf-accent':'#254dfa'} as CSSProperties}>
  <style>{CSS}</style>
  <div className="gf-glow" aria-hidden="true">
   <div className="gf-glow-motion">
    <div className="gf-glow-base" style={{backgroundImage:'radial-gradient(130% 120% at 50% 100%, #8ea2ff 0%, #254dfa 22%, #0b1538 50%, transparent 80%)'}}/>
    <div className="gf-blob gf-blob-a" style={{backgroundImage:'radial-gradient(closest-side, #8ea2ff 0%, transparent 100%)'}}/>
    <div className="gf-blob gf-blob-b" style={{backgroundImage:'radial-gradient(closest-side, #254dfa 0%, transparent 100%)'}}/>
    <div className="gf-grain" style={{backgroundImage:NOISE}}/>
   </div>
  </div>
  <div className="gf-inner">
   <div ref={cardRef} className="gf-card" onPointerMove={reduce?undefined:onPointerMove} onPointerLeave={reduce?undefined:onPointerLeave}>
    {!reduce && <div className="gf-card-light" aria-hidden="true"/>}
    <div className="gf-edge" aria-hidden="true"/>
    <div className="gf-topline" aria-hidden="true"/>
    <nav className="gf-grid" aria-label="Footer">
     <div className="gf-brand">
      <a className="gf-brand-link" href={homeHref}>
       <img className="gf-logo" src="mark-white.png" alt=""/>
       <span className="gf-brand-name">built by <b>vega</b></span>
      </a>
     </div>
     {columns.map(col=>{
      const titleId=uid+'-'+col.title
      return <div className="gf-col" key={col.title}>
       <p className="gf-col-title" id={titleId}>{col.title}</p>
       <ul className="gf-list" aria-labelledby={titleId}>
        {col.links.map(item=><li key={item.label}><FooterAnchor item={item}/></li>)}
       </ul>
      </div>
     })}
    </nav>
    <div className="gf-bottom">
     <p className="gf-copy">© {year} Built by Vega. From Ideas to Reality.</p>
     <button className="gf-top" type="button" onClick={()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'})}>
      Back to top
      <span className="gf-top-icon" aria-hidden="true"><span className="gf-arrow"><ArrowUp/></span><span className="gf-arrow gf-arrow-2"><ArrowUp/></span></span>
     </button>
    </div>
    <div ref={wmWrapRef} className="gf-wm-wrap">
     <a className="gf-wm-link" href={homeHref} aria-label="vega"/>
     <div ref={wmRef} className="gf-wm" style={wmStyle} aria-hidden="true">
      <span className="gf-wm-base" style={{backgroundImage:wmBase}}>{word}</span>
      {!reduce && <span className="gf-wm-hi" style={{backgroundImage:wmHi}}>{word}</span>}
     </div>
     <span ref={measureRef} className="gf-wm-measure" style={measureStyle} aria-hidden="true">{word}</span>
    </div>
   </div>
  </div>
 </footer>
}
