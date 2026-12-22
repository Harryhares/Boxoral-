import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, ClipboardList, Filter, Lightbulb, Search, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import type { CampusRecord, Status } from '../lib/types'
import DashboardLayout from './DashboardLayout'
import { dateLabel, ReportDetailsModal, ReportProgressChart, ReportTable, StatCard } from './DashboardComponents'
import { getActivities, getInstitutionRecords, teams, updateRecord } from './dashboard.service'

const statuses: Status[] = ['Submitted', 'Under review', 'In progress', 'Resolved']

export default function AdminDashboard({ section }: { section: string }) {
  const { user } = useAuth()
  if (!user) return null
  const authUser = user
  const [records, setRecords] = useState(() => getInstitutionRecords(authUser))
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [selected, setSelected] = useState<CampusRecord | null>(null)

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
    const type = section === 'suggestions' ? 'Suggestion' : 'Issue'
    return records.filter((record) => record.type === type &&
      (statusFilter === 'All statuses' || record.status === statusFilter) &&
      (categoryFilter === 'All categories' || record.category === categoryFilter) &&
      `${record.id} ${record.title} ${record.category} ${record.location}`.toLowerCase().includes(search.toLowerCase())
    )
  }, [records, section, search, statusFilter, categoryFilter])

  function refresh() { setRecords(getInstitutionRecords(authUser)) }
  function changeStatus(status: Status) {
    if (!selected) return
    const updated = updateRecord(authUser, selected.id, { status })
    if (updated) setSelected(updated)
    refresh()
  }
  function assign(team: string) {
    if (!selected) return
    const updated = updateRecord(authUser, selected.id, { assignedTo: team })
    if (updated) setSelected(updated)
    refresh()
  }

  return (
    <DashboardLayout role="Administrator" section={section}>
      {section === 'overview' && (
        <>
          <section className="welcome-row"><div><div className="eyebrow">{user.institutionName.toUpperCase()}</div><h1>Institution overview</h1><p className="subheading">Manage reports, assignments and campus response activity.</p></div></section>
          <section className="stat-grid">
            <StatCard label="Total reports" value={counts.total} note="Institution reports" icon={<ClipboardList size={18}/>} tone="navy"/>
            <StatCard label="Pending" value={counts.submitted} note="Awaiting review" icon={<AlertCircle size={18}/>} tone="red"/>
            <StatCard label="Under review" value={counts.review} note="Being assessed" icon={<Search size={18}/>} tone="blue"/>
            <StatCard label="In progress" value={counts.progress} note="Assigned work" icon={<Users size={18}/>} tone="blue"/>
            <StatCard label="Resolved" value={counts.resolved} note="Completed" icon={<CheckCircle2 size={18}/>} tone="green"/>
            <StatCard label="Suggestions" value={suggestions.length} note="Community ideas" icon={<Lightbulb size={18}/>} tone="navy"/>
          </section>
          <section className="content-grid">
            <div className="panel reports-panel"><div className="panel-heading"><div><h2>Recent reports</h2><p>Latest institutional submissions</p></div></div><ReportTable records={issues.slice().sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,5)} onOpen={setSelected} extended={false}/></div>
            <div className="right-column"><ReportProgressChart submitted={counts.submitted} review={counts.review} progress={counts.progress} resolved={counts.resolved}/><div className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2></div></div>{getActivities(authUser).slice(0,4).map((activity) => <div className="activity-item" key={activity.id}><div className="activity-dot"><CheckCircle2 size={14}/></div><div><strong>{activity.message}</strong><p>{dateLabel(activity.createdAt)}</p></div></div>)}</div></div>
          </section>
        </>
      )}

      {(section === 'reports' || section === 'suggestions') && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">{section === 'suggestions' ? 'COMMUNITY IDEAS' : 'INSTITUTION REPORTS'}</div><h1>{section === 'suggestions' ? 'Suggestions' : 'All reports'}</h1><p className="subheading">{section === 'suggestions' ? 'Review and categorize submitted ideas.' : 'Search, inspect and manage campus reports.'}</p></div></div>
          <div className="panel list-panel"><div className="filter-bar"><div className="search-box"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, ID, category or location"/></div><div className="filter-controls"><label><Filter size={15}/><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><label><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{[...new Set(records.map((record) => record.category))].map((category) => <option key={category}>{category}</option>)}</select></label></div></div>
            <ReportTable records={visible} onOpen={setSelected}/>
          </div>
        </section>
      )}

      {section === 'teams' && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">INSTITUTION TEAMS</div><h1>Teams and assignments</h1><p className="subheading">Available departments responsible for campus actions.</p></div></div><div className="settings-grid">{teams.map((team) => <div className="panel setting-card" key={team.id}><div className="setting-icon"><Users size={20}/></div><h3>{team.name}</h3><p>{team.responsibility}</p><span className="setting-status">{team.memberCount} team members</span></div>)}</div></section>
      )}

      {section === 'activity' && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">WORKSPACE HISTORY</div><h1>Activity log</h1><p className="subheading">A record of institutional report actions.</p></div></div><div className="panel activity-panel">{getActivities(authUser).map((activity) => <div className="activity-item" key={activity.id}><div className="activity-dot"><CheckCircle2 size={14}/></div><div><strong>{activity.message}</strong><p>{dateLabel(activity.createdAt)}</p></div></div>)}</div></section>
      )}

      {section === 'settings' && (
        <section className="listing-page"><div className="listing-heading"><div><div className="eyebrow">INSTITUTION CONFIGURATION</div><h1>Institutional settings</h1><p className="subheading">Local demonstration profile for this institution.</p></div></div><div className="settings-grid"><div className="panel setting-card"><div className="setting-icon"><ShieldSettingIcon/></div><h3>Institution profile</h3><p>{user.institutionName}</p><span className="setting-status">{user.institutionId}</span></div><div className="panel setting-card"><div className="setting-icon"><ClipboardList size={20}/></div><h3>Reporting categories</h3><p>Infrastructure, water, cleanliness, safety, facilities, ICT and other campus concerns.</p></div><div className="panel setting-card"><div className="setting-icon"><Users size={20}/></div><h3>Departments</h3><p>Maintenance, Security, ICT Support, Administration and Student Affairs.</p></div></div></section>
      )}

      <ReportDetailsModal record={selected} onClose={() => setSelected(null)}>
        <div className="admin-controls">
          <label className="field-label">Update status<select value={selected?.status ?? 'Submitted'} onChange={(event) => changeStatus(event.target.value as Status)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label className="field-label">Assign to<select value={selected?.assignedTo ?? 'Unassigned'} onChange={(event) => assign(event.target.value)}><option>Unassigned</option>{teams.map((team) => <option key={team.id}>{team.name}</option>)}</select></label>
        </div>
      </ReportDetailsModal>
    </DashboardLayout>
  )
}

function ShieldSettingIcon() {
  return <AlertCircle size={20}/>
}
