import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { ScrollToTop } from './components/ScrollToTop'
import HomePage from './pages/HomePage'
import FatLossPage from './pages/FatLossPage'
import MuscleGainPage from './pages/MuscleGainPage'
import YogaMobilityPage from './pages/YogaMobilityPage'
import NutritionPlansPage from './pages/NutritionPlansPage'

import SarahJenkinsPage from './pages/SarahJenkinsPage'
import MarcusThornePage from './pages/MarcusThornePage'
import ElenaRodriguezPage from './pages/ElenaRodriguezPage'
import DavidChenPage from './pages/DavidChenPage'

import AboutPage from './pages/AboutPage'
import CareersPage from './pages/CareersPage'
import BlogPage from './pages/BlogPage'
import NutritionGuidesPage from './pages/NutritionGuidesPage'
import HelpCenterPage from './pages/HelpCenterPage'

import PlanDetailsPage from './pages/PlanDetailsPage'
import MemberPage from './pages/MemberPage'
import LoginPage from './pages/LoginPage'
import ActivateAccountPage from './pages/ActivateAccountPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import { AuthProvider } from './context/AuthContext'
import { ProtectedMemberRoute } from './components/auth/ProtectedMemberRoute'

function AppShell() {
  const { pathname } = useLocation()
  const isMemberRoute = pathname.startsWith('/member')

  return (
    <div id="top" className="min-h-screen bg-cream text-ink selection:bg-teal/30">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* Background noise texture applied globally */}
      <div className="pointer-events-none fixed inset-0 z-50 noise opacity-20" />

      {!isMemberRoute && <Navbar />}

      <main id="main" className={isMemberRoute ? undefined : 'pt-20'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/nutrition-guides" element={<NutritionGuidesPage />} />
          <Route path="/help-center" element={<HelpCenterPage />} />

          <Route path="/programs/fat-loss" element={<FatLossPage />} />
          <Route path="/programs/muscle-gain" element={<MuscleGainPage />} />
          <Route path="/programs/yoga-mobility" element={<YogaMobilityPage />} />
          <Route path="/programs/nutrition-plans" element={<NutritionPlansPage />} />
          <Route path="/coaches/sarah-jenkins" element={<SarahJenkinsPage />} />
          <Route path="/coaches/marcus-thorne" element={<MarcusThornePage />} />
          <Route path="/coaches/elena-rodriguez" element={<ElenaRodriguezPage />} />
          <Route path="/coaches/david-chen" element={<DavidChenPage />} />

          <Route path="/plans/:planId" element={<PlanDetailsPage />} />
          <Route path="/plans/:planId/:billing" element={<PlanDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/activate-account" element={<ActivateAccountPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/member"
            element={
              <ProtectedMemberRoute>
                <MemberPage />
              </ProtectedMemberRoute>
            }
          />
        </Routes>
      </main>

      {!isMemberRoute && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <AppShell />
      </Router>
    </AuthProvider>
  )
}
