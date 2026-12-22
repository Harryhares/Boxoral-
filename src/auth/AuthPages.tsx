import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { institutions } from '../lib/data'
import AuthLayout from './AuthLayout'
import { useAuth } from './AuthContext'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return <span id={id} className="auth-field-error" role="alert"><AlertCircle size={13}/>{message}</span>
}

function AuthStatus({ message, error = false }: { message: string; error?: boolean }) {
  if (!message) return null
  return <div className={`auth-status ${error ? 'auth-status-error' : 'auth-status-success'}`} role={error ? 'alert' : 'status'}>{message}</div>
}

export function LoginPage() {
  const { user, signIn, isLoading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isLoading) return
    const nextErrors: Record<string, string> = {}
    if (!email.trim()) nextErrors.email = 'Email address is required.'
    else if (!emailPattern.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    setStatus('')
    if (Object.keys(nextErrors).length) return

    const result = await signIn(email, password, remember)
    if (!result.success) setStatus(result.error || 'Unable to sign in.')
    else {
      const signedIn = result as typeof result & { role?: string }
      void signedIn
    }
  }

  useEffect(() => {
    if (!user) return
  }, [user])

  return (
    <AuthLayout title="Sign in">
      <div className="auth-form-wrap">
        <div className="auth-heading"><div className="eyebrow">WELCOME BACK</div><h1>Sign in to BOXORAL</h1><p>Use your institutional account to continue.</p></div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="auth-label" htmlFor="login-email">Email address</label>
          <div className={`auth-input-wrap ${errors.email ? 'auth-input-error' : ''}`}>
            <Mail size={17}/>
            <input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@institution.edu" aria-describedby={errors.email ? 'login-email-error' : undefined}/>
          </div>
          <FieldError id="login-email-error" message={errors.email}/>

          <div className="auth-label-row"><label className="auth-label" htmlFor="login-password">Password</label><Link className="auth-link" to="/forgot-password">Forgot password?</Link></div>
          <div className={`auth-input-wrap ${errors.password ? 'auth-input-error' : ''}`}>
            <LockKeyhole size={17}/>
            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" aria-describedby={errors.password ? 'login-password-error' : undefined}/>
            <button type="button" className="auth-password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
          </div>
          <FieldError id="login-password-error" message={errors.password}/>

          <label className="auth-check"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)}/><span>Remember me</span></label>
          <AuthStatus message={status} error/>
          <button className="auth-submit" type="submit" disabled={isLoading}>{isLoading ? <><LoaderCircle className="auth-spinner" size={17}/>Signing in...</> : 'Sign in'}</button>
        </form>
        <p className="auth-switch">New to BOXORAL? <Link to="/signup">Create an account</Link></p>
        <div className="auth-demo-details"><strong>Demo accounts</strong><span>UB admin/reporter and Landmark admin/reporter</span><button type="button" onClick={() => navigate('/login')}>Use the credentials shown in the final delivery</button></div>
      </div>
    </AuthLayout>
  )
}

export function SignupPage() {
  const { user, signUp, isLoading } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [institutionId, setInstitutionId] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isLoading) return
    const nextErrors: Record<string, string> = {}
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required.'
    if (!email.trim()) nextErrors.email = 'Email address is required.'
    else if (!emailPattern.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!institutionId) nextErrors.institution = 'Select your institution.'
    if (!password) nextErrors.password = 'Password is required.'
    else if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      nextErrors.password = 'Use at least 8 characters with upper and lower case letters and a number.'
    }
    if (!confirmPassword) nextErrors.confirmPassword = 'Confirm your password.'
    else if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    if (!terms) nextErrors.terms = 'Accept the terms and privacy policy to continue.'
    setErrors(nextErrors)
    setStatus('')
    if (Object.keys(nextErrors).length) return

    const result = await signUp({ fullName, email, institutionId, password })
    if (!result.success) setStatus(result.error || 'Unable to create your account.')
  }

  return (
    <AuthLayout title="Create account">
      <div className="auth-form-wrap auth-form-wrap-signup">
        <div className="auth-heading"><div className="eyebrow">JOIN YOUR CAMPUS</div><h1>Create an account</h1><p>Register as a Reporter and start contributing.</p></div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="auth-label" htmlFor="signup-name">Full name</label>
          <div className={`auth-input-wrap ${errors.fullName ? 'auth-input-error' : ''}`}><input id="signup-name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name"/></div>
          <FieldError id="signup-name-error" message={errors.fullName}/>

          <label className="auth-label" htmlFor="signup-email">Email address</label>
          <div className={`auth-input-wrap ${errors.email ? 'auth-input-error' : ''}`}><Mail size={17}/><input id="signup-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@institution.edu"/></div>
          <FieldError id="signup-email-error" message={errors.email}/>

          <label className="auth-label" htmlFor="signup-institution">Institution</label>
          <div className={`auth-input-wrap auth-select-wrap ${errors.institution ? 'auth-input-error' : ''}`}><select id="signup-institution" value={institutionId} onChange={(event) => setInstitutionId(event.target.value)}><option value="">Select institution</option>{institutions.map((institution) => <option key={institution.id} value={institution.id}>{institution.name}</option>)}</select></div>
          <FieldError id="signup-institution-error" message={errors.institution}/>

          <div className="auth-password-grid">
            <div><label className="auth-label" htmlFor="signup-password">Password</label><div className={`auth-input-wrap ${errors.password ? 'auth-input-error' : ''}`}><input id="signup-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create password"/></div><FieldError id="signup-password-error" message={errors.password}/></div>
            <div><label className="auth-label" htmlFor="signup-confirm">Confirm password</label><div className={`auth-input-wrap ${errors.confirmPassword ? 'auth-input-error' : ''}`}><input id="signup-confirm" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Repeat password"/></div><FieldError id="signup-confirm-error" message={errors.confirmPassword}/></div>
          </div>
          <button type="button" className="auth-show-password" onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={14}/> : <Eye size={14}/>} {showPassword ? 'Hide passwords' : 'Show passwords'}</button>

          <label className="auth-check auth-terms"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)}/><span>I agree to the Terms of Use and Privacy Policy.</span></label>
          <FieldError id="signup-terms-error" message={errors.terms}/>
          <AuthStatus message={status} error/>
          <button className="auth-submit" type="submit" disabled={isLoading}>{isLoading ? <><LoaderCircle className="auth-spinner" size={17}/>Creating account...</> : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </AuthLayout>
  )
}

export function ForgotPasswordPage() {
  const { user, requestPasswordReset, isLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isLoading) return
    setError('')
    setSuccess('')
    if (!email.trim()) { setError('Email address is required.'); return }
    if (!emailPattern.test(email.trim())) { setError('Enter a valid email address.'); return }
    const result = await requestPasswordReset(email)
    if (!result.success) setError(result.error || 'Unable to request a password reset.')
    else setSuccess('If an account exists for this email, password reset instructions have been sent.')
  }

  return (
    <AuthLayout title="Reset password">
      <div className="auth-form-wrap">
        <Link className="auth-back" to="/login"><ArrowLeft size={15}/>Back to sign in</Link>
        <div className="auth-heading"><div className="eyebrow">ACCOUNT RECOVERY</div><h1>Reset your password</h1><p>Enter your account email and we’ll send recovery instructions.</p></div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="auth-label" htmlFor="reset-email">Email address</label>
          <div className={`auth-input-wrap ${error ? 'auth-input-error' : ''}`}><Mail size={17}/><input id="reset-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@institution.edu"/></div>
          <AuthStatus message={error} error/>
          <AuthStatus message={success}/>
          <button className="auth-submit" type="submit" disabled={isLoading}>{isLoading ? <><LoaderCircle className="auth-spinner" size={17}/>Submitting...</> : 'Send recovery instructions'}</button>
        </form>
      </div>
    </AuthLayout>
  )
}
