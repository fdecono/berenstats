export default function StatsPage() {
  return (
    <div className="page">
      <h1 className="page__title">Stats</h1>
      <div className="empty-state">
        <svg className="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 20V10M12 20V4M6 20v-6" />
        </svg>
        <p className="empty-state__title">No stats yet</p>
        <p className="empty-state__text">Stats will appear here once matches are logged.</p>
      </div>
    </div>
  )
}
