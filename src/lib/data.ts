import type { CampusRecord } from './types'

export const institutions = [
  { id: 'ub', name: 'University of Buea', short: 'UB' },
  { id: 'landmark', name: 'Landmark University', short: 'LU' },
]

const seed: CampusRecord[] = [
  { id: 'BX-1048', tenantId: 'ub', type: 'Issue', title: 'Broken water point near the library', category: 'Water & sanitation', location: 'Main Library, ground floor', description: 'The drinking water point has not been working for several days. Students are being redirected to other blocks.', priority: 'High', status: 'In progress', reporter: 'Anonymous student', reporterId: 'usr-ub-reporter', assignedTo: 'Maintenance', createdAt: '2026-12-20T09:20:00.000Z', updatedAt: '2026-12-22T08:30:00.000Z' },
  { id: 'BX-1047', tenantId: 'ub', type: 'Issue', title: 'Streetlight not working', category: 'Safety & security', location: 'Student residence, Block C', description: 'The light along the walkway is not working after sunset.', priority: 'Medium', status: 'Under review', reporter: 'M. T.', reporterId: 'usr-ub-reporter', assignedTo: 'Security', createdAt: '2026-12-19T14:05:00.000Z', updatedAt: '2026-12-21T15:10:00.000Z' },
  { id: 'BX-1046', tenantId: 'ub', type: 'Suggestion', title: 'Add more covered seating areas', category: 'Campus facilities', location: 'Central courtyard', description: 'A few covered seating spaces would make it easier to work outside during rainy weather.', priority: 'Low', status: 'Submitted', reporter: 'UB Reporter', reporterId: 'usr-ub-reporter', assignedTo: 'Unassigned', createdAt: '2026-12-18T11:40:00.000Z', updatedAt: '2026-12-18T11:40:00.000Z' },
  { id: 'BX-1045', tenantId: 'ub', type: 'Issue', title: 'Overflowing waste bins', category: 'Cleanliness', location: 'Faculty of Science entrance', description: 'Waste bins are full and need collection.', priority: 'Medium', status: 'Resolved', reporter: 'J. N.', assignedTo: 'Cleaning team', createdAt: '2026-12-17T08:15:00.000Z' },
  { id: 'BX-1044', tenantId: 'ub', type: 'Issue', title: 'Damaged classroom door handle', category: 'Infrastructure', location: 'Lecture Hall 2', description: 'The door handle is loose and the door does not close properly.', priority: 'Low', status: 'Submitted', reporter: 'Anonymous student', assignedTo: 'Unassigned', createdAt: '2026-12-16T16:30:00.000Z' },
  { id: 'BX-2041', tenantId: 'landmark', type: 'Issue', title: 'Library study room lighting', category: 'Infrastructure', location: 'Library, second floor', description: 'One of the study room lights needs attention.', priority: 'Low', status: 'Submitted', reporter: 'Landmark Reporter', reporterId: 'usr-landmark-reporter', assignedTo: 'ICT Support', createdAt: '2026-12-20T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z' },
]

export function loadRecords(): CampusRecord[] {
  try {
    const saved = localStorage.getItem('boxoral-records-v1')
    if (saved) return JSON.parse(saved) as CampusRecord[]
  } catch { /* use seed data if local storage is unavailable */ }
  return seed
}

export function saveRecords(records: CampusRecord[]) {
  localStorage.setItem('boxoral-records-v1', JSON.stringify(records))
}
