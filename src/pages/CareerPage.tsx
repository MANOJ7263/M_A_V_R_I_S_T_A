import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, GraduationCap, Code2, CheckCircle2, Users } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'

export default function CareerPage() {
  return (
    <>
      <Helmet>
        <title>Careers & Internship Tracks | Mavrista Technologies</title>
        <meta
          name="description"
          content="Launch your engineering career with Mavrista's free 1, 2, and 3-month internships or collaborate as a technical mentor."
        />
      </Helmet>

      <section className="bg-navy-900 text-white pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <Badge variant="new" className="mb-4 bg-teal-900 text-teal-300 border-teal-700">
            Grow With Mavrista
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Careers & Technical Internships</h1>
          <p className="text-slate-300 text-lg leading-relaxed">
            Whether you are an undergraduate student building real-world engineering proof or an experienced developer mentoring cohorts, there is a place for you here.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 dark:bg-navy-950 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2">
                <GraduationCap className="w-6 h-6" />
              </div>
              <CardTitle>Free Student Internships (1–3 Months)</CardTitle>
              <CardDescription>
                Structured weekly engineering tasks across 25+ domains with mentor review and verifiable MSME &amp; DPIIT certificates.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600" /> Zero application fee</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600" /> Full-Stack Java, Python, AI/ML, Web Dev &amp; more</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600" /> 5-day grace period + capstone option on 3-month track</li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/applications/student-internship">
                  <Button size="sm">
                    Apply Now
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button variant="outline" size="sm">Browse 25 Courses</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                <Users className="w-6 h-6" />
              </div>
              <CardTitle>Technical Reviewers &amp; Engineering Associates</CardTitle>
              <CardDescription>
                Work on client web/API deliveries and evaluate weekly student project submissions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-teal-600" /> Full-Stack Java / React / Python practitioners</li>
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-teal-600" /> Flexible remote collaboration</li>
                <li className="flex items-center gap-2"><Code2 className="w-4 h-4 text-teal-600" /> Direct impact on student portfolio quality</li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/applications/experienced-jobs">
                  <Button size="sm">
                    Apply for Roles
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button variant="outline" size="sm">
                    Get in Touch
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  )
}
