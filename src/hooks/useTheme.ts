import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const storageKey = 'jeevansetu.theme'

function getInitialTheme(): Theme {
  try { return window.localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light' }
  catch { return 'light' }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { window.localStorage.setItem(storageKey, theme) } catch { /* Preference remains active for this session. */ }
  }, [theme])

  const toggleTheme = () => setTheme(current => current === 'dark' ? 'light' : 'dark')
  return { theme, toggleTheme }
}
