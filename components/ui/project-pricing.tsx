import {Check, Sparkle} from 'lucide-react'

const plans = [
  {
    name: 'Mini Project',
    detail: 'Ideal for semester submissions and lab projects with a short timeline.',
    price: '₹3,000',
    cta: 'Get Mini Project',
    service: 'Engineering Projects',
    includes: ['Project source code', 'Documentation', 'PPT content', 'Project explanation', 'Setup assistance', 'Viva support', 'Bug fixing', 'Post-delivery support'],
  },
  {
    name: 'Major Project',
    detail: 'Our complete final-year package — built, explained and supported end to end.',
    price: '₹5,000',
    cta: 'Get Major Project',
    service: 'Engineering Projects',
    featured: true,
    includes: ['Complete source code', 'Documentation', 'PPT content', 'Project explanation', 'Setup assistance', 'Demo support', 'Viva preparation', 'Bug fixing', '24/7 support', 'Post-delivery support'],
  },
  {
    name: 'Research Paper',
    detail: 'Publication-ready paper support, from topic selection to final formatting.',
    price: '₹2,000',
    cta: 'Get Research Paper',
    service: 'Research Assistance',
    includes: ['Research topic assistance', 'Paper preparation', 'Documentation', 'Formatting support', 'Guidance'],
  },
]

export function ProjectPricing({onChoose}: {onChoose: (plan: string, service: string) => void}) {
  return (
    <section id="pricing" className="pp" aria-labelledby="pp-title">
      <div className="pp-head">
        <p className="pp-kicker">Pricing</p>
        <h1 id="pp-title">Simple pricing for projects and papers.</h1>
        <p className="pp-lead">Mini projects, major projects and research papers. Everything listed below is included.</p>
      </div>
      <div className="pp-grid">
        {plans.map(plan => (
          <article key={plan.name} className={plan.featured ? 'pp-card is-featured' : 'pp-card'}>
            {plan.featured && <p className="pp-badge"><Sparkle size={13} aria-hidden="true" />Most popular</p>}
            <h2>{plan.name}</h2>
            <p className="pp-detail">{plan.detail}</p>
            <p className="pp-price"><strong>{plan.price}</strong><span>one-time</span></p>
            <ul>
              {plan.includes.map(item => (
                <li key={item}><span className="pp-check" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>{item}</li>
              ))}
            </ul>
            <button type="button" className="pp-cta" onClick={() => onChoose(plan.name, plan.service)}>{plan.cta}</button>
          </article>
        ))}
      </div>
      <p className="pp-note">Custom work can differ with scope, stack and deadline. Email Supportnow.007@gmail.com for a quote.</p>
    </section>
  )
}
