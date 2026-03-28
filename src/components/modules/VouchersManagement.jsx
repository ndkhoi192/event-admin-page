import { useMemo, useState } from 'react'

const defaultForm = {
  code: '',
  discount_type: 'fixed',
  discount_value: '',
  min_order_value: '0',
  expiry_date: '',
}

const normalizeVoucherPayload = (formData) => ({
  code: String(formData.code || '').trim().toUpperCase(),
  discount_type: formData.discount_type,
  discount_value: Number(formData.discount_value || 0),
  min_order_value: Number(formData.min_order_value || 0),
  expiry_date: new Date(formData.expiry_date).toISOString(),
})

const formatDate = (value) => {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'N/A'
  return date.toLocaleDateString('en-US')
}

function VouchersManagement({ vouchers, onUpdateVoucher, onDeleteVoucher }) {
  const [formData, setFormData] = useState(defaultForm)
  const [editingId, setEditingId] = useState('')
  const [filters, setFilters] = useState({
    code: '',
    type: 'all',
    owner: '',
    expiry: 'all',
  })

  const filteredVouchers = useMemo(() => {
    const codeFilter = filters.code.trim().toLowerCase()
    const ownerFilter = filters.owner.trim().toLowerCase()
    const now = new Date()

    return vouchers.filter((voucher) => {
      const matchesCode = !codeFilter || String(voucher.code || '').toLowerCase().includes(codeFilter)
      const matchesType = filters.type === 'all' || voucher.discount_type === filters.type
      const ownerText = String(voucher.organizer_id?.email || voucher.organizer_id?.full_name || '').toLowerCase()
      const matchesOwner = !ownerFilter || ownerText.includes(ownerFilter)
      const expiryDate = voucher.expiry_date ? new Date(voucher.expiry_date) : null
      const isExpired = expiryDate ? expiryDate < now : false
      const matchesExpiry =
        filters.expiry === 'all' ||
        (filters.expiry === 'active' && !isExpired) ||
        (filters.expiry === 'expired' && isExpired)
      return matchesCode && matchesType && matchesOwner && matchesExpiry
    })
  }, [vouchers, filters])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.code.trim()) count += 1
    if (filters.type !== 'all') count += 1
    if (filters.owner.trim()) count += 1
    if (filters.expiry !== 'all') count += 1
    return count
  }, [filters])

  const submitVoucher = () => {
    if (!editingId) return
    if (!formData.code || !formData.discount_value || !formData.expiry_date) return

    const payload = normalizeVoucherPayload(formData)
    onUpdateVoucher(editingId, payload)

    setFormData(defaultForm)
    setEditingId('')
  }

  const editVoucher = (voucher) => {
    setEditingId(voucher._id)
    setFormData({
      code: voucher.code || '',
      discount_type: voucher.discount_type || 'fixed',
      discount_value: String(voucher.discount_value || ''),
      min_order_value: String(voucher.min_order_value || 0),
      expiry_date: voucher.expiry_date ? new Date(voucher.expiry_date).toISOString().slice(0, 10) : '',
    })
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Voucher Management</h3>
        <span className="text-muted">Results: {filteredVouchers.length} / {vouchers.length}</span>
      </div>

      <div className="voucher-filter-card">
        <div className="voucher-filter-head">
          <p className="voucher-filter-title">Filter vouchers</p>
          <span className="text-muted">Active filters: {activeFilterCount}</span>
        </div>

        <div className="voucher-filter-grid">
          <input
            type="text"
            placeholder="Code"
            value={filters.code}
            onChange={(event) => setFilters((prev) => ({ ...prev, code: event.target.value }))}
          />
          <select
            value={filters.type}
            onChange={(event) => setFilters((prev) => ({ ...prev, type: event.target.value }))}
          >
            <option value="all">All types</option>
            <option value="fixed">Fixed</option>
            <option value="percentage">Percentage</option>
          </select>
          <select
            value={filters.expiry}
            onChange={(event) => setFilters((prev) => ({ ...prev, expiry: event.target.value }))}
          >
            <option value="all">All expiry states</option>
            <option value="active">Active only</option>
            <option value="expired">Expired only</option>
          </select>
          <input
            type="text"
            placeholder="Owner email"
            value={filters.owner}
            onChange={(event) => setFilters((prev) => ({ ...prev, owner: event.target.value }))}
          />
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setFilters({ code: '', type: 'all', owner: '', expiry: 'all' })}
          >
            Reset Filter
          </button>
        </div>
      </div>

      {editingId ? (
        <div className="voucher-edit-card">
          <div className="voucher-filter-head">
            <p className="voucher-filter-title">Editing voucher</p>
            <span className="text-muted">ID: {editingId}</span>
          </div>
          <div className="voucher-form-grid">
            <input
              type="text"
              placeholder="Code"
              value={formData.code}
              onChange={(event) => setFormData((prev) => ({ ...prev, code: event.target.value }))}
            />
            <select
              value={formData.discount_type}
              onChange={(event) => setFormData((prev) => ({ ...prev, discount_type: event.target.value }))}
            >
              <option value="fixed">Fixed</option>
              <option value="percentage">Percentage</option>
            </select>
            <input
              type="number"
              placeholder="Discount value"
              value={formData.discount_value}
              onChange={(event) => setFormData((prev) => ({ ...prev, discount_value: event.target.value }))}
            />
            <input
              type="number"
              placeholder="Min order value"
              value={formData.min_order_value}
              onChange={(event) => setFormData((prev) => ({ ...prev, min_order_value: event.target.value }))}
            />
            <input
              type="date"
              value={formData.expiry_date}
              onChange={(event) => setFormData((prev) => ({ ...prev, expiry_date: event.target.value }))}
            />
            <button type="button" className="solid-btn" onClick={submitVoucher}>
              Update Voucher
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                setEditingId('')
                setFormData(defaultForm)
              }}
            >
              Cancel Edit
            </button>
          </div>
        </div>
      ) : null}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Type</th>
              <th>Value</th>
              <th>Min Order</th>
              <th>Expiry</th>
              <th>State</th>
              <th>Owner</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredVouchers.map((voucher) => (
              <tr key={voucher._id}>
                <td>
                  <span className="voucher-code-pill">{voucher.code}</span>
                </td>
                <td className="text-capitalize">{voucher.discount_type}</td>
                <td>{Number(voucher.discount_value || 0).toLocaleString('en-US')}</td>
                <td>{Number(voucher.min_order_value || 0).toLocaleString('en-US')}</td>
                <td>{formatDate(voucher.expiry_date)}</td>
                <td>
                  <span className={`status ${new Date(voucher.expiry_date) < new Date() ? 'expired' : 'paid'}`}>
                    {new Date(voucher.expiry_date) < new Date() ? 'expired' : 'active'}
                  </span>
                </td>
                <td>{voucher.organizer_id?.email || voucher.organizer_id?.full_name || 'N/A'}</td>
                <td>
                  <div className="row-actions">
                    <button type="button" className="inline-action" onClick={() => editVoucher(voucher)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="danger-btn danger-btn-sm"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this voucher?')) {
                          onDeleteVoucher(voucher._id)
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredVouchers.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <p className="text-muted">No vouchers match current filters.</p>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default VouchersManagement