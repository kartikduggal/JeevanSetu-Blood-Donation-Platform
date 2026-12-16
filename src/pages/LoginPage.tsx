import { Heart, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components'

export function Login(){const [sent,setSent]=useState(false);return <><PageHero tag="WELCOME BACK" title="Sign in to JeevanSetu." desc="Authentication is simulated in this prototype. No account credentials are collected."/><main className="wrap login-wrap"><form className="search-panel login-panel" onSubmit={e=>{e.preventDefault();setSent(true)}}><span className="service-icon red"><Heart/></span><h2>{sent?'Demo access ready':'Continue to your account'}</h2><p>{sent?'This prototype does not have a live authentication service.':'Enter an email to preview the sign-in state.'}</p>{!sent&&<><label>Email address<input type="email" required placeholder="you@example.com"/></label><button className="btn primary full">Continue with email <ArrowRight size={16}/></button></>}<div className="login-links"><Link to="/donate">Donor registration</Link><Link to="/organization">Organization portal</Link></div></form></main></>}
