import { Helmet } from 'react-helmet-async'
import { FinalYearProjectsClient } from '@/components/final-year-projects/FinalYearProjectsClient'

export default function FinalYearProjectsPage() {
  return (
    <>
      <Helmet>
        <title>Major & Minor Projects — Mavrrix Technologies</title>
        <meta
          name="description"
          content="Struggling with your major or minor project? Mavrrix Technologies provides mentor-led software project development support for undergraduate students across AI/ML, Web Development, App Development, Data Science, and Cybersecurity. Submit your requirements and get a free consultation call."
        />
        <link rel="canonical" href="https://www.mavrrix.com/final-year-projects" />
      </Helmet>
      <FinalYearProjectsClient />
    </>
  )
}
