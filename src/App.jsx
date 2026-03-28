import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import { BASE_API_URL, EVENT_STATUSES, MENU_ITEMS } from './constants/adminConfig'
import {
  loginAdmin,
  fetchAdminBootstrap,
  createCategory,
  updateCategory,
  deleteCategory,
  updateVoucher,
  deleteVoucher,
} from './services/adminApi'
import LoginPage from './components/LoginPage'
import AdminShell from './components/layout/AdminShell'
import OverviewDashboard from './components/modules/OverviewDashboard'
import UsersManagement from './components/modules/UsersManagement'
import EventsManagement from './components/modules/EventsManagement'
import CategoriesManagement from './components/modules/CategoriesManagement'
import BookingsManagement from './components/modules/BookingsManagement'
import VouchersManagement from './components/modules/VouchersManagement'

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || '')
  const [apiUrl] = useState(() => localStorage.getItem('admin_api_url') || BASE_API_URL)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })

  const [activeModule, setActiveModule] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [eventsByStatus, setEventsByStatus] = useState({
    published: [],
    draft: [],
    cancelled: [],
    ended: [],
  })
  const [categories, setCategories] = useState([])
  const [bookingsPayload, setBookingsPayload] = useState({ bookings: [], total: 0, page: 1, totalPages: 1 })
  const [vouchers, setVouchers] = useState([])

  const isLoggedIn = Boolean(token && user)

  const stats = useMemo(() => {
    const allBookings = bookingsPayload.bookings || []
    const totalRevenue = allBookings
      .filter((item) => item.payment_status === 'paid')
      .reduce((sum, item) => sum + Number(item.total_amount || 0), 0)
    const platformRevenue = Math.round(totalRevenue * 0.1)
    const totalEvents = EVENT_STATUSES.reduce(
      (sum, status) => sum + (eventsByStatus[status]?.length || 0),
      0
    )

    return [
      { label: 'Total Users', value: users.length },
      { label: 'Total Events', value: totalEvents },
      { label: 'All Bookings', value: bookingsPayload.total || allBookings.length },
      { label: 'Platform Revenue (10%)', value: `${platformRevenue.toLocaleString('en-US')} VND` },
      { label: 'Categories', value: categories.length },
    ]
  }, [users, eventsByStatus, bookingsPayload, categories])

  const clearSession = useCallback((message = '') => {
    setToken('')
    setUser(null)
    setUsers([])
    setEventsByStatus({ published: [], draft: [], cancelled: [], ended: [] })
    setCategories([])
    setBookingsPayload({ bookings: [], total: 0, page: 1, totalPages: 1 })
    setVouchers([])
    setActiveModule('dashboard')
    localStorage.removeItem('admin_token')
    setNotice(message)
  }, [])

  const loadAdminData = useCallback(async (authToken = token) => {
    if (!authToken) return

    setLoading(true)
    setError('')
    try {
      const payload = await fetchAdminBootstrap(apiUrl, authToken)

      if (payload.me?.role !== 'admin') {
        clearSession('This area is restricted to system admins only.')
        setError('This area is restricted to system admins only.')
        return
      }

      setUser(payload.me)
      setUsers(payload.users)
      setEventsByStatus(payload.eventsByStatus)
      setCategories(payload.categories)
      setBookingsPayload(payload.bookingsPayload)
      setVouchers(payload.vouchers)
      setNotice('')
    } catch (apiError) {
      setError(apiError.message || 'Failed to load admin data.')
      if (/401|403/.test(String(apiError.message || ''))) {
        clearSession('Your session expired. Please sign in again.')
      }
    } finally {
      setLoading(false)
    }
  }, [apiUrl, clearSession, token])

  useEffect(() => {
    if (!token) return
    loadAdminData(token)
  }, [token, loadAdminData])

  useEffect(() => {
    setNotice('')
  }, [activeModule])

  const onLoginSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setNotice('')

    try {
      const loginData = await loginAdmin(apiUrl, loginForm)

      if (loginData.role !== 'admin') {
        setError('This area is restricted to system admins only.')
        return
      }

      localStorage.setItem('admin_token', loginData.token)
      setToken(loginData.token)
      setNotice('Signed in successfully.')
    } catch (loginError) {
      setError(loginError.message || 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  const onCreateCategory = async (name) => {
    setLoading(true)
    setError('')
    try {
      await createCategory(apiUrl, token, { name })
      await loadAdminData()
      setNotice('Category created successfully.')
    } catch (apiError) {
      setError(apiError.message || 'Failed to create category.')
    } finally {
      setLoading(false)
    }
  }

  const onUpdateCategory = async (id, name) => {
    setLoading(true)
    setError('')
    try {
      await updateCategory(apiUrl, token, id, { name })
      await loadAdminData()
      setNotice('Category updated successfully.')
    } catch (apiError) {
      setError(apiError.message || 'Failed to update category.')
    } finally {
      setLoading(false)
    }
  }

  const onDeleteCategory = async (id) => {
    setLoading(true)
    setError('')
    try {
      await deleteCategory(apiUrl, token, id)
      await loadAdminData()
      setNotice('Category deleted successfully.')
    } catch (apiError) {
      setError(apiError.message || 'Failed to delete category.')
    } finally {
      setLoading(false)
    }
  }

  const onUpdateVoucher = async (id, payload) => {
    setLoading(true)
    setError('')
    try {
      await updateVoucher(apiUrl, token, id, payload)
      await loadAdminData()
      setNotice('Voucher updated successfully.')
    } catch (apiError) {
      setError(apiError.message || 'Failed to update voucher.')
    } finally {
      setLoading(false)
    }
  }

  const onDeleteVoucher = async (id) => {
    setLoading(true)
    setError('')
    try {
      await deleteVoucher(apiUrl, token, id)
      await loadAdminData()
      setNotice('Voucher deleted successfully.')
    } catch (apiError) {
      setError(apiError.message || 'Failed to delete voucher.')
    } finally {
      setLoading(false)
    }
  }

  const renderModule = () => {
    if (activeModule === 'dashboard') {
      return (
        <OverviewDashboard
          stats={stats}
          bookings={bookingsPayload.bookings || []}
          eventsByStatus={eventsByStatus}
        />
      )
    }

    if (activeModule === 'users') {
      return <UsersManagement users={users} />
    }

    if (activeModule === 'events') {
      return <EventsManagement eventsByStatus={eventsByStatus} />
    }

    if (activeModule === 'categories') {
      return (
        <CategoriesManagement
          categories={categories}
          onCreateCategory={onCreateCategory}
          onUpdateCategory={onUpdateCategory}
          onDeleteCategory={onDeleteCategory}
        />
      )
    }

    if (activeModule === 'bookings') {
      return <BookingsManagement bookingsPayload={bookingsPayload} />
    }

    return (
      <VouchersManagement
        vouchers={vouchers}
        onUpdateVoucher={onUpdateVoucher}
        onDeleteVoucher={onDeleteVoucher}
      />
    )
  }

  if (!isLoggedIn) {
    return (
      <LoginPage
        loginForm={loginForm}
        setLoginForm={setLoginForm}
        onSubmit={onLoginSubmit}
        loading={loading}
        error={error}
        notice={notice}
      />
    )
  }

  return (
    <AdminShell
      user={user}
      menuItems={MENU_ITEMS}
      activeModule={activeModule}
      setActiveModule={setActiveModule}
      onRefresh={() => loadAdminData()}
      onLogout={() => clearSession('Signed out successfully.')}
      loading={loading}
      error={error}
      notice={notice}
    >
      {renderModule()}
    </AdminShell>
  )
}

export default App