import { useMemo, useState } from 'react'

const ROLE_ORDER = ['attendee', 'organizer']

const ROLE_TITLES = {
  attendee: 'Attendees',
  organizer: 'Organizers',
}

function UsersManagement({ users }) {
  const [filters, setFilters] = useState({
    keyword: '',
    role: 'all',
  })

  const filteredUsers = useMemo(() => {
    const keyword = filters.keyword.trim().toLowerCase()
    return users.filter((account) => {
      if (!ROLE_ORDER.includes(account.role)) return false

      const inKeyword =
        !keyword ||
        String(account.full_name || '').toLowerCase().includes(keyword) ||
        String(account.email || '').toLowerCase().includes(keyword)
      const inRole = filters.role === 'all' || account.role === filters.role
      return inKeyword && inRole
    })
  }, [users, filters])

  const groups = useMemo(() => {
    const map = { attendee: [], organizer: [] }
    filteredUsers.forEach((account) => {
      if (map[account.role]) map[account.role].push(account)
    })
    return map
  }, [filteredUsers])

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>User Management</h3>
      </div>

      <div className="user-filter-grid">
        <input
          type="text"
          placeholder="Search by full name or email"
          value={filters.keyword}
          onChange={(event) => setFilters((prev) => ({ ...prev, keyword: event.target.value }))}
        />
        <select
          value={filters.role}
          onChange={(event) => setFilters((prev) => ({ ...prev, role: event.target.value }))}
        >
          <option value="all">All roles</option>
          <option value="attendee">Attendee</option>
          <option value="organizer">Organizer</option>
        </select>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => setFilters({ keyword: '', role: 'all' })}
        >
          Reset Filter
        </button>
      </div>

      <div className="role-grid">
        {ROLE_ORDER.map((role) => (
          <article className="role-section" key={role}>
            <div className="panel-head role-head">
              <h4>{ROLE_TITLES[role]}</h4>
              <span className="text-muted">{groups[role].length}</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {groups[role].length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-muted">No users found.</td>
                    </tr>
                  ) : (
                    groups[role].map((account) => (
                      <tr key={account._id}>
                        <td>{account.full_name}</td>
                        <td>{account.email}</td>
                        <td>
                          <span className={`status ${account.role}`}>{account.role}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default UsersManagement