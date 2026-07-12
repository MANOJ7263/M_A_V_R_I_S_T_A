import { Routes, Route } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ScrollToTop } from '@/components/ScrollToTop'
import { buildOrganizationSchema } from '@/lib/schema'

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
import PricingPage from '@/pages/PricingPage'
import BlogPage from '@/pages/BlogPage'
import PrivacyPage from '@/pages/PrivacyPage'
import TermsPage from '@/pages/TermsPage'
import RefundPolicyPage from '@/pages/RefundPolicyPage'
import NotFoundPage from '@/pages/NotFoundPage'

// Organisation JSON-LD injected once at app level
const orgSchema = buildOrganizationSchema()

export default function App() {
  return (
    <>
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
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/certification" element={<CertificationPage />} />
          <Route path="/final-year-projects" element={<FinalYearProjectsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
