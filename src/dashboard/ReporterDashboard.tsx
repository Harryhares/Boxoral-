import { useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, ClipboardList, Lightbulb, Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { CampusRecord, Priority, RecordType } from '../lib/types'
import DashboardLayout from './DashboardLayout'
import { ReportDetailsModal, ReportProgressChart, ReportTable, StatCard, dateLabel } from './DashboardComponents'
import { getNotifications, getReporterRecords, markNotificationRead, submitRecord } from './dashboard.service'

const categories = ['Infrastructure', 'Water & sanitation', 'Cleanliness', 'Safety & security', 'Campus facilities', 'IT & connectivity', 'Other']

export default function ReporterDashboard({ section }: { section: string }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  const authUser = user
  const [records, setRecords] = useState(() => getReporterRecords(authUser))
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CampusRecord | null>(null)
  const [notifications, setNotifications] = useState(() => getNotifications(authUser))
  const [toast, setToast] = useState('')
  const [form, setForm] = useState({
    title: '',
    category: 'Infrastructure',
    location: '',
    description: '',
    priority: 'Medium' as Priority,
    anonymous: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const issues = records.filter((record) => record.type === 'Issue')
  const suggestions = records.filter((record) => record.type === 'Suggestion')
  const counts = {
    total: issues.length,
    submitted: issues.filter((record) => record.status === 'Submitted').length,
    review: issues.filter((record) => record.status === 'Under review').length,
    progress: issues.filter((record) => record.status === 'In progress').length,
    resolved: issues.filter((record) => record.status === 'Resolved').length,
  }

  const visible = useMemo(() => {
    const type: RecordType = section === 'suggestions' ? 'Suggestion' : 'Issue'
    return records.filter((record) => record.type === type &&
      `${record.id} ${record.title} ${record.category} ${record.location}`.toLowerCase().includes(search.toLowerCase())
    )
  }, [records, section, search])

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  function submit(event: FormEvent, type: RecordType) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!form.title.trim()) nextErrors.title = 'A title is required.'
    if (!form.location.trim()) nextErrors.location = 'A campus location is required.'
    if (form.description.trim().length < 12) nextErrors.description = 'Provide at least 12 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const record = submitRecord(authUser, { ...form, type })
    setRecords(getReporterRecords(authUser))
    setNotifications(getNotifications(authUser))
    setForm({ title: '', category: 'Infrastructure', location: '', description: '', priority: 'Medium', anonymous: false })
    setErrors({})
    notify(`${type} submitted. Reference: ${record.id}`)
  }

  function markRead(id: string) {
    markNotificationRead(id)
    setNotifications(getNotifications(authUser))
  }

  return (
    <DashboardLayout role="Reporter" section={section}>
      {section === 'overview' && (
        <>
          <section className="welcome-row"><div><div className="eyebrow">{user.institutionName.toUpperCase()}</div><h1>My campus overview</h1><p className="subheading">Submit concerns and track the progress of your reports.</p></div><div className="welcome-actions"><button className="button button-secondary" onClick={() => navigate('/reporter/dashboard/submit-suggestion')}><Lightbulb size={16}/> Suggest an idea</button><button className="button button-primary" onClick={() => navigate('/reporter/dashboard/submit-issue')}><Plus size={17}/> Submit issue</button></div></section>
          <section className="stat-grid">
            <StatCard label="My reports" value={counts.total} note="Submitted issues" icon={<ClipboardList size={18}/>} tone="navy"/>
            <StatCard label="Pending" value={counts.submitted} note="Awaiting review" icon={<AlertCircle size={18}/>} tone="red"/>
            <StatCard label="Under review" value={counts.review} note="Being assessed" icon={<Search size={18}/>} tone="blue"/>
            <StatCard label="In progress" value={counts.progress} note="Work underway" icon={<AlertCircle size={18}/>} tone="blue"/>
            <StatCard label="Resolved" value={counts.resolved} note="Completed" icon={<CheckCircle2 size={18}/>} tone="green"/>
            <StatCard label="Suggestions" value={suggestions.length} note="Ideas submitted" icon={<Lightbulb size={18}/>} tone="navy"/>
          </section>
          <section className="content-grid"><div className="panel reports-panel"><div className="panel-heading"><div><h2>Recent submissions</h2><p>Your latest reports and suggestions</p></div></div><ReportTable records={records.slice().sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,6)} onOpen={setSelected}/></div><div className="right-column"><ReportProgressChart title="My report progress" submitted={counts.submitted} review={counts.review} progress={counts.progress} resolved={counts.resolved}/><div className="panel status-panel"><div className="panel-heading"><div><h2>Latest updates</h2><p>News about your submissions</p></div></div>{notifications.slice(0,4).map((notification) => <div className="activity-item" key={notification.id}><div className="activity-dot"><CheckCircle2 size={14}/></div><div><strong>{notification.title}</strong><p>{notification.message}</p></div></div>)}</div></div></section>
        </>
      )}

      {section === 'submit-issue' && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">NEW CAMPUS REPORT</div><h1>Submit an issue</h1><p className="subheading">Give the campus team enough detail to take action.</p></div></div><div className="panel auth-form-card"><form onSubmit={(event) => submit(event, 'Issue')} noValidate><label className="field-label">Issue title *<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="What needs attention?" />{errors.title && <span className="auth-field-error">{errors.title}</span>}</label><div className="form-two-col"><label className="field-label">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label className="field-label">Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as Priority })}><option>Low</option><option>Medium</option><option>High</option></select></label></div><label className="field-label">Campus location *<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Building, block or landmark"/>{errors.location && <span className="auth-field-error">{errors.location}</span>}</label><label className="field-label">Description *<textarea rows={5} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe what happened and where."/>{errors.description && <span className="auth-field-error">{errors.description}</span>}</label><label className="anonymous-check"><input type="checkbox" checked={form.anonymous} onChange={(event) => setForm({ ...form, anonymous: event.target.checked })}/><span><strong>Submit anonymously</strong><small>Your name will not be shown publicly with this submission.</small></span></label><div className="form-actions"><button className="button button-primary" type="submit">Submit report <CheckCircle2 size={16}/></button></div></form></div></section>
      )}

      {(section === 'reports' || section === 'suggestions') && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">MY CAMPUS VOICE</div><h1>{section === 'suggestions' ? 'My suggestions' : 'My reports'}</h1><p className="subheading">{section === 'suggestions' ? 'Ideas you have submitted for review.' : 'Only reports submitted by your account are shown.'}</p></div><button className="button button-primary" onClick={() => navigate(section === 'suggestions' ? '/reporter/dashboard/submit-suggestion' : '/reporter/dashboard/submit-issue')}>{section === 'suggestions' ? <><Lightbulb size={16}/> Submit idea</> : <><Plus size={16}/> Submit issue</>}</button></div><div className="panel list-panel"><div className="filter-bar"><div className="search-box"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search my submissions"/></div></div><ReportTable records={visible} onOpen={setSelected} extended={false}/></div></section>
      )}

      {section === 'submit-suggestion' && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">CAMPUS IDEA</div><h1>Submit a suggestion</h1><p className="subheading">Share an idea that could improve campus life.</p></div></div><div className="panel auth-form-card"><form onSubmit={(event) => submit(event, 'Suggestion')} noValidate><label className="field-label">Suggestion title *<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="What would you like to improve?"/>{errors.title && <span className="auth-field-error">{errors.title}</span>}</label><div className="form-two-col"><label className="field-label">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label className="field-label">Campus location<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Optional location"/></label></div><label className="field-label">Suggestion details *<textarea rows={5} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Explain the idea and the benefit it could bring."/>{errors.description && <span className="auth-field-error">{errors.description}</span>}</label><label className="anonymous-check"><input type="checkbox" checked={form.anonymous} onChange={(event) => setForm({ ...form, anonymous: event.target.checked })}/><span><strong>Submit anonymously</strong><small>Your name will not be shown publicly.</small></span></label><div className="form-actions"><button className="button button-primary" type="submit">Submit suggestion <CheckCircle2 size={16}/></button></div></form></div></section>
      )}

      {section === 'notifications' && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">UPDATES</div><h1>Notifications</h1><p className="subheading">Changes relevant to your reports and suggestions.</p></div></div><div className="panel activity-panel">{notifications.map((notification) => <button className={`notification-list-item ${notification.read ? '' : 'unread'}`} key={notification.id} onClick={() => markRead(notification.id)}><div className="activity-dot"><CheckCircle2 size={14}/></div><div><strong>{notification.title}</strong><p>{notification.message}</p></div><time>{dateLabel(notification.createdAt)}</time></button>)}</div></section>
      )}

      <ReportDetailsModal record={selected} onClose={() => setSelected(null)}/>
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </DashboardLayout>
  )
}
