function LoginPage({
  loginForm,
  setLoginForm,
  onSubmit,
  loading,
  error,
  notice,
}) {
  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={onSubmit}>
        <p className="eyebrow">System Admin</p>
        <h1>Admin Login</h1>

        <label>
          Email
          <input
            type="email"
            value={loginForm.email}
            onChange={(event) =>
              setLoginForm((prev) => ({ ...prev, email: event.target.value }))
            }
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={loginForm.password}
            onChange={(event) =>
              setLoginForm((prev) => ({ ...prev, password: event.target.value }))
            }
            required
          />
        </label>

        {error ? <p className="message error">{error}</p> : null}
        {notice ? <p className="message ok">{notice}</p> : null}

        <button className="solid-btn" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage