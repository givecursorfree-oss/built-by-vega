import {ArrowUpRight, Check} from 'lucide-react'

const offers = [
  {
    name: 'Engineering projects',
    audience: 'Mini and major builds',
    detail: 'Take a mini or major engineering project from the first brief to a result you can explain.',
    includes: ['Approach agreed before the build', 'Working project you can run', 'Review of what changed and why', 'Walkthrough you can present'],
  },
  {
    name: 'Software development',
    audience: 'Web and mobile apps',
    detail: 'Build web and mobile apps with a clear interface, reliable APIs and a database suited to your use case.',
    includes: ['Interface and API scope', 'Database suited to the use case', 'Working build and walkthrough', 'Setup notes'],
  },
  {
    name: 'Research papers',
    audience: 'Research assistance',
    detail: 'Refine your question, compare methods and interpret results. Get feedback on the structure and citations of your paper.',
    includes: ['Question and scope review', 'Method and results notes', 'Structure and citation feedback', 'Comments you can apply yourself'],
  },
  {
    name: 'Technical documentation',
    audience: 'Reports and setup notes',
    detail: 'Explain how your system works with architecture diagrams, setup instructions and technical reports.',
    includes: ['Architecture notes', 'Setup instructions', 'Technical report structure'],
  },
  {
    name: 'Presentations and reports',
    audience: 'Slides, posters and write-ups',
    detail: 'Turn your findings into a slide deck, poster or project report that makes the key decisions easy to follow.',
    includes: ['Slide deck, poster or report', 'Findings aligned with the work', 'Key decisions easy to follow'],
  },
  {
    name: 'Deployment and support',
    audience: 'Handover and later fixes',
    detail: 'Configure hosting, test the live build and get help resolving issues after handover.',
    includes: ['Hosting setup', 'Live build check', 'Help after handover'],
  },
]

export function QuoteScope({onQuote}: {onQuote: () => void}) {
  return (
    <section id="quote" className="qs" aria-labelledby="qs-title">
      <div className="qs-head">
        <p className="qs-kicker">Quote</p>
        <h1 id="qs-title">Share the brief. We’ll quote the work.</h1>
        <p className="qs-lead">Fees are not listed. Engineering projects, software, research papers, documentation, presentations and support are quoted after we read the scope and the deadline.</p>
      </div>
      <div className="qs-grid">
        {offers.map(offer => (
          <article key={offer.name} className="qs-card">
            <p className="qs-audience">{offer.audience}</p>
            <h2>{offer.name}</h2>
            <p className="qs-detail">{offer.detail}</p>
            <p className="qs-note">Quoted after we read the brief</p>
            <ul>
              {offer.includes.map(item => (
                <li key={item}><Check size={16} aria-hidden="true" />{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="qs-action">
        <button type="button" className="action" onClick={onQuote}>Request a quote <ArrowUpRight size={18} /></button>
        <p>Email Supportnow.007@gmail.com for a quote. Nothing is sent online.</p>
      </div>
    </section>
  )
}
