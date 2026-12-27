import {Star} from 'lucide-react'

type Voice={
 name:string
 role:string
 quote:string
 initials:string
 tone:string
 rating:number
}

const rowA:Voice[]=[
 {name:'Ananya Krishnan',role:'Final-year CSE, Chennai',quote:'They walked me through the API until I could explain every endpoint myself.',initials:'AK',tone:'#254dfa',rating:5},
 {name:'Rohan Mehta',role:'Engineering student, Pune',quote:'The project review was specific. We left with a test plan, not just comments.',initials:'RM',tone:'#1f6b4a',rating:5},
 {name:'Meera Nair',role:'M.Tech researcher, Kochi',quote:'My methods section finally matched the experiment I had actually run.',initials:'MN',tone:'#8a4b12',rating:5},
 {name:'Arjun Deshpande',role:'Software student, Bengaluru',quote:'The app structure was clear enough that I could defend the API choices in viva.',initials:'AD',tone:'#3d4f9f',rating:4},
 {name:'Fatima Sheikh',role:'Project documentation, Hyderabad',quote:'The report read like our work. Nothing felt copied in at the last minute.',initials:'FS',tone:'#7a3158',rating:5},
 {name:'Kabir Malhotra',role:'Product prototype, New Delhi',quote:'They kept the scope honest and still got a working demo ready before review.',initials:'KM',tone:'#245c73',rating:5}
]
const rowB:Voice[]=[
 {name:'Ishita Banerjee',role:'Research student, Kolkata',quote:'The notes and slides used the same numbers. That made the presentation easy.',initials:'IB',tone:'#4d5d2a',rating:5},
 {name:'Vikram Iyer',role:'Software student, Coimbatore',quote:'Debugging sessions were calm. We fixed the failing request and wrote down why.',initials:'VI',tone:'#254dfa',rating:5},
 {name:'Sana Qureshi',role:'Research assistant, Lucknow',quote:'They asked better questions than my first draft did. The paper got tighter.',initials:'SQ',tone:'#6b3d8a',rating:4},
 {name:'Nikhil Reddy',role:'Full-stack student, Hyderabad',quote:'I could run the deployed build and show the database without guessing.',initials:'NR',tone:'#1f6b4a',rating:5},
 {name:'Priya Menon',role:'Design and documentation, Kochi',quote:'The handover notes were short and usable. I did not need a second call.',initials:'PM',tone:'#8a4b12',rating:5},
 {name:'Aditya Kulkarni',role:'Major project, Pune',quote:'Milestones were plain. I always knew what was done and what was next.',initials:'AK',tone:'#3d4f9f',rating:5}
]

function Stars({rating}:{rating:number}){
 return <div className="tm-stars" role="img" aria-label={`Sample rating, ${rating} out of 5 stars`}>
  {[1,2,3,4,5].map(n=><Star key={n} size={15} strokeWidth={1.5} fill={n<=rating?'currentColor':'none'} aria-hidden="true"/>)}
 </div>
}

function Card({voice}:{voice:Voice}){
 return <figure className="tm-card">
  <Stars rating={voice.rating}/>
  <blockquote><p>{voice.quote}</p></blockquote>
  <figcaption>
   <span className="tm-avatar" style={{background:voice.tone}} aria-hidden="true">{voice.initials}</span>
   <span>
    <strong>{voice.name}</strong>
    <small>{voice.role}</small>
   </span>
  </figcaption>
 </figure>
}

function Row({items,reverse=false}:{items:Voice[],reverse?:boolean}){
 const loop=[...items,...items]
 return <div className="tm-row">
  <div className={'tm-track'+(reverse?' reverse':'')}>
   {loop.map((voice,i)=><Card key={voice.name+i} voice={voice}/>)}
  </div>
 </div>
}

export function Testimonials(){
 return <section id="testimonials" aria-labelledby="tm-title">
  <div className="wrap section tm-head">
   <label>Testimonials</label>
   <h2 id="tm-title">Notes from the work</h2>
   <p className="lead">Sample notes in the voice of the students and researchers we work with. The star ratings are placeholders too. Real quotes will replace these when they are ready to share.</p>
  </div>
  <div className="tm-stage" aria-hidden="false">
   <Row items={rowA}/>
   <Row items={rowB} reverse/>
  </div>
 </section>
}
