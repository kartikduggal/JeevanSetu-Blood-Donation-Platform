import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function Service({icon,color,title,desc,to}:{ icon: ReactNode; color: string; title: string; desc: string; to: string }){return <Link className="service-card" to={to}><span className={'service-icon '+color}>{icon}</span><h3>{title}</h3><p>{desc}</p><ArrowRight className="card-arrow" size={18}/></Link>}
