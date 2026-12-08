import { useState, useEffect } from 'react'
import { Layers } from 'lucide-react'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import AdminDashboard from './pages/AdminDashboard'
import UserDashboard from './pages/UserDashboard'
import { clearActiveSession, getActiveSession } from './utils/authStore'

function getViewFromHash() {
  if (window.location.hash === '#signup') return 'signup'
  if (window.location.hash === '#login') return 'login'
  if (window.location.hash === '#admin') return 'admin'
  if (window.location.hash === '#dashboard') return 'dashboard'
  return 'landing'
}

export default function App() {
  const [view, setView] = useState(getViewFromHash)
  const [selectedRole, setSelectedRole] = useState('candidate')
  const [activeSession, setActiveSession] = useState(() => getActiveSession())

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

  const navigateToLanding = () => {
    setView('landing')
    window.location.hash = ''
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (
    (view === 'admin' || (view === 'login' && activeSession?.role === 'admin')) &&
    activeSession?.role === 'admin'
  ) {
    return (
      <AdminDashboard
        adminUser={activeSession}
        onSignOut={() => {
          clearActiveSession()
          setActiveSession(null)
          navigateToLanding()
        }}
        onBackPortal={navigateToLanding}
      />
    )
  }

  if (
    (view === 'dashboard' || (view === 'login' && activeSession && activeSession.role !== 'admin')) &&
    activeSession &&
    activeSession.role !== 'admin'
  ) {
    return (
      <UserDashboard
        user={activeSession}
        onSessionUpdate={setActiveSession}
        onSignOut={() => {
          clearActiveSession()
          setActiveSession(null)
          navigateToLanding()
        }}
        onBackHome={navigateToLanding}
      />
    )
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
                {activeSession ? (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeSession.role === 'admin' ? 'admin' : 'dashboard'
                      setView(target)
                      window.location.hash = target
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0b132b] hover:bg-[#152042] text-white text-xs sm:text-sm font-medium transition-colors"
                  >
                    Open Dashboard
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
            onSignedUpAndLogin={() => {
              const sess = getActiveSession()
              setActiveSession(sess)
              setView('dashboard')
              window.location.hash = 'dashboard'
            }}
          />
        ) : view === 'login' ? (
          <LoginPage
            onNavigateSignup={() => navigateToSignup('candidate')}
            onBackHome={navigateToLanding}
            onAuthChange={(user) => {
              setActiveSession(user)
              if (user?.role === 'admin') {
                setView('admin')
                window.location.hash = 'admin'
              } else if (user) {
                setView('dashboard')
                window.location.hash = 'dashboard'
              }
            }}
          />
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
