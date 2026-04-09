import { Outlet } from 'react-router-dom'
import BottomNav from '../components/BottomNav'

export default function AppLayout() {
  return (
    <div className="app">
      <main className="app__main" id="main-content">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
