import type { AuthResponse, AuthUser, SignUpInput } from './auth.types'
import { institutions } from '../lib/data'

const SESSION_KEY = 'boxoral-auth-session-v1'
const USERS_KEY = 'boxoral-auth-users-v1'
const CREDENTIALS_KEY = 'boxoral-auth-credential-hashes-v1'

// Development-only demo passwords. They are kept in module memory and are never
// written to localStorage. Registered mock passwords are also memory-only.
const DEMO_PASSWORDS: Record<string, string> = {
  'ub.admin@boxoral.demo': 'Admin123!',
  'ub.reporter@boxoral.demo': 'Reporter123!',
  'landmark.admin@boxoral.demo': 'Admin123!',
  'landmark.reporter@boxoral.demo': 'Reporter123!',
}

const mockPasswords = new Map<string, string>(Object.entries(DEMO_PASSWORDS))

async function passwordHash(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function loadCredentialHashes(): Record<string, string> {
  try {
    const saved = localStorage.getItem(CREDENTIALS_KEY)
    return saved ? JSON.parse(saved) as Record<string, string> : {}
  } catch {
    return {}
  }
}

function saveCredentialHash(email: string, hash: string) {
  const hashes = loadCredentialHashes()
  hashes[email] = hash
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(hashes))
}

const demoUsers: AuthUser[] = [
  { id: 'usr-ub-admin', fullName: 'UB Administrator', email: 'ub.admin@boxoral.demo', institutionId: 'ub', institutionName: 'University of Buea', role: 'Administrator' },
  { id: 'usr-ub-reporter', fullName: 'UB Reporter', email: 'ub.reporter@boxoral.demo', institutionId: 'ub', institutionName: 'University of Buea', role: 'Reporter' },
  { id: 'usr-landmark-admin', fullName: 'Landmark Administrator', email: 'landmark.admin@boxoral.demo', institutionId: 'landmark', institutionName: 'Landmark University', role: 'Administrator' },
  { id: 'usr-landmark-reporter', fullName: 'Landmark Reporter', email: 'landmark.reporter@boxoral.demo', institutionId: 'landmark', institutionName: 'Landmark University', role: 'Reporter' },
]

function loadRegisteredUsers(): AuthUser[] {
  try {
    const saved = localStorage.getItem(USERS_KEY)
    return saved ? JSON.parse(saved) as AuthUser[] : []
  } catch {
    return []
  }
}

function saveRegisteredUsers(users: AuthUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function findUser(email: string): AuthUser | undefined {
  const normalized = email.trim().toLowerCase()
  return [...demoUsers, ...loadRegisteredUsers()].find((user) => user.email.toLowerCase() === normalized)
}

export const authService = {
  async signIn(email: string, password: string): Promise<AuthResponse> {
    await new Promise((resolve) => window.setTimeout(resolve, 650))
    const normalized = email.trim().toLowerCase()
    const user = findUser(normalized)
    if (!user) return { success: false, error: 'No account was found for this email address.' }
    const demoPassword = mockPasswords.get(normalized)
    const registeredHash = loadCredentialHashes()[normalized]
    const passwordMatches = demoPassword
      ? demoPassword === password
      : registeredHash === await passwordHash(password)
    if (!passwordMatches) {
      return { success: false, error: 'The email or password you entered is incorrect.' }
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    return { success: true, user }
  },

  async signUp(input: SignUpInput): Promise<AuthResponse> {
    await new Promise((resolve) => window.setTimeout(resolve, 700))
    const email = input.email.trim().toLowerCase()
    if (findUser(email)) return { success: false, error: 'An account already exists for this email address.' }

    const institution = institutions.find((item) => item.id === input.institutionId)
    if (!institution) return { success: false, error: 'Please select a valid institution.' }

    const user: AuthUser = {
      id: `usr-${crypto.randomUUID()}`,
      fullName: input.fullName.trim(),
      email,
      institutionId: institution.id,
      institutionName: institution.name,
      role: 'Reporter',
    }

    const users = loadRegisteredUsers()
    saveRegisteredUsers([...users, user])
    mockPasswords.delete(email)
    saveCredentialHash(email, await passwordHash(input.password))
    localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    return { success: true, user }
  },

  async signOut(): Promise<void> {
    localStorage.removeItem(SESSION_KEY)
  },

  getCurrentUser(): AuthUser | null {
    try {
      const saved = localStorage.getItem(SESSION_KEY)
      return saved ? JSON.parse(saved) as AuthUser : null
    } catch {
      return null
    }
  },

  async requestPasswordReset(email: string): Promise<AuthResponse> {
    await new Promise((resolve) => window.setTimeout(resolve, 650))
    if (!findUser(email.trim().toLowerCase())) {
      return { success: false, error: 'No account was found for this email address.' }
    }
    return { success: true }
  },
}
