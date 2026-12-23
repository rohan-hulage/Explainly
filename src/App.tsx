import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { HomePage } from './pages/HomePage'
import { LibraryPage } from './pages/LibraryPage'
import { ProfilePage } from './pages/ProfilePage'

// Diagrams and lesson content load only when a lesson is opened, so the home page opens sooner.
const LearnPage = lazy(() => import('./pages/LearnPage').then((page) => ({ default: page.LearnPage })))

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn/:slug" element={<Suspense><LearnPage /></Suspense>} />
          <Route path="/explore" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/bookmarks" element={<LibraryPage bookmarksOnly />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/leaderboard" element={<ProfilePage leaderboardOnly />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
