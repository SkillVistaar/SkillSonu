import { useState, useEffect } from 'react'
import { Database, Layers, School } from 'lucide-react'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import AdminRegistryDashboard from './pages/AdminRegistryDashboard'
import AdminSchoolRegistryDashboard from './pages/AdminSchoolRegistryDashboard'

function getViewFromHash() {
  if (window.location.hash === '#signup') return 'signup'
  if (window.location.hash === '#login') return 'login'
  if (window.location.hash === '#admin-registry') return 'admin-registry'
  if (window.location.hash === '#school-registry') return 'school-registry'
  return 'landing'
}

export default function App() {
  const [view, setView] = useState(getViewFromHash)
  const [selectedRole, setSelectedRole] = useState('candidate')

  useEffect(() => {
    const handleHashChange = () => {
      setView(getViewFromHash())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigateToSignup = (role = 'candidate') => {
    setSelectedRole(role)
    setView('signup')
    window.location.hash = 'signup'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToLogin = () => {
    setView('login')
    window.location.hash = 'login'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToAdminRegistry = () => {
    setView('admin-registry')
    window.location.hash = 'admin-registry'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToSchoolRegistry = () => {
    setView('school-registry')
    window.location.hash = 'school-registry'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigateToLanding = () => {
    setView('landing')
    window.location.hash = ''
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-50 text-surface-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-surface-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={navigateToLanding}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-surface-900">
              SkillVistaar
            </span>
          </button>

          <nav className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={navigateToAdminRegistry}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                view === 'admin-registry'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>College Registry</span>
            </button>
            <button
              type="button"
              onClick={navigateToSchoolRegistry}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                view === 'school-registry'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100'
              }`}
            >
              <School className="w-3.5 h-3.5" />
              <span>School Registry</span>
            </button>
            {view !== 'landing' ? (
              <button
                type="button"
                onClick={navigateToLanding}
                className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-surface-600 hover:text-surface-900 hover:bg-surface-100 transition-colors"
              >
                Home
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={navigateToLogin}
                  className="px-3.5 py-2 rounded-lg border border-surface-300 bg-white hover:bg-surface-100 text-surface-800 text-xs sm:text-sm font-medium transition-colors"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => navigateToSignup('candidate')}
                  className="px-4 py-2 rounded-lg bg-[#0b132b] hover:bg-[#152042] text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  Sign Up
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {view === 'signup' ? (
          <SignupPage
            initialRole={selectedRole}
            onBackHome={navigateToLanding}
            onNavigateLogin={navigateToLogin}
          />
        ) : view === 'login' ? (
          <LoginPage
            onNavigateSignup={() => navigateToSignup('candidate')}
            onBackHome={navigateToLanding}
          />
        ) : view === 'admin-registry' ? (
          <AdminRegistryDashboard />
        ) : view === 'school-registry' ? (
          <AdminSchoolRegistryDashboard />
        ) : (
          <LandingPage onNavigateSignup={navigateToSignup} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-200 bg-white py-6 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-surface-500">
          <span>SkillVistaar &copy; {new Date().getFullYear()}</span>
          <span>Candidate, Employer, Institute, Trainer &amp; Government Portal</span>
        </div>
      </footer>
    </div>
  )
}
