import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '@/context/AuthContext'
import { apiRequest } from '@/services/apiClient'
import { 
  CheckCircle, Calendar, Building, GraduationCap, UserCheck, 
  FileText, Mail, ShieldAlert, Award, FileCheck2 
} from 'lucide-react'

interface StudentProfileData {
  mobileNumber: string
  whatsappNumber: string
  gender: string
  dob: string
  city: string
  state: string
  collegeName: string
  university: string
  degree: string
  branchDepartment: string
  expectedGraduationYear: number
  currentYearOfStudy: string
  internshipDomain: string
  internshipDuration: string
  resumePath: string
  applicationStatus?: string
}

export default function ApplyPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<StudentProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiRequest<StudentProfileData>('/profiles/my-profile')
        setProfile(data)
      } catch (err: any) {
        setError(err.message || 'Error fetching profile.')
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchProfile()
    }
  }, [user])

  return (
    <>
      <Helmet>
        <title>Application Dashboard | Mavrista</title>
        <meta
          name="description"
          content="View your active internship application details and tracking status on Mavrista Technologies."
        />
        <link rel="canonical" href="https://www.mavrista.com/apply" />
      </Helmet>

      {/* Page Header */}
      <div className="bg-slate-900 text-white pt-28 pb-14 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-teal-500 to-emerald-600" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-teal-400 text-xs font-semibold mb-2.5 uppercase tracking-widest font-space">
            Student Dashboard
          </p>
          <h1
            className="text-3.5xl sm:text-4.5xl font-bold mb-3 font-space"
          >
            Internship Application Status
          </h1>
          <p className="text-slate-300 text-base max-w-xl">
            Track your submission details and view your active domain enrollment profiles.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen py-10 px-4">
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
              <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-500 text-sm">Retrieving application details...</p>
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-50 text-rose-600 mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">Retrieval Failed</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">{error}</p>
            </div>
          ) : profile ? (
            <div className="space-y-6">
              {/* Status Banner */}
              <div className="bg-teal-50 border border-teal-200/80 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center gap-6">
                <div className="w-14 h-14 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <CheckCircle className="w-7 h-7" />
                </div>
                <div className="text-center md:text-left">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-100 text-teal-800 mb-2">
                    {profile.applicationStatus ? profile.applicationStatus.replace(/_/g, ' ') : 'Application Under Review'}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 font-space">
                    Enrolled in {profile.internshipDomain}
                  </h3>
                  <p className="text-slate-600 text-sm mt-1 leading-relaxed max-w-2xl">
                    Your profile data has been verified. Our academic mentors are preparing your enrollment file. Your official <strong>Offer Letter</strong> will be dispatched to your registered email address within <strong>24 hours</strong>.
                  </p>
                </div>
              </div>

              {/* Grid detail categories */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Internship Parameter */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 font-space border-b border-slate-100 pb-2">
                    Internship Details
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Award className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Domain</span>
                        <span className="text-sm font-semibold text-slate-800">{profile.internshipDomain}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Calendar className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Duration</span>
                        <span className="text-sm font-semibold text-slate-800">{profile.internshipDuration}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personal details */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 md:col-span-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 font-space border-b border-slate-100 pb-2">
                    Personal Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-2.5">
                      <UserCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Full Name</span>
                        <span className="text-sm font-semibold text-slate-800">{user?.firstName} {user?.lastName}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Mail className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Email Address</span>
                        <span className="text-sm font-semibold text-slate-800">{user?.email}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Mobile Number</span>
                        <span className="text-sm font-semibold text-slate-800">{profile.mobileNumber}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <FileCheck2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">City & State</span>
                        <span className="text-sm font-semibold text-slate-800">{profile.city}, {profile.state}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Academic info */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 md:col-span-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 font-space border-b border-slate-100 pb-2">
                    Academic Background
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-start gap-2.5">
                      <Building className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">College / University</span>
                        <span className="text-sm font-semibold text-slate-800">{profile.collegeName}</span>
                        <span className="text-xs text-slate-400 block mt-0.5">{profile.university}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <GraduationCap className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Degree & Department</span>
                        <span className="text-sm font-semibold text-slate-800">{profile.degree}</span>
                        <span className="text-xs text-slate-500 block mt-0.5">{profile.branchDepartment}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Calendar className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold uppercase">Study Status</span>
                        <span className="text-sm font-semibold text-slate-800">Year {profile.currentYearOfStudy}</span>
                        <span className="text-xs text-slate-500 block mt-0.5">Graduating Class of {profile.expectedGraduationYear}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* FAQ box */}
              <div className="text-center p-6 border-t border-slate-200 mt-8 space-y-2">
                <p className="text-sm text-slate-500">
                  Need to modify any information in your application?
                </p>
                <p className="text-xs text-slate-400">
                  Please write directly to our helpdesk at{' '}
                  <a href="mailto:mavristatechnologies@gmail.com" className="text-teal-600 hover:underline font-semibold">
                    mavristatechnologies@gmail.com
                  </a>
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
