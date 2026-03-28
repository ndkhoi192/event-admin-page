import { useMemo } from 'react'

const formatDayKey = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString().slice(0, 10)
}

const formatDayLabel = (dayKey) => {
  const date = new Date(`${dayKey}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dayKey
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
}

const aggregateByDay = (items, extractor, days = 10) => {
  const bucket = new Map()

  items.forEach((item) => {
    const dayKey = formatDayKey(extractor(item))
    if (!dayKey) return
    bucket.set(dayKey, (bucket.get(dayKey) || 0) + 1)
  })

  const sorted = [...bucket.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-days)

  return sorted.map(([day, value]) => ({ day, label: formatDayLabel(day), value }))
}

const aggregateSumByDay = (items, dateExtractor, valueExtractor, days = 10) => {
  const bucket = new Map()

  items.forEach((item) => {
    const dayKey = formatDayKey(dateExtractor(item))
    if (!dayKey) return
    const value = Number(valueExtractor(item) || 0)
    bucket.set(dayKey, (bucket.get(dayKey) || 0) + value)
  })

  const sorted = [...bucket.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-days)

  return sorted.map(([day, value]) => ({ day, label: formatDayLabel(day), value }))
}

const MiniBarChart = ({ title, data, emptyText, formatter = (value) => value }) => {
  const max = Math.max(...data.map((item) => item.value), 1)

  return (
    <article className="mini-chart-card">
      <h4>{title}</h4>
      {data.length === 0 ? (
        <p className="text-muted">{emptyText}</p>
      ) : (
        <div className="mini-bars">
          {data.map((item) => (
            <div className="mini-bar-item" key={`${title}-${item.day}`}>
              <div className="mini-bar-track">
                <div
                  className="mini-bar-fill"
                  style={{ height: `${Math.max((item.value / max) * 100, 5)}%` }}
                  title={`${item.label}: ${formatter(item.value)}`}
                />
              </div>
              <span>{item.label}</span>
              <strong>{formatter(item.value)}</strong>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}

const MetricListChart = ({ title, rows, emptyText, formatter = (value) => value }) => {
  const max = Math.max(...rows.map((item) => item.value), 1)

  return (
    <article className="mini-chart-card">
      <h4>{title}</h4>
      {rows.length === 0 ? (
        <p className="text-muted">{emptyText}</p>
      ) : (
        <ul className="metric-list">
          {rows.map((row) => (
            <li key={`${title}-${row.label}`}>
              <div className="metric-list-row">
                <span>{row.label}</span>
                <strong>{formatter(row.value)}</strong>
              </div>
              <div className="metric-track">
                <div className="metric-fill" style={{ width: `${(row.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function OverviewDashboard({ stats, bookings, eventsByStatus }) {
  const allEvents = useMemo(
    () => Object.values(eventsByStatus || {}).flat(),
    [eventsByStatus]
  )

  const bookingChartData = useMemo(
    () => aggregateByDay(bookings || [], (item) => item.createdAt),
    [bookings]
  )

  const eventChartData = useMemo(
    () => aggregateByDay(allEvents, (item) => item.date_time),
    [allEvents]
  )

  const revenueChartData = useMemo(
    () => aggregateSumByDay(
      (bookings || []).filter((item) => item.payment_status === 'paid'),
      (item) => item.createdAt,
      (item) => item.total_amount
    ),
    [bookings]
  )

  const eventStatusRows = useMemo(() => {
    return Object.entries(eventsByStatus || {})
      .filter(([label]) => label !== 'draft')
      .map(([label, list]) => ({
        label,
        value: Array.isArray(list) ? list.length : 0,
      }))
  }, [eventsByStatus])

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Dashboard Overview</h3>
      </div>

      <div className="kpi-grid kpi-grid-wide">
        {stats.map((item) => (
          <article className="kpi-card" key={item.label}>
            <p>{item.label}</p>
            <strong>{item.value}</strong>
          </article>
        ))}
      </div>

      <div className="chart-grid">
        <MiniBarChart
          title="Bookings by Day"
          data={bookingChartData}
          emptyText="No booking activity available."
        />
        <MiniBarChart
          title="Revenue by Day"
          data={revenueChartData}
          emptyText="No paid booking revenue available."
          formatter={(value) => Number(value || 0).toLocaleString('en-US')}
        />
        <MiniBarChart
          title="Events by Day"
          data={eventChartData}
          emptyText="No event date data available."
        />
        <MetricListChart
          title="Events by Status"
          rows={eventStatusRows}
          emptyText="No event status data available."
        />
      </div>
    </section>
  )
}

export default OverviewDashboard