export default function ProfilePage() {
  return (
    <div className="page">
      <h1 className="page__title">Profile</h1>
      <div className="empty-state">
        <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path strokeLinecap="round" d="M20 21a8 8 0 1 0-16 0" />
        </svg>
        <p className="empty-state__title">Not signed in</p>
        <p className="empty-state__text">Google Sign-In coming soon.</p>
      </div>
    </div>
  )
}
