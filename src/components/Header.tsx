import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { BookOpen, Bookmark, Menu, Moon, Sparkles, Sun, Trophy, X } from 'lucide-react'
import { useLearningStore } from '../store/useLearningStore'

const links = [
  { to: '/explore', label: 'Explore', icon: BookOpen },
  { to: '/library', label: 'My learning', icon: BookOpen },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const darkMode = useLearningStore((state) => state.darkMode)
  const toggleTheme = useLearningStore((state) => state.toggleTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const themeButton = (
    <button onClick={toggleTheme} className="icon-button !h-9 !w-9" aria-label="Toggle color theme">
      {darkMode ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-xl">
      <div className="page-container flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2f6d50] text-white">
            <BookOpen size={18} strokeWidth={2.2} />
          </span>
          <span className="font-display text-[16px] font-extrabold tracking-[-.05em]">Explain<span className="text-forest">ly</span></span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `text-[13px] font-semibold transition-colors ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {themeButton}
          <Link to="/profile" className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-xs font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6efe6] text-forest dark:bg-green-soft"><Sparkles size={14} /></span>
            Your space
          </Link>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          {themeButton}
          <button className="icon-button !h-9 !w-9" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-line bg-surface px-6 py-3 md:hidden">
          {links.map(({ to, label, icon: Icon }) => <NavLink key={to} onClick={() => setMenuOpen(false)} to={to} className="flex items-center gap-3 py-3 text-sm font-semibold text-ink"><Icon size={16} className="text-muted" />{label}</NavLink>)}
        </div>
      )}
    </header>
  )
}
