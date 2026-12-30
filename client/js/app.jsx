const { useState, useEffect, useRef } = React;

const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract'];

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

function useDebounce(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

/* ---------------------------------------------------------------- Auth */
function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = mode === 'login' ? await api.login(form) : await api.register(form);
      api.setSession(data.token, data.user);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="brand big">💼 JobTrack</div>
        <p className="muted center">Track every job application in one place</p>

        <div className="tabs">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Login</button>
          <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Register</button>
        </div>

        <form onSubmit={submit}>
          {mode === 'register' && (
            <label>Name
              <input name="name" value={form.name} onChange={change} placeholder="Your name" required />
            </label>
          )}
          <label>Email
            <input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required />
          </label>
          <label>Password
            <input type="password" name="password" value={form.password} onChange={change} placeholder="Min 6 characters" minLength="6" required />
          </label>
          {error && <div className="alert">{error}</div>}
          <button className="btn primary full" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
        <p className="muted small center">Demo (after <code>npm run seed</code>): demo@example.com / demo123</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- Dashboard */
function StatsPanel({ stats }) {
  if (!stats) return <div className="muted">Loading stats…</div>;
  const maxMonth = Math.max(1, ...stats.monthly.map((m) => m.count));
  const maxStatus = Math.max(1, ...Object.values(stats.counts));

  return (
    <div>
      <div className="cards">
        <div className="card stat"><span>Total</span><b>{stats.total}</b></div>
        {STATUSES.map((s) => (
          <div key={s} className={'card stat s-' + s}><span>{s}</span><b>{stats.counts[s]}</b></div>
        ))}
        <div className="card stat"><span>Interview rate</span><b>{stats.interviewRate}%</b></div>
        <div className="card stat"><span>Offer rate</span><b>{stats.offerRate}%</b></div>
      </div>

      <div className="grid3">
        <div className="card">
          <h3>Applications per month</h3>
          <div className="bars">
            {stats.monthly.map((m) => (
              <div className="bar-col" key={m.label}>
                <div className="bar-val">{m.count}</div>
                <div className="bar" style={{ height: (m.count / maxMonth) * 100 + '%' }} />
                <div className="bar-label">{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Pipeline</h3>
          {STATUSES.map((s) => (
            <div className="hbar-row" key={s}>
              <span className="hbar-label">{s}</span>
              <div className="hbar-track">
                <div className={'hbar-fill s-bg-' + s} style={{ width: (stats.counts[s] / maxStatus) * 100 + '%' }} />
              </div>
              <span className="hbar-num">{stats.counts[s]}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Upcoming interviews</h3>
          {stats.upcoming.length === 0 && <p className="muted">Nothing scheduled.</p>}
          <ul className="upcoming">
            {stats.upcoming.map((u) => (
              <li key={u._id}>
                <b>{u.company}</b>
                <span className="muted"> — {u.role}</span>
                <div className="date-pill">📅 {fmtDate(u.interviewDate)}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Add / Edit */
function ApplicationForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    company: initial?.company || '',
    role: initial?.role || '',
    location: initial?.location || '',
    jobType: initial?.jobType || 'Full-time',
    status: initial?.status || 'Applied',
    appliedDate: toInputDate(initial?.appliedDate) || new Date().toISOString().slice(0, 10),
    interviewDate: toInputDate(initial?.interviewDate),
    salary: initial?.salary || '',
    jobLink: initial?.jobLink || '',
    notes: initial?.notes || ''
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{initial ? 'Edit application' : 'Add application'}</h2>
        <form onSubmit={submit}>
          <div className="row">
            <label>Company *<input name="company" value={form.company} onChange={change} required /></label>
            <label>Role *<input name="role" value={form.role} onChange={change} required /></label>
          </div>
          <div className="row">
            <label>Location<input name="location" value={form.location} onChange={change} /></label>
            <label>Job type
              <select name="jobType" value={form.jobType} onChange={change}>
                {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <div className="row">
            <label>Status
              <select name="status" value={form.status} onChange={change}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Salary / stipend<input name="salary" value={form.salary} onChange={change} placeholder="e.g. 6 LPA" /></label>
          </div>
          <div className="row">
            <label>Applied on<input type="date" name="appliedDate" value={form.appliedDate} onChange={change} /></label>
            <label>Interview date<input type="date" name="interviewDate" value={form.interviewDate} onChange={change} /></label>
          </div>
          <label>Job link<input name="jobLink" value={form.jobLink} onChange={change} placeholder="https://…" /></label>
          <label>Notes<textarea name="notes" rows="3" value={form.notes} onChange={change} /></label>
          {error && <div className="alert">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- App */
function Dashboard({ user, onLogout }) {
  const [apps, setApps] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ q: '', status: '', sort: '-appliedDate', page: 1 });
  const [modal, setModal] = useState(null); // null | { initial }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const debouncedQ = useDebounce(filters.q);
  const firstRun = useRef(true);

  // reset to page 1 when search/filter changes
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    setFilters((f) => ({ ...f, page: 1 }));
  }, [debouncedQ, filters.status, filters.sort]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.list({ q: debouncedQ, status: filters.status, sort: filters.sort, page: filters.page, limit: 8 })
      .then((res) => {
        if (cancelled) return;
        setApps(res.data);
        setMeta({ total: res.total, pages: res.pages });
        setError('');
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [debouncedQ, filters.status, filters.sort, filters.page, refresh]);

  useEffect(() => {
    api.stats().then(setStats).catch(() => {});
  }, [refresh]);

  const reload = () => setRefresh((n) => n + 1);

  async function save(form) {
    if (modal.initial) await api.update(modal.initial._id, form);
    else await api.create(form);
    setModal(null);
    reload();
  }

  async function changeStatus(id, status) {
    try { await api.setStatus(id, status); reload(); } catch (e) { setError(e.message); }
  }

  async function remove(a) {
    if (!window.confirm('Delete application for ' + a.company + '?')) return;
    try { await api.remove(a._id); reload(); } catch (e) { setError(e.message); }
  }

  return (
    <div>
      <header className="topbar">
        <div className="brand">💼 JobTrack</div>
        <div className="topbar-right">
          <span className="muted">Hi, {user.name}</span>
          <button className="btn" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="container">
        <StatsPanel stats={stats} />

        <div className="card">
          <div className="toolbar">
            <input
              className="search"
              placeholder="Search company, role or location…"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            />
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
              <option value="-appliedDate">Newest first</option>
              <option value="appliedDate">Oldest first</option>
              <option value="company">Company A–Z</option>
              <option value="-company">Company Z–A</option>
              <option value="interviewDate">Interview date</option>
            </select>
            <button className="btn primary" onClick={() => setModal({ initial: null })}>+ Add application</button>
          </div>

          {error && <div className="alert">{error}</div>}

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Company</th><th>Role</th><th>Type</th><th>Applied</th><th>Interview</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <b>{a.company}</b>
                      <div className="muted small">{a.location || '—'}</div>
                    </td>
                    <td>
                      {a.jobLink ? <a href={a.jobLink} target="_blank" rel="noreferrer">{a.role}</a> : a.role}
                      {a.salary && <div className="muted small">{a.salary}</div>}
                    </td>
                    <td>{a.jobType}</td>
                    <td>{fmtDate(a.appliedDate)}</td>
                    <td>{fmtDate(a.interviewDate)}</td>
                    <td>
                      <select className={'badge s-' + a.status} value={a.status} onChange={(e) => changeStatus(a._id, e.target.value)}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="actions">
                      <button className="icon-btn" title="Edit" onClick={() => setModal({ initial: a })}>✏️</button>
                      <button className="icon-btn" title="Delete" onClick={() => remove(a)}>🗑️</button>
                    </td>
                  </tr>
                ))}
                {!loading && apps.length === 0 && (
                  <tr><td colSpan="7" className="muted center pad">No applications found. Click “+ Add application”.</td></tr>
                )}
                {loading && apps.length === 0 && (
                  <tr><td colSpan="7" className="muted center pad">Loading…</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pager">
            <span className="muted">{meta.total} application{meta.total === 1 ? '' : 's'}</span>
            <div>
              <button className="btn" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
              <span className="pager-num">Page {filters.page} / {meta.pages}</span>
              <button className="btn" disabled={filters.page >= meta.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
            </div>
          </div>
        </div>
      </main>

      {modal && <ApplicationForm initial={modal.initial} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => (api.getToken() ? api.getUser() : null));
  const logout = () => { api.clearSession(); setUser(null); };
  return user ? <Dashboard user={user} onLogout={logout} /> : <AuthPage onAuth={setUser} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
