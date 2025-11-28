import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Landing from './pages/Landing'
import Home from './pages/Home'
import ModuleSelect from './pages/ModuleSelect'
import ImageEncrypt from './pages/ImageEncrypt'
import ImageDecrypt from './pages/ImageDecrypt'
import TextEncrypt from './pages/TextEncrypt'
import TextDecrypt from './pages/TextDecrypt'
import VideoEncrypt from './pages/VideoEncrypt'
import VideoDecrypt from './pages/VideoDecrypt'
import { getUser } from './utils/api'

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true'
    setDarkMode(isDark)
    if (isDark) {
      document.documentElement.classList.add('dark')
    }

    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await getUser()
      if (response.authenticated) {
        setUser(response.user)
      }
    } catch (err) {
      console.log('Not authenticated')
    } finally {
      setLoading(false)
    }
  }

  const toggleDarkMode = () => {
    const newMode = !darkMode
    setDarkMode(newMode)
    localStorage.setItem('darkMode', newMode)
    if (newMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} user={user} />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={user ? <Home /> : <Landing />} />
            <Route path="/encrypt" element={<ModuleSelect mode="encrypt" />} />
            <Route path="/decrypt" element={<ModuleSelect mode="decrypt" />} />
            <Route path="/encrypt/image" element={<ImageEncrypt />} />
            <Route path="/decrypt/image" element={<ImageDecrypt />} />
            <Route path="/encrypt/text" element={<TextEncrypt />} />
            <Route path="/decrypt/text" element={<TextDecrypt />} />
            <Route path="/encrypt/video" element={<VideoEncrypt />} />
            <Route path="/decrypt/video" element={<VideoDecrypt />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default App
