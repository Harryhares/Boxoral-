import { AlertCircle, ChevronRight, Lightbulb, MapPin, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CampusRecord, Priority, Status } from '../lib/types'

export function dateLabel(date: string) {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date))
}

export function StatusBadge({ status }: { status: Status }) {
  const cls = status === 'Resolved' ? 'resolved' : status === 'In progress' ? 'progress' : status === 'Under review' ? 'review' : 'submitted'
  return <span className={`status-badge ${cls}`}><i/>{status}</span>
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`priority-badge ${priority.toLowerCase()}`}>{priority} priority</span>
}

export function StatCard({ label, value, note, icon, tone }: { label: string; value: number; note: string; icon: ReactNode; tone: 'navy' | 'red' | 'blue' | 'green' }) {
  return <div className="panel stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><div className="stat-value">{value.toString().padStart(2, '0')}</div><div className="stat-bottom"><span>{note}</span></div></div>
}

export function ReportProgressChart({ submitted, review, progress, resolved, title = 'Report progress' }: {
  submitted: number
  review: number
  progress: number
  resolved: number
  title?: string
}) {
  const total = submitted + review + progress + resolved
  const resolvedPercent = total ? Math.round((resolved / total) * 100) : 0
  const radius = 48
  const circumference = 2 * Math.PI * radius

  const segments = [
    { value: submitted, color: '#B7C0CC', label: 'Submitted' },
    { value: review, color: '#A97935', label: 'Under review' },
    { value: progress, color: '#7798BB', label: 'In progress' },
    { value: resolved, color: '#5C9B7E', label: 'Resolved' },
  ]

  let offset = 0

  return (
    <div className="panel status-panel progress-chart-card" aria-label={title}>
      <div className="panel-heading"><div><h2>{title}</h2><p>Current report distribution</p></div></div>
      <div className="progress-chart-body">
        <div className="progress-donut">
          <svg viewBox="0 0 120 120" role="img" aria-label={`${resolvedPercent}% resolved`}>
            <circle cx="60" cy="60" r={radius} fill="none" stroke="#EDF1F4" strokeWidth="12"/>
            {total > 0 && segments.map((segment) => {
              const length = (segment.value / total) * circumference
              const dashOffset = -offset
              offset += length
              return <circle
                key={segment.label}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="12"
                strokeLinecap="butt"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 60 60)"
              />
            })}
          </svg>
          <div className="progress-donut-center"><strong>{resolvedPercent}%</strong><span>resolved</span></div>
        </div>
        <div className="progress-chart-legend">
          {segments.map((segment) => (
            <div className="progress-chart-row" key={segment.label}>
              <span><i style={{ background: segment.color }}/>{segment.label}</span>
              <strong>{segment.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ReportTable({ records, onOpen, extended = true }: { records: CampusRecord[]; onOpen: (record: CampusRecord) => void; extended?: boolean }) {
  return (
    <div className="table-wrap">
      <table><thead><tr><th>REFERENCE / TITLE</th>{extended && <th>TYPE</th>}<th>CATEGORY</th><th>LOCATION</th><th>STATUS</th>{extended && <th>PRIORITY</th>}<th>DATE</th></tr></thead>
      <tbody>
        {records.map((record) => (
          <tr className="report-row" key={record.id} onClick={() => onOpen(record)} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter') onOpen(record) }}>
            <td><div className="report-title-cell"><span className={`record-icon ${record.type === 'Suggestion' ? 'idea' : ''}`}>{record.type === 'Suggestion' ? <Lightbulb size={16}/> : <AlertCircle size={16}/>}</span><div><strong>{record.title}</strong><small>{record.id}</small></div></div></td>
            {extended && <td><span className="type-label">{record.type}</span></td>}
            <td>{record.category}</td><td>{record.location}</td><td><StatusBadge status={record.status}/></td>{extended && <td><PriorityBadge priority={record.priority}/></td>}<td className="date-cell">{dateLabel(record.createdAt)}</td>
          </tr>
        ))}
        {records.length === 0 && <tr><td colSpan={extended ? 7 : 6}><div className="empty-state"><AlertCircle size={22}/><strong>No records found</strong><span>Try changing the search or filters.</span></div></td></tr>}
      </tbody></table>
    </div>
  )
}

export function ReportDetailsModal({ record, onClose, children }: { record: CampusRecord | null; onClose: () => void; children?: ReactNode }) {
  if (!record) return null
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="modal-card detail-modal">
        <div className="modal-header"><div><div className="eyebrow">{record.id} · {record.type.toUpperCase()}</div><h2>{record.title}</h2><p>Submitted {dateLabel(record.createdAt)}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
        <div className="detail-badges"><StatusBadge status={record.status}/><PriorityBadge priority={record.priority}/></div>
        <p className="detail-description">{record.description}</p>
        <div className="detail-meta"><div><span>Category</span><strong>{record.category}</strong></div><div><span>Location</span><strong><MapPin size={14}/>{record.location}</strong></div><div><span>Submitted by</span><strong>{record.reporter}</strong></div><div><span>Assigned to</span><strong>{record.assignedTo}</strong></div></div>
        {children}
        <div className="form-actions"><button className="button button-secondary" onClick={onClose}>Close <ChevronRight size={15}/></button></div>
      </div>
    </div>
  )
}
