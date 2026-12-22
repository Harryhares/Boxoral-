import { loadRecords, saveRecords } from '../lib/data'
import type { CampusRecord, Priority, RecordType } from '../lib/types'
import type { AuthUser } from '../auth/auth.types'

export interface Team {
  id: string
  name: string
  responsibility: string
  memberCount: number
}

export interface ActivityRecord {
  id: string
  institutionId: string
  actorId: string
  message: string
  createdAt: string
}

export interface NotificationRecord {
  id: string
  institutionId: string
  reporterId: string
  title: string
  message: string
  createdAt: string
  read: boolean
}

export const teams: Team[] = [
  { id: 'maintenance', name: 'Maintenance', responsibility: 'Buildings, furniture and water systems', memberCount: 8 },
  { id: 'security', name: 'Security', responsibility: 'Campus safety and lighting', memberCount: 12 },
  { id: 'ict', name: 'ICT Support', responsibility: 'Network, internet and digital services', memberCount: 6 },
  { id: 'administration', name: 'Administration', responsibility: 'General institutional coordination', memberCount: 5 },
  { id: 'student-affairs', name: 'Student Affairs', responsibility: 'Student facilities and concerns', memberCount: 7 },
]

const ACTIVITY_KEY = 'boxoral-dashboard-activity-v1'
const NOTIFICATION_KEY = 'boxoral-dashboard-notifications-v1'

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function saveLocal<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

function activitySeed(): ActivityRecord[] {
  return [
    { id: 'act-1', institutionId: 'ub', actorId: 'usr-ub-admin', message: 'Assigned BX-1048 to Maintenance', createdAt: '2026-12-22T08:30:00.000Z' },
    { id: 'act-2', institutionId: 'ub', actorId: 'usr-ub-admin', message: 'Moved BX-1047 to Under review', createdAt: '2026-12-21T15:10:00.000Z' },
  ]
}

function notificationSeed(): NotificationRecord[] {
  return [
    { id: 'not-1', institutionId: 'ub', reporterId: 'usr-ub-reporter', title: 'Report assigned', message: 'BX-1048 was assigned to the Maintenance team.', createdAt: '2026-12-22T08:30:00.000Z', read: false },
    { id: 'not-2', institutionId: 'ub', reporterId: 'usr-ub-reporter', title: 'Status updated', message: 'Your streetlight report is now Under review.', createdAt: '2026-12-21T15:10:00.000Z', read: false },
    { id: 'not-3', institutionId: 'landmark', reporterId: 'usr-landmark-reporter', title: 'Report received', message: 'BX-2041 was received by Landmark University.', createdAt: '2026-12-20T10:00:00.000Z', read: false },
  ]
}

export function getInstitutionRecords(user: AuthUser): CampusRecord[] {
  return loadRecords().filter((record) => record.tenantId === user.institutionId)
}

export function getReporterRecords(user: AuthUser): CampusRecord[] {
  return getInstitutionRecords(user).filter((record) => record.reporterId === user.id)
}

export function submitRecord(user: AuthUser, input: {
  type: RecordType
  title: string
  category: string
  location: string
  description: string
  priority: Priority
  anonymous: boolean
}) {
  const records = loadRecords()
  const record: CampusRecord = {
    id: `BX-${Math.floor(1000 + Math.random() * 8999)}`,
    tenantId: user.institutionId,
    reporterId: user.id,
    type: input.type,
    title: input.title.trim(),
    category: input.category,
    location: input.location.trim(),
    description: input.description.trim(),
    priority: input.priority,
    status: 'Submitted',
    reporter: input.anonymous ? 'Anonymous student' : user.fullName,
    assignedTo: 'Unassigned',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  saveRecords([record, ...records])

  const notifications = loadLocal(NOTIFICATION_KEY, notificationSeed())
  saveLocal(NOTIFICATION_KEY, [{
    id: `not-${Date.now()}`,
    institutionId: user.institutionId,
    reporterId: user.id,
    title: input.type === 'Issue' ? 'Report received' : 'Suggestion received',
    message: `${record.id} was submitted successfully.`,
    createdAt: record.createdAt,
    read: false,
  }, ...notifications])

  return record
}

export function updateRecord(user: AuthUser, id: string, patch: Partial<CampusRecord>) {
  const records = loadRecords()
  const updated = records.map((record) =>
    record.id === id && record.tenantId === user.institutionId
      ? { ...record, ...patch, updatedAt: new Date().toISOString() }
      : record,
  )
  saveRecords(updated)

  const record = updated.find((item) => item.id === id)
  if (record) {
    const activities = loadLocal(ACTIVITY_KEY, activitySeed())
    saveLocal(ACTIVITY_KEY, [{
      id: `act-${Date.now()}`,
      institutionId: user.institutionId,
      actorId: user.id,
      message: patch.status
        ? `Changed ${record.id} status to ${patch.status}`
        : patch.assignedTo
          ? `Assigned ${record.id} to ${patch.assignedTo}`
          : `Updated ${record.id}`,
      createdAt: new Date().toISOString(),
    }, ...activities])
  }
  return record
}

export function getActivities(user: AuthUser): ActivityRecord[] {
  return loadLocal(ACTIVITY_KEY, activitySeed())
    .filter((activity) => activity.institutionId === user.institutionId)
}

export function getNotifications(user: AuthUser): NotificationRecord[] {
  return loadLocal(NOTIFICATION_KEY, notificationSeed())
    .filter((notification) =>
      notification.institutionId === user.institutionId &&
      notification.reporterId === user.id,
    )
}

export function markNotificationRead(id: string) {
  const notifications = loadLocal(NOTIFICATION_KEY, notificationSeed())
  saveLocal(NOTIFICATION_KEY, notifications.map((item) => item.id === id ? { ...item, read: true } : item))
}
