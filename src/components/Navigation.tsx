import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Heart, Menu, Siren, X } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { useTheme } from '../hooks/useTheme'

const primaryLinks = [
  { to: '/', label: 'Home' },
  { to: '/find-blood', label: 'Find Blood' },
  { to: '/blood-banks', label: 'Blood Banks' },
  { to: '/donate', label: 'Donate Blood' },
  { to: '/camps', label: 'Camps' },
  { to: '/organ-donation', label: 'Organ Donation' },
]
const moreLinks = [
  { to: '/eligibility', label: 'Eligibility Checker' },
  { to: '/resources', label: 'FAQs' },
  { to: '/about', label: 'About Us' },
  { to: '/organization', label: 'For Organizations' },
  { to: '/notifications', label: 'Notifications' },
]

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [language, setLanguage] = useState('English')
  const { theme, toggleTheme } = useTheme()
  const closeMenu = () => setMenuOpen(false)

  return <header className="top"><div className="nav wrap"><Link to="/" className="brand" aria-label="Rakt Milan home"><span className="brandmark"><Heart size={19} fill="currentColor" aria-hidden="true"/></span><span>Rakt <span className="brand-light">Milan</span><small>CARE THAT CONNECTS</small></span></Link><button className="mobile-menu" type="button" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="site-navigation">{menuOpen ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button><nav id="site-navigation" className={menuOpen ? 'links open' : 'links'} aria-label="Main navigation"><div className="primary-links">{primaryLinks.map(link => <Link key={link.to} to={link.to} onClick={closeMenu}>{link.label}</Link>)}<Link className="nav-urgent" to="/request-blood" onClick={closeMenu}><Siren size={14} aria-hidden="true"/> Request Blood</Link></div><details className="nav-more"><summary>More <ChevronDown size={13} aria-hidden="true"/></summary><div className="nav-more-menu">{moreLinks.map(link => <Link key={link.to} to={link.to}>{link.label}</Link>)}</div></details><div className="nav-controls"><label className="lang"><span className="sr-only">Select language</span><select aria-label="Select language" value={language} onChange={event => setLanguage(event.target.value)}><option>English</option><option>हिन्दी</option><option>বাংলা</option><option>தமிழ்</option><option>తెలుగు</option><option>मराठी</option><option>ಕನ್ನಡ</option><option>ગુજરાતી</option><option>ਪੰਜਾਬੀ</option><option>اردو</option></select><ChevronDown size={13} aria-hidden="true"/></label><ThemeToggle theme={theme} onToggle={toggleTheme}/><div className="nav-auth"><Link className="login" to="/login">Log in</Link><Link className="register-link" to="/donate">Register</Link></div></div><div className="mobile-links" aria-label="More pages">{moreLinks.map(link => <Link key={link.to} to={link.to}>{link.label}</Link>)}</div></nav></div></header>
}
