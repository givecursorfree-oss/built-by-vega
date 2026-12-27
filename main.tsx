import {Services} from './components/ui/services'
import {Testimonials} from './components/ui/testimonials'
import {createRoot} from 'react-dom/client'
import {useRef,useState} from 'react'
import {OrbitHero} from './components/ui/orbit-cards-hero'
import {GlowFooter} from './components/ui/glow-footer'
import {ScrollMorphNavbar} from './components/ui/scroll-morph-navbar'
import {BentoFeatures} from './components/ui/animated-bento-features'
import {ArrowUpRight,X,DraftingCompass,CodeXml,Microscope,Files,Presentation,CloudUpload} from 'lucide-react'
const links=['Home','Services','Pricing','Testimonials','About Us','Contact']
const services=[
 ['Engineering Projects','Take a mini or major engineering project from the first brief to a result you can explain. Work through the approach, the build, and the review.',DraftingCompass],
 ['Software Development','Build web and mobile apps with a clear interface, reliable APIs and a database suited to your use case.',CodeXml],
 ['Research Assistance','Refine your question, compare methods and interpret results. Get feedback on the structure and citations of your paper.',Microscope],
 ['Technical Documentation','Explain how your system works with architecture diagrams, setup instructions and technical reports.',Files],
 ['Presentations & Reports','Turn your findings into a slide deck, poster or project report that makes the key decisions easy to follow.',Presentation],
 ['Deployment & Support','Configure hosting, test the live build and get help resolving issues after handover.',CloudUpload]
] as const
import ProcessStepper from './components/ui/process-stepper-line-art'
const projectSteps = [
  { title: "Share your idea", description: "Tell us what you want to build, when you need it and what you need to show at the end." },
  { title: "Plan the project", description: "Together we choose the tools, set milestones and agree on what the finished project should do." },
  { title: "Try a prototype", description: "We build a small working version so you can test the core idea and tell us what needs to change." },
  { title: "Build and test", description: "We develop the full project, test it against your requirements and walk you through the results." },
  { title: "Handover and support", description: "We help you run or deploy the project, explain the documentation and troubleshoot issues after delivery." },
]
function App(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [status,set]=useState('')
 function start(){set('');dialog.current!.querySelector('textarea')!.placeholder='Describe your goal, timeline and requirements';dialog.current!.showModal()}
 const navLinks=links.map(l=>({label:l,href:l==='Pricing'?'pricing.html':'#'+l.toLowerCase().replace(' ','-')}))
 return <div id="home"><a className="skip" href="#main">Skip to content</a>
 <ScrollMorphNavbar links={navLinks} onStart={start}/>
 <main id="main"><OrbitHero start={start}/>
 <section className="wrap section split"><div><label>What We Do</label><h2>From Ideas to Reality.</h2></div><p>Built by Vega works with students, researchers and aspiring developers. We help you define the problem, choose the right tools and build a working solution you can explain, present and maintain.</p></section>
 <Services items={services} start={name=>{dialog.current!.querySelector("select")!.value=name;start()}}/>
 <Testimonials/>
 <ProcessStepper heading="How we work" headingMuted="from idea to working project" steps={projectSteps}/>
 <BentoFeatures id="about-us"/>
 <section className="section" id="contact"><h2>Have an idea? Let's build it.</h2><p>Tell us what you're working on. Email <a href="mailto:Supportnow.007@gmail.com">Supportnow.007@gmail.com</a> or prepare a short brief.</p><button className="action" onClick={start}>Start a Project <ArrowUpRight/></button></section>
 </main><GlowFooter columns={[
  {title:'Navigation',links:links.map(l=>({label:l,href:l==='Pricing'?'pricing.html':'#'+l.toLowerCase().replace(' ','-')}))},
  {title:'Services',links:services.map(([name],i)=>({label:name,href:'#service'+i,onClick:()=>{if(location.hash==='#service'+i)window.dispatchEvent(new Event('hashchange'))}}))},
  {title:'Contact',links:[{label:'Email Supportnow.007@gmail.com',href:'mailto:Supportnow.007@gmail.com'},{label:'LinkedIn · Coming soon',href:'#contact'},{label:'Instagram · Coming soon',href:'#contact'}]}
 ]}/>
 <dialog ref={dialog} aria-labelledby="title" onClose={()=>{set('');dialog.current!.querySelector('textarea')!.placeholder='Describe your goal, timeline and requirements'}}><button className="close" aria-label="Close" onClick={()=>dialog.current!.close()}><X/></button><h3 id="title">Start a Project</h3><p>Prepare a brief to share with Vega, or email <a href="mailto:Supportnow.007@gmail.com">Supportnow.007@gmail.com</a>. Nothing is sent online.</p>
 <form onChange={()=>set('')} onSubmit={async e=>{e.preventDefault()
 const data=new FormData(e.currentTarget)
 const brief=data.get('service')+'\n'+data.get('idea')
 if((e.nativeEvent as SubmitEvent).submitter?.id==='copy'){
 try{await navigator.clipboard.writeText(brief);set('Brief copied.')}catch{set('Clipboard unavailable. Download your brief instead.')}
 }else{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([brief],{type:'text/plain'}));link.download='Vega-brief.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);set('Brief downloaded.') }
 }}><label>Service<select name="service">{services.map(([n])=><option key={n}>{n}</option>)}</select></label><label>Project idea<textarea required name="idea" rows={5} placeholder="Describe your goal, timeline and requirements" aria-required="true" enterKeyHint="done"/></label><div className="buttons"><button className="action">Download brief</button><button id="copy" className="action light">Copy brief</button></div><p role="status">{status}</p></form></dialog></div>
}
createRoot(document.getElementById('root')!).render(<App/>)



