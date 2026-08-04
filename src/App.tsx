import './App.css'
import { HashRouter, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { ThemeProvider } from './context/public_web/themeContext'
// Routes
import PublicWebRoutes from './routes/public_web_route'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }, [pathname])

  return null
}

function App() {
  return (
    <ThemeProvider>
      {/* HashRouter is used to avoid 404 errors when refreshing the page in React Router */}
      <HashRouter>
        <ScrollToTop />
        <PublicWebRoutes />
      </HashRouter>
    </ThemeProvider>
  )
}

export default App
