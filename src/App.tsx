import { useEffect, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { AdminLayout } from './components/layout/AdminLayout'
import { Button, Card, ToastProvider } from './components/ui'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { FlowsProvider } from './context/FlowsContext'
import { AddMemberPage } from './pages/AddMemberPage'
import { AddStaffPage } from './pages/AddStaffPage'
import { LoginPage } from './pages/LoginPage'
import { MemberDetailPage } from './pages/MemberDetailPage'
import { MembersPage } from './pages/MembersPage'
import { PaymentsPage } from './pages/PaymentsPage'
import { PlansPage } from './pages/PlansPage'
import { SettingsPage } from './pages/SettingsPage'
import { StaffPage } from './pages/StaffPage'
import { TodayPage } from './pages/TodayPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <div className="border-2 border-ink bg-white px-6 py-4 shadow-card text-center">
        <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
          Diamond Pro Gym
        </p>
        <p className="mt-1 text-base text-muted">Checking sign in...</p>
      </div>
    </div>
  )
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return <>{children}</>
}

function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="max-w-lg mx-auto py-12">
      <Card padding="lg">
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-base text-muted">
          That page does not exist. Let&apos;s take you back to Today.
        </p>
        <div className="mt-5">
          <Button variant="primary" onClick={() => navigate('/')}>
            Go to Today
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route
                  element={
                    <RequireAuth>
                      <FlowsProvider>
                        <AdminLayout />
                      </FlowsProvider>
                    </RequireAuth>
                  }
                >
                  <Route path="/" element={<TodayPage />} />
                  <Route path="/members" element={<MembersPage />} />
                  <Route path="/members/new" element={<AddMemberPage />} />
                  <Route path="/add-member" element={<AddMemberPage />} />
                  <Route path="/members/:id" element={<MemberDetailPage />} />
                  <Route path="/payments" element={<PaymentsPage />} />
                  <Route path="/plans" element={<PlansPage />} />
                  <Route path="/staff" element={<StaffPage />} />
                  <Route path="/staff/new" element={<AddStaffPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </MotionConfig>
  )
}
