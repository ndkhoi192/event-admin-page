function AdminShell({
  user,
  menuItems,
  activeModule,
  setActiveModule,
  onRefresh,
  onLogout,
  loading,
  error,
  notice,
  children,
}) {
  const activePage = menuItems.find((item) => item.id === activeModule)
  const pageTitle = activePage?.label || 'Dashboard'

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-dot" aria-hidden="true" />
          <div>
            <p className="brand-title">Event Ticket</p>
            <p className="brand-subtitle">System Admin</p>
          </div>
        </div>

        <nav className="menu" aria-label="Main navigation">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`menu-item ${activeModule === item.id ? 'is-active' : ''}`}
              onClick={() => setActiveModule(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-cta">
          <h3>Session</h3>
          <p>{user?.full_name || 'Admin'} ({user?.role || 'admin'})</p>
          <button type="button" onClick={onLogout}>Log Out</button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">System Control</p>
            <h1>{pageTitle}</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="ghost-btn" onClick={onRefresh}>Refresh</button>
          </div>
        </header>

        {error ? <p className="message error">{error}</p> : null}
        {notice ? <p className="message ok">{notice}</p> : null}
        {loading ? <section className="panel"><p>Loading admin modules...</p></section> : children}
      </main>
    </div>
  )
}

export default AdminShell