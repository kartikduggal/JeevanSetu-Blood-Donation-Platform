import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Route changes keep the old scroll position by default; reset it so every page opens at the top.
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}
