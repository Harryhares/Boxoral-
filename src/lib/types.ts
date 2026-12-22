export type Status = 'Submitted' | 'Under review' | 'In progress' | 'Resolved'
export type Priority = 'Low' | 'Medium' | 'High'
export type RecordType = 'Issue' | 'Suggestion'

export interface CampusRecord {
  id: string
  tenantId: string
  type: RecordType
  title: string
  category: string
  location: string
  description: string
  priority: Priority
  status: Status
  reporter: string
  assignedTo: string
  createdAt: string
  reporterId?: string
  updatedAt?: string
}
