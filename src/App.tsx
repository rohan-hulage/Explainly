import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { HomePage } from './pages/HomePage'
import { LearnPage } from './pages/LearnPage'
import { LibraryPage } from './pages/LibraryPage'
import { ProfilePage } from './pages/ProfilePage'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn/:slug" element={<LearnPage />} />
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
