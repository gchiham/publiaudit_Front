'use client'
import { Moon, Sun, CircleHelp } from 'lucide-react'
import { useState, useEffect } from 'react'

function useTheme() {
  const [dark, setDark] = useState(true)

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme')
    setDark(current !== 'light')
  }, [])

  function toggle() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try { localStorage.setItem('pa-theme', next) } catch {}
    setDark(!dark)
  }

  return { dark, toggle }
}

export function Topbar() {
  const { dark, toggle: toggleTheme } = useTheme()

  return (
    <header className="pa-top">
      <div className="pa-top__actions">
        {/* Theme toggle */}
        <button
          className="pa-icon-btn"
          onClick={toggleTheme}
          aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'}
          title={dark ? 'Modo claro' : 'Modo oscuro'}
        >
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Help */}
        <button className="pa-icon-btn" aria-label="Ayuda">
          <CircleHelp size={17} />
        </button>
      </div>
    </header>
  )
}
