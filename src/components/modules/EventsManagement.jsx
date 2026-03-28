import { EVENT_STATUSES } from '../../constants/adminConfig'
import { useEffect, useMemo, useState } from 'react'

const VISIBLE_EVENT_STATUSES = EVENT_STATUSES.filter((status) => status !== 'draft')

const formatDateTime = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleString('en-US')
}

function EventsManagement({ eventsByStatus }) {
  const [filters, setFilters] = useState({
    keyword: '',
    status: 'all',
    from: '',
    to: '',
  })
  const [selectedEvent, setSelectedEvent] = useState(null)

  const formatCurrency = (value) => Number(value || 0).toLocaleString('en-US')

  const resolveBannerUrl = (bannerUrl) => {
    if (!bannerUrl) return ''
    if (String(bannerUrl).startsWith('http')) return bannerUrl
    const cleanPath = String(bannerUrl).replace(/^\/+/, '')
    return `${window.location.origin}/${cleanPath}`
  }

  const formatLocation = (location) => {
    if (!location) return 'N/A'
    if (typeof location === 'string') return location
    if (location.name) return location.name
    return 'N/A'
  }

  const formatCategory = (category) => {
    if (!category) return 'N/A'
    if (typeof category === 'string') return category
    return category.name || 'N/A'
  }

  const formatOrganizer = (organizer) => {
    if (!organizer) return 'N/A'
    if (typeof organizer === 'string') return organizer
    return organizer.full_name || organizer.email || 'N/A'
  }

  const selectEvent = (eventItem) => {
    setSelectedEvent((prev) => (prev?._id === eventItem._id ? null : eventItem))
  }

  useEffect(() => {
    if (!selectedEvent) return undefined

    const onEsc = (event) => {
      if (event.key === 'Escape') {
        setSelectedEvent(null)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onEsc)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onEsc)
    }
  }, [selectedEvent])

  const filteredByStatus = useMemo(() => {
    const sourceStatuses =
      filters.status === 'all' ? VISIBLE_EVENT_STATUSES : [filters.status]

    return sourceStatuses.reduce((acc, status) => {
      const keyword = filters.keyword.trim().toLowerCase()
      const fromDate = filters.from ? new Date(`${filters.from}T00:00:00`) : null
      const toDate = filters.to ? new Date(`${filters.to}T23:59:59`) : null

      acc[status] = (eventsByStatus[status] || []).filter((eventItem) => {
        const eventDate = new Date(eventItem.date_time)
        const matchKeyword =
          !keyword || String(eventItem.title || '').toLowerCase().includes(keyword)
        const matchFrom = !fromDate || (eventDate instanceof Date && eventDate >= fromDate)
        const matchTo = !toDate || (eventDate instanceof Date && eventDate <= toDate)
        return matchKeyword && matchFrom && matchTo
      })
      return acc
    }, {})
  }, [eventsByStatus, filters])

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Event Management (with Ticket Types)</h3>
      </div>

      <div className="event-filter-grid">
        <input
          type="text"
          placeholder="Search by event title"
          value={filters.keyword}
          onChange={(event) => setFilters((prev) => ({ ...prev, keyword: event.target.value }))}
        />
        <select
          value={filters.status}
          onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
        >
          <option value="all">All visible statuses</option>
          {VISIBLE_EVENT_STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <input
          type="date"
          value={filters.from}
          onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value }))}
        />
        <input
          type="date"
          value={filters.to}
          onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value }))}
        />
        <button
          type="button"
          className="ghost-btn"
          onClick={() => setFilters({ keyword: '', status: 'all', from: '', to: '' })}
        >
          Reset Filter
        </button>
      </div>

      <div className="event-columns">
        {Object.keys(filteredByStatus).map((status) => (
          <article key={status} className={`event-column status-${status}`}>
            <h4>{status}</h4>
            <span>{filteredByStatus[status]?.length || 0} events</span>
            <ul>
              {(filteredByStatus[status] || []).map((eventItem) => (
                <li
                  key={eventItem._id}
                  className={selectedEvent?._id === eventItem._id ? 'is-active' : ''}
                  onClick={() => selectEvent(eventItem)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      selectEvent(eventItem)
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${eventItem.title}`}
                >
                  <p>{eventItem.title}</p>
                  <small>{formatDateTime(eventItem.date_time)}</small>
                  <div className="ticket-type-wrap">
                    {(eventItem.ticket_types || []).length === 0 ? (
                      <span className="text-muted">No ticket types</span>
                    ) : (
                      eventItem.ticket_types.map((ticket) => (
                        <span key={`${eventItem._id}-${ticket.type_name}`} className="ticket-type-chip">
                          {ticket.type_name}: {formatCurrency(ticket.price)} VND ({ticket.remaining_quantity}/{ticket.total_quantity})
                        </span>
                      ))
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {selectedEvent && (
        <div
          className="event-modal-overlay"
          role="presentation"
          onClick={() => setSelectedEvent(null)}
        >
          <section
            className="event-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Event details"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="event-modal-banner-wrap">
              {resolveBannerUrl(selectedEvent.banner_url) ? (
                <img
                  className="event-modal-banner"
                  src={resolveBannerUrl(selectedEvent.banner_url)}
                  alt={selectedEvent.title}
                />
              ) : (
                <div className="event-modal-banner-placeholder">No banner image</div>
              )}
              <button
                type="button"
                className="event-modal-close"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
            </div>

            <div className="event-modal-content">
              <h4>{selectedEvent.title}</h4>

              <div className="event-detail-grid">
                <div>
                  <strong>Status</strong>
                  <p className="text-muted detail-value">{selectedEvent.status || 'N/A'}</p>
                </div>
                <div>
                  <strong>Date & Time</strong>
                  <p className="text-muted detail-value">{formatDateTime(selectedEvent.date_time)}</p>
                </div>
                <div>
                  <strong>Category</strong>
                  <p className="text-muted detail-value">{formatCategory(selectedEvent.category_id)}</p>
                </div>
                <div>
                  <strong>Organizer</strong>
                  <p className="text-muted detail-value">{formatOrganizer(selectedEvent.organizer_id)}</p>
                </div>
                <div>
                  <strong>Location</strong>
                  <p className="text-muted detail-value">{formatLocation(selectedEvent.location)}</p>
                </div>
              </div>

              <div className="event-detail-block">
                <strong>Description</strong>
                <p className="text-muted detail-value">{selectedEvent.description || 'No description'}</p>
              </div>

              <div className="event-detail-block">
                <strong>Ticket Types</strong>
                <div className="ticket-type-wrap detail-chips">
                  {(selectedEvent.ticket_types || []).length === 0 ? (
                    <span className="text-muted">No ticket types</span>
                  ) : (
                    selectedEvent.ticket_types.map((ticket) => (
                      <span key={`${selectedEvent._id}-detail-${ticket.type_name}`} className="ticket-type-chip">
                        {ticket.type_name}: {formatCurrency(ticket.price)} VND ({ticket.remaining_quantity}/{ticket.total_quantity})
                      </span>
                    ))
                  )}
                </div>
              </div>

            </div>
          </section>
        </div>
      )}
    </section>
  )
}

export default EventsManagement