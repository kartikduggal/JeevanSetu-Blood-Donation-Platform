import { ArrowRight, CalendarDays, Clock3, MapPin } from 'lucide-react'
import type { Camp } from '../types'

export function CampCard({camp,index}:{ camp: Camp; index: number }){return <div className="camp-card"><div className={'camp-art art-'+index}><CalendarDays size={35}/><span className="date-chip">{camp.date}</span></div><div className="camp-body"><span className="open-tag">{camp.tag}</span><h3>{camp.title}</h3><p><MapPin size={14}/>{camp.place}</p><p><Clock3 size={14}/>{camp.time}</p><button className="text-link" onClick={()=>alert('Camp registration is simulated in this prototype.')}>View camp details <ArrowRight size={15}/></button></div></div>}
