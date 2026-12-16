import { ArrowRight, Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero, CampCard } from '../components'
import { camps } from '../services/demoData'

export function Camps(){return <><PageHero tag="GIVE TOGETHER" title="Find a blood donation camp." desc="Community drives make it easier to take a first step. Listings below are illustrative examples."/><main className="wrap page-content"><div className="camp-grid all-camps">{camps.map((c)=><CampCard key={c.title} camp={c} index={0}/>)}</div><div className="host-cta"><div className="service-icon blue"><Building2/></div><div><h2>Want to host a camp?</h2><p>Organizations can submit an event for review in the demo portal.</p></div><Link to="/organization" className="btn outline">Explore organization portal <ArrowRight size={16}/></Link></div></main></>}
