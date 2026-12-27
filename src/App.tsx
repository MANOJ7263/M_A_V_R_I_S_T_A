import { Routes, Route } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ScrollToTop } from '@/components/ScrollToTop'
import { buildOrganizationSchema } from '@/lib/schema'

// Auth Providers
import { AuthProvider } from '@/context/AuthContext'
import { GuestTimerProvider } from '@/context/GuestTimerProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { ErrorMonitorBoundary } from '@/components/ErrorMonitorBoundary'
import { ErickAiGuide } from '@/components/ErickAiGuide'

// Pages
import HomePage from '@/pages/HomePage'
import CoursesPage from '@/pages/CoursesPage'
import CourseDetailPage from '@/pages/CourseDetailPage'
import ApplyPage from '@/pages/ApplyPage'
import HowItWorksPage from '@/pages/HowItWorksPage'
import CertificationPage from '@/pages/CertificationPage'
import FinalYearProjectsPage from '@/pages/FinalYearProjectsPage'
import AboutPage from '@/pages/AboutPage'
import FaqPage from '@/pages/FaqPage'
import PrivacyPage from '@/pages/PrivacyPage'
import TermsPage from '@/pages/TermsPage'
import RefundPolicyPage from '@/pages/RefundPolicyPage'
import NotFoundPage from '@/pages/NotFoundPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/ResetPasswordPage'
import VerifyEmailPage from '@/pages/VerifyEmailPage'
import ProfileCompletionPage from '@/pages/ProfileCompletionPage'
import PortalOverviewPage from '@/pages/PortalOverviewPage'
import AccountPage from '@/pages/portal/AccountPage'
import AdminSecurityPage from '@/pages/portal/AdminSecurityPage'
import ServicesPage from '@/pages/ServicesPage'
import ServiceDetailPage from '@/pages/ServiceDetailPage'
import ProgramsPage from '@/pages/ProgramsPage'
import ProgramDetailPage from '@/pages/ProgramDetailPage'
import InternshipsPage from '@/pages/InternshipsPage'
import ProjectsPage from '@/pages/ProjectsPage'
import ProjectDetailPage from '@/pages/ProjectDetailPage'
import CareerPage from '@/pages/CareerPage'
import ContactPage from '@/pages/ContactPage'
import AdminServicesPage from '@/pages/portal/AdminServicesPage'
import AdminProgramsPage from '@/pages/portal/AdminProgramsPage'
import AdminCmsPage from '@/pages/portal/AdminCmsPage'
import AdminApplicationsPage from '@/pages/portal/AdminApplicationsPage'
import AdminStudentsPage from '@/pages/portal/AdminStudentsPage'
import AdminTasksPage from '@/pages/portal/AdminTasksPage'
import AdminConsolePage from '@/pages/portal/AdminConsolePage'
import TrainerDashboardPage from '@/pages/portal/TrainerDashboardPage'
import PortalNotificationsPage from '@/pages/portal/PortalNotificationsPage'
import PortalAnalyticsPage from '@/pages/portal/PortalAnalyticsPage'
import PortalDocumentsPage from '@/pages/portal/PortalDocumentsPage'
import PortalCollegesPage from '@/pages/portal/PortalCollegesPage'
import PortalPaymentsPage from '@/pages/portal/PortalPaymentsPage'
import ApplicationCenterPage from '@/pages/ApplicationCenterPage'
import PathwayApplicationPage from '@/pages/PathwayApplicationPage'
import ApplicationTrackPage from '@/pages/ApplicationTrackPage'
import StudentDashboardPage from '@/pages/student/StudentDashboardPage'
import StudentProfilePage from '@/pages/student/StudentProfilePage'
import StudentInternshipPage from '@/pages/student/StudentInternshipPage'
import StudentProjectsPage from '@/pages/student/StudentProjectsPage'
import StudentTasksPage from '@/pages/student/StudentTasksPage'
import StudentTaskDetailPage from '@/pages/student/StudentTaskDetailPage'
import StudentSubmissionsPage from '@/pages/student/StudentSubmissionsPage'
import StudentFeedbackPage from '@/pages/student/StudentFeedbackPage'
import StudentDocumentsPage from '@/pages/student/StudentDocumentsPage'
import StudentNotificationsPage from '@/pages/student/StudentNotificationsPage'
import StudentSupportPage from '@/pages/student/StudentSupportPage'

// Organisation JSON-LD injected once at app level
const orgSchema = buildOrganizationSchema()

export default function App() {
  return (
    <ErrorMonitorBoundary>
    <AuthProvider>
      <GuestTimerProvider>
        {/* Organisation JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />

        {/* Scroll to top on every route change */}
        <ScrollToTop />

        <Navbar />
        <main id="main-content" className="flex-1">
          <Routes>
            {/* Single Unified Auth route for Students, Trainers & Admin */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            {/* Public general routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:slug" element={<ServiceDetailPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/programs/:slug" element={<ProgramDetailPage />} />
            <Route path="/internships" element={<InternshipsPage />} />
            <Route path="/applications" element={<ApplicationCenterPage />} />
            <Route
              path="/applications/track"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <ApplicationTrackPage />
                </ProtectedRoute>
              }
            />
            <Route path="/applications/:pathwaySlug" element={<PathwayApplicationPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/career" element={<CareerPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:slug" element={<CourseDetailPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/certification" element={<CertificationPage />} />
            <Route path="/final-year-projects" element={<FinalYearProjectsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />

            {/* Protected routes */}
            <Route
              path="/portal"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <PortalOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/services"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['SERVICE_MANAGE']}>
                  <AdminServicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/internships"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['DOMAIN_MANAGE', 'BATCH_MANAGE']}>
                  <AdminProgramsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/cms"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['SERVICE_MANAGE']}>
                  <AdminCmsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/applications"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['APPLICATION_REVIEW']}>
                  <AdminApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/students"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['APPLICATION_REVIEW', 'USER_MANAGE']}>
                  <AdminStudentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/projects"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['PROJECT_MANAGE', 'TASK_REVIEW']}>
                  <AdminTasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/admin"
              element={
                <ProtectedRoute requireProfileComplete={false} allowedRoles={['ROLE_SUPER_ADMIN']}>
                  <AdminConsolePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/trainer"
              element={
                <ProtectedRoute requireProfileComplete={false} allowedRoles={['ROLE_TRAINER', 'ROLE_SUPER_ADMIN', 'ROLE_ADMIN']}>
                  <TrainerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/notifications"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <PortalNotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/analytics"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['ANALYTICS_VIEW']}>
                  <PortalAnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/documents"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <PortalDocumentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/colleges"
              element={
                <ProtectedRoute requireProfileComplete={false} allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_TRAINER', 'ROLE_ADMIN', 'ROLE_COLLEGE_ADMIN']}>
                  <PortalCollegesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/payments"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <PortalPaymentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/internship"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentInternshipPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/projects"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/tasks"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentTasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/tasks/:taskId"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentTaskDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/submissions"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentSubmissionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/feedback"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentFeedbackPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/documents"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentDocumentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/notifications"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentNotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/support"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <StudentSupportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/account"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <AccountPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/security"
              element={
                <ProtectedRoute requireProfileComplete={false} requiredPermissions={['USER_MANAGE', 'AUDIT_VIEW']}>
                  <AdminSecurityPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/complete-profile"
              element={
                <ProtectedRoute requireProfileComplete={false}>
                  <ProfileCompletionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/apply"
              element={
                <ProtectedRoute requireProfileComplete={true}>
                  <ApplyPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <ErickAiGuide />
      </GuestTimerProvider>
    </AuthProvider>
    </ErrorMonitorBoundary>
  )
}
