import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import StatsPage from './pages/StatsPage'
import MatchesPage from './pages/MatchesPage'
import AddMatchPage from './pages/AddMatchPage'
import MatchDetailPage from './pages/MatchDetailPage'
import TeamPage from './pages/TeamPage'
import AddPlayerPage from './pages/AddPlayerPage'
import PlayerDetailPage from './pages/PlayerDetailPage'
import ProfilePage from './pages/ProfilePage'
import './styles/components.css'
import './styles/layout.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/stats" replace />} />
          <Route path="/stats" element={<StatsPage />} />
          {/* Matches */}
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/matches/new" element={<AddMatchPage />} />
          <Route path="/matches/:id" element={<MatchDetailPage />} />
          {/* Team */}
          <Route path="/team" element={<TeamPage />} />
          <Route path="/team/new" element={<AddPlayerPage />} />
          <Route path="/team/:id" element={<PlayerDetailPage />} />
          {/* Profile */}
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
