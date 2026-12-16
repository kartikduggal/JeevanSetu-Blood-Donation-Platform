import type { ReactNode } from 'react'
import { Navigation } from '../components/Navigation'
import { Footer } from '../components/Footer'

export function SiteLayout({ children }: { children: ReactNode }) {
  return <><Navigation/>{children}<Footer/></>
}
