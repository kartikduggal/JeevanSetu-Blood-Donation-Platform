import type { ReactNode } from 'react'
import { Navigation } from '../components/Navigation'
import { Footer } from '../components/Footer'
import { ScrollToTop } from '../components/ScrollToTop'

export function SiteLayout({ children }: { children: ReactNode }) {
  return <><ScrollToTop/><Navigation/>{children}<Footer/></>
}
