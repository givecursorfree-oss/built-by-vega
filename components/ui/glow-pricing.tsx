import {ArrowUpRight, Check, Sparkle} from 'lucide-react'

type Plan = {
  name: string
  audience: string
  detail: string
  cta: string
  fine: string
  service: string
  featured?: boolean
  includes: string[]
}

const plans: Plan[] = [
  {
    name: 'Mini Project',
    audience: 'Semester and lab work',
    detail: 'Ideal for semester submissions and lab projects with a short timeline.',
    cta: 'Request a quote',
    fine: 'Quoted after we read the brief',
    service: 'Engineering Projects',
    includes: ['Fast delivery', 'Project source code', 'Documentation', 'PPT content', 'Project explanation', 'Setup assistance', 'Viva support', 'Bug fixing', 'Post-delivery support'],
  },
  {
    name: 'Major Project',
    audience: 'Final-year builds',
    detail: 'Our complete final-year package — built, explained and supported end to end.',
    cta: 'Request a quote',
    fine: 'Quoted after we read the brief',
    service: 'Engineering Projects',
    featured: true,
    includes: ['Fast delivery', 'Complete source code', 'Documentation', 'PPT content', 'Project explanation', 'Setup assistance', 'Demo support', 'Viva preparation', 'Bug fixing', '24/7 support', 'Post-delivery support'],
  },
  {
    name: 'Research Paper',
    audience: 'Publication support',
    detail: 'Publication-ready paper support, from topic selection to final formatting, with a Turnitin report covering AI and plagiarism checks.',
    cta: 'Request a quote',
    fine: 'Quoted after we read the brief',
    service: 'Research Assistance',
    includes: ['Fast delivery', 'Research topic assistance', 'Paper preparation', 'Documentation', 'Formatting support', 'Guidance', 'Turnitin report with AI and plagiarism checks'],
  },
]

export function GlowPricing() {
  return (
    <section id="pricing" className="gpr" aria-labelledby="gpr-title">
      <div className="gpr-head">
        <p className="gpr-eyebrow"><span aria-hidden="true" />Pricing</p>
        <h1 id="gpr-title">Projects and papers, <span>quoted for your brief.</span></h1>
        <p className="gpr-lead">Mini projects, major projects and research papers. Share the scope and we quote the work. Fees are not listed here.</p>
      </div>
      <div className="gpr-grid">
        {plans.map(plan => (
          <article key={plan.name} className={plan.featured ? 'gpr-card is-featured' : 'gpr-card'}>
            <div className="gpr-top">
              {plan.featured && <span className="gpr-glow" aria-hidden="true" />}
              <div className="gpr-meta">
                <p>{plan.audience}</p>
                {plan.featured && <span className="gpr-badge"><Sparkle size={13} aria-hidden="true" />Complete package</span>}
              </div>
              <h2>{plan.name}</h2>
              <p className="gpr-detail">{plan.detail}</p>
              <p className="gpr-quote">Quote on request</p>
              <a className="gpr-cta" href={'mailto:Supportnow.007@gmail.com?subject=' + encodeURIComponent('Quote request: ' + plan.name) + '&body=' + encodeURIComponent('Hi Built by Vega,\n\nI would like a quote for ' + plan.name + '.\n\n')}>
                {plan.cta}
                <span className="gpr-arrow" aria-hidden="true"><ArrowUpRight size={16} /></span>
              </a>
              <p className="gpr-fine">{plan.fine}</p>
            </div>
            <div className="gpr-includes">
              <p>What’s included</p>
              <ul>
                {plan.includes.map(item => (
                  <li key={item}><span className="gpr-check" aria-hidden="true"><Check size={11} strokeWidth={3} /></span>{item}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
      <p className="gpr-foot">Custom work can differ with scope, stack and deadline. Email <a href="mailto:Supportnow.007@gmail.com">Supportnow.007@gmail.com</a> for a quote.</p>
    </section>
  )
}
