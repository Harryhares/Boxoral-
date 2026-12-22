import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { ForgotPasswordPage, LoginPage, SignupPage } from './auth/AuthPages'
import { DashboardRedirect, ProtectedRoute, RoleRoute } from './auth/RouteGuards'
import AdminDashboard from './dashboard/AdminDashboard'
import ReporterDashboard from './dashboard/ReporterDashboard'

function AdminDashboardRoute() {
  const { section = 'overview' } = useParams()
  return <AdminDashboard section={section}/>
}

function ReporterDashboardRoute() {
  const { section = 'overview' } = useParams()
  return <ReporterDashboard section={section}/>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage/>}/>
      <Route path="/signup" element={<SignupPage/>}/>
      <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
      <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect/></ProtectedRoute>}/>
      <Route path="/admin/dashboard" element={<RoleRoute role="Administrator"><AdminDashboardRoute/></RoleRoute>}/>
      <Route path="/admin/dashboard/:section" element={<RoleRoute role="Administrator"><AdminDashboardRoute/></RoleRoute>}/>
      <Route path="/reporter/dashboard" element={<RoleRoute role="Reporter"><ReporterDashboardRoute/></RoleRoute>}/>
      <Route path="/reporter/dashboard/:section" element={<RoleRoute role="Reporter"><ReporterDashboardRoute/></RoleRoute>}/>
      <Route path="*" element={<ProtectedRoute><Navigate to="/dashboard" replace/></ProtectedRoute>}/>
    </Routes>
  )
}
