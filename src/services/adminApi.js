import { EVENT_STATUSES } from '../constants/adminConfig'

const parseError = async (response) => {
  try {
    const data = await response.json()
    return data?.message || data?.error || `Request failed (${response.status})`
  } catch {
    return `Request failed (${response.status})`
  }
}

const request = async (apiUrl, token, path, options = {}) => {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (!response.ok) {
    throw new Error(await parseError(response))
  }

  if (response.status === 204) return null
  return response.json()
}

export const loginAdmin = (apiUrl, payload) =>
  request(apiUrl, '', '/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const fetchAdminBootstrap = async (apiUrl, token) => {
  const [me, users, categories, bookingsPayload, vouchers, ...eventLists] = await Promise.all([
    request(apiUrl, token, '/users/me'),
    request(apiUrl, token, '/users'),
    request(apiUrl, token, '/categories'),
    request(apiUrl, token, '/bookings/all?limit=100&page=1'),
    request(apiUrl, token, '/vouchers'),
    ...EVENT_STATUSES.map((status) => request(apiUrl, token, `/events?status=${status}`)),
  ])

  const eventsByStatus = {
    published: [],
    draft: [],
    cancelled: [],
    ended: [],
  }

  EVENT_STATUSES.forEach((status, index) => {
    eventsByStatus[status] = Array.isArray(eventLists[index]) ? eventLists[index] : []
  })

  return {
    me,
    users: Array.isArray(users) ? users : [],
    categories: Array.isArray(categories) ? categories : [],
    bookingsPayload: bookingsPayload || { bookings: [], total: 0, page: 1, totalPages: 1 },
    vouchers: Array.isArray(vouchers) ? vouchers : [],
    eventsByStatus,
  }
}

export const updateUserRole = (apiUrl, token, userId, role) =>
  request(apiUrl, token, `/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ role }),
  })

export const createCategory = (apiUrl, token, payload) =>
  request(apiUrl, token, '/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateCategory = (apiUrl, token, categoryId, payload) =>
  request(apiUrl, token, `/categories/${categoryId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const deleteCategory = (apiUrl, token, categoryId) =>
  request(apiUrl, token, `/categories/${categoryId}`, {
    method: 'DELETE',
  })

export const confirmBookingPayment = (apiUrl, token, bookingId) =>
  request(apiUrl, token, `/bookings/${bookingId}/confirm-payment`, {
    method: 'POST',
    body: JSON.stringify({}),
  })

export const cancelBooking = (apiUrl, token, bookingId, payload) =>
  request(apiUrl, token, `/bookings/${bookingId}/cancel`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const createVoucher = (apiUrl, token, payload) =>
  request(apiUrl, token, '/vouchers', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateVoucher = (apiUrl, token, voucherId, payload) =>
  request(apiUrl, token, `/vouchers/${voucherId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const deleteVoucher = (apiUrl, token, voucherId) =>
  request(apiUrl, token, `/vouchers/${voucherId}`, {
    method: 'DELETE',
  })