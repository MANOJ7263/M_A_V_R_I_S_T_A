import { Helmet } from 'react-helmet-async'
import { CoursesClient } from '@/components/courses/CoursesClient'
import { COURSES, FILTER_TABS } from '@/data/courses'

export default function CoursesPage() {
  return (
    <>
      <Helmet>
        <title>Internship Courses — 25 Tracks Across 6 Domains | Mavrista</title>
        <meta
          name="description"
          content="Browse all 25 Mavrista internship courses across Programming, AI, Development, Visualization, Security, and Testing. Free programs with verifiable certificates. MSME Registered & Startup India Recognized."
        />
        <link rel="canonical" href="https://www.mavrista.com/courses" />
      </Helmet>
      <CoursesClient courses={COURSES} filterTabs={FILTER_TABS} />
    </>
  )
}
