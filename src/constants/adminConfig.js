const API_URL_FROM_ENV = import.meta.env.VITE_API_URL

// Keep a local default for development while avoiding hard-coded production URLs.
export const BASE_API_URL =
  (API_URL_FROM_ENV || 'http://localhost:3000/api').replace(/\/+$/, '')

export const EVENT_STATUSES = ['published', 'draft', 'cancelled', 'ended']

export const ROLE_TOGGLE_MAP = {
  attendee: 'organizer',
  organizer: 'attendee',
}

export const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'users', label: 'Users' },
  { id: 'events', label: 'Events & Ticket Types' },
  { id: 'categories', label: 'Categories' },
  { id: 'bookings', label: 'All Bookings' },
  { id: 'vouchers', label: 'Vouchers' },
]