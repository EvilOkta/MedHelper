import { Outlet, Link, useLocation } from 'react-router-dom'
import './Layout.css'

const Layout = () => {
  const location = useLocation()

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>💊 Medication Reminder</h1>
        </div>
        <div className="navbar-links">
          <Link 
            to="/" 
            className={location.pathname === '/' ? 'active' : ''}
          >
            Препараты
          </Link>
          <Link 
            to="/schedule" 
            className={location.pathname === '/schedule' ? 'active' : ''}
          >
            График
          </Link>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
