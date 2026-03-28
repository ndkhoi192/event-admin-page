import { useMemo, useState } from 'react'

const PAGE_SIZE = 15

const formatDateTime = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleString('en-US')
}

function BookingsManagement({ bookingsPayload }) {
  const bookings = useMemo(() => bookingsPayload?.bookings || [], [bookingsPayload])
  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.max(Math.ceil(bookings.length / PAGE_SIZE), 1)
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const pagedBookings = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE
    return bookings.slice(start, start + PAGE_SIZE)
  }, [bookings, safeCurrentPage])

  const firstItemIndex = bookings.length === 0 ? 0 : (safeCurrentPage - 1) * PAGE_SIZE + 1
  const lastItemIndex = Math.min(safeCurrentPage * PAGE_SIZE, bookings.length)

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>All Bookings Management</h3>
        <span className="text-muted">
          Showing {firstItemIndex}-{lastItemIndex} of {bookings.length}
        </span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>User</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Method</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {pagedBookings.map((booking) => (
              <tr key={booking._id}>
                <td>{booking.event_id?.title || 'N/A'}</td>
                <td>{booking.user_id?.email || 'N/A'}</td>
                <td>{Number(booking.total_amount || 0).toLocaleString('en-US')} VND</td>
                <td>
                  <span className={`status ${booking.payment_status}`}>{booking.payment_status}</span>
                </td>
                <td>{booking.payment_method || 'N/A'}</td>
                <td>{formatDateTime(booking.createdAt)}</td>
              </tr>
            ))}
            {pagedBookings.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <p className="text-muted">No bookings found.</p>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="pagination-wrap">
        <button
          type="button"
          className="ghost-btn"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={safeCurrentPage === 1}
        >
          Previous
        </button>

        <span className="pagination-text">Page {safeCurrentPage} / {totalPages}</span>

        <button
          type="button"
          className="ghost-btn"
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={safeCurrentPage === totalPages}
        >
          Next
        </button>
      </div>
    </section>
  )
}

export default BookingsManagement