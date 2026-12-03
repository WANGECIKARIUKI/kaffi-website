import { useAuth } from '../auth/AuthContext'

export default function AdminDashboard() {
  const { profile, signOut } = useAuth()

  const handleSignOut = async () => {
    const { error } = await signOut()
    if (error) alert('Unable to sign out. Please try again.')
  }

  return (
    <main className="admin-dashboard-page">
      <header className="admin-dashboard-header">
        <div className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true">K</span>
          <span>KAFFI</span>
        </div>
        <div className="admin-user-area">
          <div className="admin-user-details">
            <strong>{profile?.full_name || 'KAFFI staff'}</strong>
            <span>{profile?.role}</span>
          </div>
          <button className="admin-signout" onClick={handleSignOut}>Sign out</button>
        </div>
      </header>
      <section className="admin-dashboard-content">
        <p className="admin-eyebrow">KAFFI STAFF PORTAL</p>
        <h1>Welcome, {profile?.full_name?.split(' ')[0] || 'there'}.</h1>
        <p className="admin-dashboard-intro">Your secure dashboard is ready. We’ll build the event, gallery and staff management tools here.</p>
        <div className="admin-dashboard-grid">
          <article className="admin-feature-card">
            <span className="admin-feature-number">01</span>
            <h2>Events</h2>
            <p>Create and manage community events, updates and activity records.</p>
            <span className="admin-feature-status">Coming next</span>
          </article>
          <article className="admin-feature-card">
            <span className="admin-feature-number">02</span>
            <h2>Gallery</h2>
            <p>Manage albums and review photos before they appear publicly.</p>
            <span className="admin-feature-status">Coming next</span>
          </article>
          {profile?.role === 'admin' && (
            <article className="admin-feature-card">
              <span className="admin-feature-number">03</span>
              <h2>Staff</h2>
              <p>Manage staff access, roles and active accounts.</p>
              <span className="admin-feature-status">Coming next</span>
            </article>
          )}
        </div>
      </section>
    </main>
  )
}
