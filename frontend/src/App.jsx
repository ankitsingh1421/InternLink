import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

// Auth pages
import LoginPage      from './pages/auth/LoginPage'
import RegisterPage   from './pages/auth/RegisterPage'

// Public
import LandingPage    from './pages/LandingPage'
import InternshipsPage from './pages/InternshipsPage'
import InternshipDetailPage from './pages/InternshipDetailPage'

// Student
import StudentLayout        from './components/layout/StudentLayout'
import StudentDashboard     from './pages/student/StudentDashboard'
import StudentApplications  from './pages/student/StudentApplications'
import StudentProfile       from './pages/student/StudentProfile'

// Company
import CompanyLayout       from './components/layout/CompanyLayout'
import CompanyDashboard    from './pages/company/CompanyDashboard'
import CompanyInternships  from './pages/company/CompanyInternships'
import CompanyApplications from './pages/company/CompanyApplications'
import CompanyProfile      from './pages/company/CompanyProfile'
import PostInternship      from './pages/company/PostInternship'

// Admin
import AdminLayout     from './components/layout/AdminLayout'
import AdminDashboard  from './pages/admin/AdminDashboard'
import AdminUsers      from './pages/admin/AdminUsers'
import AdminInternships from './pages/admin/AdminInternships'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="h-screen flex items-center justify-center"><Spinner /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function Spinner() {
  return (
    <div className="w-8 h-8 rounded-full border-2 border-brand-200 border-t-brand-500 animate-spin" />
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              className: 'font-sans text-sm',
              style: { borderRadius: '12px', padding: '12px 16px' },
              duration: 3500,
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/"              element={<LandingPage />} />
            <Route path="/internships"   element={<InternshipsPage />} />
            <Route path="/internships/:id" element={<InternshipDetailPage />} />
            <Route path="/login"         element={<LoginPage />} />
            <Route path="/register"      element={<RegisterPage />} />

            {/* Student */}
            <Route path="/student" element={
              <ProtectedRoute roles={['STUDENT']}>
                <StudentLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard"    element={<StudentDashboard />} />
              <Route path="internships"  element={<InternshipsPage embedded />} />
              <Route path="applications" element={<StudentApplications />} />
              <Route path="profile"      element={<StudentProfile />} />
            </Route>

            {/* Company */}
            <Route path="/company" element={
              <ProtectedRoute roles={['COMPANY']}>
                <CompanyLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard"    element={<CompanyDashboard />} />
              <Route path="internships"  element={<CompanyInternships />} />
              <Route path="internships/new" element={<PostInternship />} />
              <Route path="internships/:id/edit" element={<PostInternship />} />
              <Route path="applications" element={<CompanyApplications />} />
              <Route path="profile"      element={<CompanyProfile />} />
            </Route>

            {/* Admin */}
            <Route path="/admin" element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard"   element={<AdminDashboard />} />
              <Route path="users"       element={<AdminUsers />} />
              <Route path="internships" element={<AdminInternships />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
