import { useState } from 'react'
import { Login } from './components/Login'
import { ForgotPassword } from './components/ForgotPassword'
import { ResetPassword } from './pages/ResetPassword'
import { SignUp } from './pages/SignUp'
import { Dashboard } from './components/Dashboard'

function App() {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('lunar_token')
  )

  const [authView, setAuthView] = useState<'login' | 'signup' | 'forgot-password'>('login')

  const handleLogin = (newToken: string) => {
    setToken(newToken)
  }

  const handleLogout = () => {
    localStorage.removeItem('lunar_token')
    setToken(null)
    setAuthView('login')
  }

  if (window.location.pathname === '/reset-password') {
    return (
      <ResetPassword onNavigateToLogin={() => {
        window.history.replaceState({}, '', '/')
        setAuthView('login')
      }}
      />
    )
  }

  if (!token) {
    if (authView === 'login') {
      return (
        <Login onLogin={handleLogin} onNavigateToSignUp={() => setAuthView('signup')}
        onNavigateToForgotPassword={() => setAuthView('forgot-password')}/>
      )
    }

    if (authView === 'signup') {
      return (
        <SignUp onSignUp={handleLogin} onNavigateToLogin={() => setAuthView('login')}/>
      )
    }

    return <ForgotPassword onNavigateToLogin={() => setAuthView('login')}/>
  }

  return <Dashboard token={token} onLogout={handleLogout}/>
}

export default App