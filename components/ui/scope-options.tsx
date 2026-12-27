import {useState} from 'react'
import {ArrowUpRight, Check} from 'lucide-react'

type Option = {
  name: string
  audience: string
  detail: string
  service: string
  featured?: boolean
  badge?: string
  includes: string[]
}

type Group = {
  id: string
  label: string
  options: Option[]
}

const groups: Group[] = [
  {
    id: 'projects',
    label: 'Projects',
    options: [
      {
        name: 'Mini project',
        audience: 'For a focused course build',
        detail: 'A smaller working project with a clear scope, a walkthrough, and notes you can explain.',
        service: 'Engineering Projects',
        includes: ['Agreed scope before work starts', 'Working build you can run', 'Walkthrough of the main decisions', 'Short notes or slides if the brief asks'],
      },
      {
        name: 'Major project',
        audience: 'For a final-year or larger build',
        detail: 'A fuller project with structure, documentation, and a review you can defend.',
        service: 'Engineering Projects',
        featured: true,
        badge: 'Full scope',
        includes: ['Everything in a mini project', 'Architecture and setup notes', 'Testing against the agreed requirements', 'Review walkthrough', 'Handover support after delivery'],
      },
      {
        name: 'Custom build',
        audience: 'For an original idea',
        detail: 'When the brief is still forming. We agree milestones, try a prototype, then build.',
        service: 'Software Development',
        includes: ['Scope confirmed before work starts', 'Prototype before the full build', 'Milestones you can review', 'Deployment help if the brief needs it'],
      },
    ],
  },
  {
    id: 'research',
    label: 'Research',
    options: [
      {
        name: 'Question and structure',
        audience: 'For an early paper',
        detail: 'Tighten the question, outline the paper, and check that the citations match the claims.',
        service: 'Research Assistance',
        includes: ['Question and scope review', 'Section outline', 'Citation and structure notes'],
      },
      {
        name: 'Methods and results',
        audience: 'For a paper in progress',
        detail: 'Work through the method, the results, and whether the discussion matches what you actually ran.',
        service: 'Research Assistance',
        featured: true,
        badge: 'Full scope',
        includes: ['Everything in question and structure', 'Method and comparison notes', 'Results and discussion review', 'Feedback you can apply yourself'],
      },
      {
        name: 'Paper and presentation',
        audience: 'For submission and review',
        detail: 'Bring the paper, slides, and explanation into one consistent set before you present.',
        service: 'Presentations & Reports',
        includes: ['Paper structure check', 'Slides or report aligned with the paper', 'Review questions you can answer'],
      },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    options: [
      {
        name: 'Engineering projects',
        audience: 'For mini and major builds',
        detail: 'Take a project from the first brief to a result you can explain, test, and present.',
        service: 'Engineering Projects',
        includes: ['Problem and approach', 'Build and review', 'Explanation you can defend'],
      },
      {
        name: 'Software development',
        audience: 'For web and mobile apps',
        detail: 'A clear interface, reliable APIs, and a database suited to the use case.',
        service: 'Software Development',
        featured: true,
        badge: 'Full scope',
        includes: ['Interface and API scope', 'Database suited to the use case', 'Working build and walkthrough', 'Setup notes'],
      },
      {
        name: 'Research and delivery',
        audience: 'For papers, reports, and launch',
        detail: 'Research notes, technical writing, presentations, and help getting the work running.',
        service: 'Research Assistance',
        includes: ['Research assistance', 'Technical documentation', 'Presentations and reports', 'Deployment and support'],
      },
    ],
  },
]

export function ScopeOptions({onQuote}: {onQuote: (service: string, option: string) => void}) {
  const [groupId, setGroupId] = useState(groups[0].id)
  const group = groups.find(item => item.id === groupId) ?? groups[0]

  return (
    <section id="options" className="gp" aria-labelledby="gp-title">
      <div className="gp-head">
        <p className="gp-eyebrow"><span aria-hidden="true" />Options</p>
        <h2 id="gp-title">Choose the scope. <em>We’ll quote the work.</em></h2>
        <p className="gp-lead">Projects, research papers, and services each have their own options. Share the brief, and the fee is agreed before work starts.</p>
      </div>
      <div className="gp-switch" role="tablist" aria-label="Option type">
        {groups.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={'gp-tab-' + item.id}
            aria-selected={item.id === group.id}
            aria-controls="gp-panel"
            tabIndex={item.id === group.id ? 0 : -1}
            onClick={() => setGroupId(item.id)}
            onKeyDown={event => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
              event.preventDefault()
              const index = groups.findIndex(entry => entry.id === group.id)
              const next = event.key === 'ArrowRight' ? (index + 1) % groups.length : (index - 1 + groups.length) % groups.length
              setGroupId(groups[next].id)
              document.getElementById('gp-tab-' + groups[next].id)?.focus()
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="gp-note">Each option is quoted after we read the brief. Scope and deadline decide the fee.</p>
      <div className="gp-grid" id="gp-panel" role="tabpanel" aria-labelledby={'gp-tab-' + group.id}>
        {group.options.map(option => (
          <article key={option.name} className={option.featured ? 'gp-card is-featured' : 'gp-card'}>
            <div className="gp-top">
              <div className="gp-card-head">
                <h3>{option.name}</h3>
                {option.badge && <span className="gp-badge">{option.badge}</span>}
              </div>
              <p className="gp-audience">{option.audience}</p>
              <p className="gp-quote">Quote on request</p>
              <p className="gp-detail">{option.detail}</p>
              <button type="button" className="gp-cta" onClick={() => onQuote(option.service, option.name)}>
                Request a quote <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="gp-includes">
              <p>What’s included</p>
              <ul>
                {option.includes.map(item => (
                  <li key={item}><Check size={16} aria-hidden="true" />{item}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
