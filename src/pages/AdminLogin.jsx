import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function AdminLogin() {
  const { signIn, loading, profile } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const accessDenied = location.state?.accessDenied

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    const { error } = await signIn(email.trim(), password)
    setSubmitting(false)

    if (error) {
      setErrorMessage(error.message || 'Unable to sign in. Please check your details and try again.')
      return
    }

    navigate('/admin', { replace: true })
  }

  if (!loading && profile) return <NavigateToAdmin />

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="login-title">
        <Link className="admin-brand" to="/" aria-label="KAFFI home">
          <span className="admin-brand-mark" aria-hidden="true">K</span>
          <span>KAFFI</span>
        </Link>
        <p className="admin-eyebrow">STAFF PORTAL</p>
        <h1 id="login-title">Welcome back</h1>
        <p className="admin-login-intro">Sign in to manage KAFFI’s community work.</p>

        {accessDenied && <div className="admin-alert" role="alert">This account does not have active staff access.</div>}
        {errorMessage && <div className="admin-alert" role="alert">{errorMessage}</div>}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <label htmlFor="admin-email">Email address</label>
          <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />

          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />

          <button type="submit" disabled={submitting || loading}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link className="admin-back-link" to="/">Back to KAFFI website</Link>
      </section>
    </main>
  )
}


function NavigateToAdmin() {
  return <div className="auth-loading">You are already signed in. <a href="/admin">Continue to dashboard</a></div>
}
