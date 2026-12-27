import {createRoot} from 'react-dom/client'
import {useRef,useState} from 'react'
import {GlowFooter} from './components/ui/glow-footer'
import {ScrollMorphNavbar} from './components/ui/scroll-morph-navbar'
import {GlowPricing} from './components/ui/glow-pricing'
import {X} from 'lucide-react'

const links = [
  {label:'Home', href:'index.html'},
  {label:'Services', href:'index.html#services'},
  {label:'Pricing', href:'pricing.html'},
  {label:'Testimonials', href:'index.html#testimonials'},
  {label:'About Us', href:'index.html#about-us'},
  {label:'Contact', href:'index.html#contact'},
]
const services = ['Engineering Projects','Software Development','Research Assistance','Technical Documentation','Presentations & Reports','Deployment & Support']

function App(){
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, set] = useState('')
  function start(plan?: string, service?: string){
    set('')
    if (service) dialog.current!.querySelector('select')!.value = service
    dialog.current!.querySelector('textarea')!.placeholder = plan ? plan + '. Describe your goal, timeline and requirements' : 'Describe your goal, timeline and requirements'
    dialog.current!.showModal()
  }
  return <div id="home"><a className="skip" href="#main">Skip to content</a>
    <ScrollMorphNavbar links={links} onStart={() => start()} homeHref="index.html"/>
    <main id="main"><GlowPricing/></main>
    <GlowFooter homeHref="index.html" columns={[
      {title:'Navigation', links},
      {title:'Services', links:services.map(name => ({label:name, href:'index.html#services'}))},
      {title:'Contact', links:[{label:'Email Supportnow.007@gmail.com', href:'mailto:Supportnow.007@gmail.com'},{label:'LinkedIn · Coming soon', href:'index.html#contact'},{label:'Instagram · Coming soon', href:'index.html#contact'}]},
    ]}/>
    <dialog ref={dialog} aria-labelledby="title" onClose={() => set('')}><button className="close" aria-label="Close" onClick={() => dialog.current!.close()}><X/></button><h3 id="title">Start a Project</h3><p>Prepare a brief to share with Vega, or email <a href="mailto:Supportnow.007@gmail.com">Supportnow.007@gmail.com</a>. Nothing is sent online.</p>
    <form onChange={() => set('')} onSubmit={async e => {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      const brief = data.get('service') + '\n' + data.get('idea')
      if ((e.nativeEvent as SubmitEvent).submitter?.id === 'copy') {
        try { await navigator.clipboard.writeText(brief); set('Brief copied.') } catch { set('Clipboard unavailable. Download your brief instead.') }
      } else {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob([brief], {type:'text/plain'}))
        link.download = 'Vega-brief.txt'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 5000)
        set('Brief downloaded.')
      }
    }}><label>Service<select name="service">{services.map(name => <option key={name}>{name}</option>)}</select></label><label>Project idea<textarea required name="idea" rows={5} placeholder="Describe your goal, timeline and requirements" aria-required="true" enterKeyHint="done"/></label><div className="buttons"><button className="action">Download brief</button><button id="copy" className="action light">Copy brief</button></div><p role="status">{status}</p></form></dialog>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
