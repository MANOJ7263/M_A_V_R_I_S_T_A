import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lock,
  Save,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import {
  applicationCenterApi,
  type ApplicationSubmissionPayload,
  type ApplicationSubmissionResponse,
} from '@/services/applicationCenterApi'
import { programsApi, PROGRAM_CATEGORIES } from '@/services/programsApi'
import type { PathwayInfo } from '@/data/applicationPathways'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'

const STEPS = [
  { id: 1, label: 'Personal Info' },
  { id: 2, label: 'Academic / Background' },
  { id: 3, label: 'Preferences' },
  { id: 4, label: 'Technical Profile' },
  { id: 5, label: 'Documents' },
  { id: 6, label: 'Declaration' },
]

export function MultiStepApplicationForm({ pathway }: { pathway: PathwayInfo }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const location = useLocation()

  const [step, setStep] = useState(1)
  const [domainOptions, setDomainOptions] = useState<string[]>([...PROGRAM_CATEGORIES])
  const [draftId, setDraftId] = useState<string | null>(null)
  const [existingResumeSaved, setExistingResumeSaved] = useState(false)
  const [existingSupportSaved, setExistingSupportSaved] = useState(false)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [supportFile, setSupportFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submittedResult, setSubmittedResult] = useState<ApplicationSubmissionResponse | null>(null)

  const [form, setForm] = useState<ApplicationSubmissionPayload>({
    pathway: pathway.pathwayCode,
    saveAsDraft: false,
    fullName: '',
    email: '',
    mobileNumber: '',
    dob: '',
    gender: '',
    currentLocation: '',
    country: pathway.pathwayCode === 'INTERNATIONAL' ? '' : 'India',
    timezone: pathway.pathwayCode === 'INTERNATIONAL' ? '' : 'Asia/Kolkata (IST)',
    collegeName: '',
    degree: '',
    department: '',
    graduationYear: new Date().getFullYear() + 1,
    academicStatus: 'Pursuing',
    targetRole: '',
    yearsExperience: pathway.pathwayCode === 'EXPERIENCED_JOB' ? 2 : 0,
    currentCompany: '',
    noticePeriod: '',
    workAuthorizationNote: '',
    preferredDomain: PROGRAM_CATEGORIES[0],
    preferredTechnology: '',
    experienceLevel: pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Professional' : 'Beginner',
    internshipDuration: pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Full-Time' : '1 Month',
    availableStartDate: '',
    skills: '',
    programmingLanguages: '',
    githubUrl: '',
    portfolioUrl: '',
    linkedinUrl: '',
    statementOfPurpose: '',
    termsAccepted: false,
    privacyConsent: false,
    accuracyConfirmed: false,
  })

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      pathway: pathway.pathwayCode,
      fullName: prev.fullName || (user ? `${user.firstName} ${user.lastName}`.trim() : ''),
      email: user?.email || prev.email,
      country: pathway.pathwayCode === 'INTERNATIONAL' ? (prev.country === 'India' ? '' : prev.country) : 'India',
      experienceLevel: pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Professional' : 'Beginner',
      internshipDuration: pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Full-Time' : '1 Month',
    }))
  }, [pathway.pathwayCode, user])

  useEffect(() => {
    programsApi
      .listPublicPrograms()
      .then((list) => {
        if (list.length > 0) {
          const titles = Array.from(new Set(list.map((p) => p.title)))
          setDomainOptions(titles)
          setForm((prev) => ({
            ...prev,
            preferredDomain: prev.preferredDomain || titles[0],
          }))
        }
      })
      .catch(() => {
        // Keep static category fallback if offline
      })
  }, [])

  useEffect(() => {
    if (!user) return
    applicationCenterApi
      .listMyApplications()
      .then((apps) => {
        const draft = apps.find((a) => a.pathway === pathway.pathwayCode && a.status === 'DRAFT')
        if (draft) {
          setDraftId(draft.id)
          setExistingResumeSaved(draft.hasResume)
          setExistingSupportSaved(draft.hasSupportingDoc)
          setForm({
            pathway: draft.pathway,
            saveAsDraft: true,
            fullName: draft.fullName,
            email: draft.email,
            mobileNumber: draft.mobileNumber,
            dob: draft.dob ?? '',
            gender: draft.gender ?? '',
            currentLocation: draft.currentLocation,
            country: draft.country ?? '',
            timezone: draft.timezone ?? '',
            collegeName: draft.collegeName ?? '',
            degree: draft.degree ?? '',
            department: draft.department ?? '',
            graduationYear: draft.graduationYear ?? new Date().getFullYear() + 1,
            academicStatus: draft.academicStatus ?? 'Pursuing',
            targetRole: draft.targetRole ?? '',
            yearsExperience: draft.yearsExperience ?? 0,
            currentCompany: draft.currentCompany ?? '',
            noticePeriod: draft.noticePeriod ?? '',
            workAuthorizationNote: draft.workAuthorizationNote ?? '',
            preferredDomain: draft.preferredDomain,
            preferredTechnology: draft.preferredTechnology ?? '',
            experienceLevel: draft.experienceLevel ?? 'Beginner',
            internshipDuration: draft.internshipDuration ?? '1 Month',
            availableStartDate: draft.availableStartDate ?? '',
            skills: draft.skills ?? '',
            programmingLanguages: draft.programmingLanguages ?? '',
            githubUrl: draft.githubUrl ?? '',
            portfolioUrl: draft.portfolioUrl ?? '',
            linkedinUrl: draft.linkedinUrl ?? '',
            statementOfPurpose: draft.statementOfPurpose ?? '',
            termsAccepted: draft.termsAccepted,
            privacyConsent: draft.privacyConsent,
            accuracyConfirmed: draft.accuracyConfirmed,
          })
        }
      })
      .catch(() => {
        // Non-blocking
      })
  }, [user, pathway.pathwayCode])

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (!form.fullName.trim()) return 'Full name is required.'
      if (!form.email.trim()) return 'Email is required.'
      if (!form.mobileNumber.trim()) return 'Mobile number is required.'
      if (!form.currentLocation.trim()) return 'Current location is required.'
      if (pathway.pathwayCode === 'INTERNATIONAL' && !form.country?.trim()) {
        return 'Country is required for international applicants.'
      }
    }
    if (targetStep === 2) {
      if (pathway.pathwayCode === 'STUDENT_INTERNSHIP') {
        if (!form.collegeName?.trim() || !form.degree?.trim() || !form.department?.trim() || !form.graduationYear) {
          return 'Please fill in your college, degree, department, and graduation year.'
        }
      }
      if (pathway.pathwayCode === 'EXPERIENCED_JOB' && !form.targetRole?.trim()) {
        return 'Target role is required for experienced candidates.'
      }
    }
    if (targetStep === 3 && !form.preferredDomain.trim()) {
      return 'Preferred domain is required.'
    }
    if (targetStep === 5 && !resumeFile && !existingResumeSaved) {
      return 'Please upload your Resume (PDF).'
    }
    return null
  }

  const handleNext = () => {
    const err = validateStep(step)
    if (err) {
      showToast('Incomplete step', { description: err, variant: 'warning' })
      return
    }
    setStep((s) => Math.min(6, s + 1))
  }

  const submitForm = async (saveAsDraft: boolean) => {
    if (!user) {
      showToast('Authentication required', {
        description: 'Please sign in first to verify email ownership and track your application.',
        variant: 'warning',
      })
      return
    }

    if (!saveAsDraft) {
      for (const s of [1, 2, 3, 5]) {
        const err = validateStep(s)
        if (err) {
          setStep(s)
          showToast('Incomplete application', { description: err, variant: 'warning' })
          return
        }
      }
      if (!form.termsAccepted || !form.privacyConsent || !form.accuracyConfirmed) {
        showToast('Declaration required', {
          description: 'Please accept all terms, privacy consent, and confirmation checkboxes.',
          variant: 'warning',
        })
        return
      }
    } else {
      const err1 = validateStep(1)
      if (err1) {
        setStep(1)
        showToast('Basic info needed for draft', { description: err1, variant: 'warning' })
        return
      }
    }

    setSubmitting(true)
    try {
      const payload: ApplicationSubmissionPayload = {
        ...form,
        saveAsDraft,
        dob: form.dob || null,
        availableStartDate: form.availableStartDate || null,
      }
      const res = draftId
        ? await applicationCenterApi.updateDraft(draftId, payload, resumeFile, supportFile)
        : await applicationCenterApi.createApplication(payload, resumeFile, supportFile)

      setDraftId(res.id)
      setExistingResumeSaved(res.hasResume)
      setExistingSupportSaved(res.hasSupportingDoc)
      setResumeFile(null)
      setSupportFile(null)

      if (saveAsDraft) {
        showToast(`Draft saved (${res.applicationNumber})`, { variant: 'success' })
      } else {
        setSubmittedResult(res)
        showToast(`Application submitted (${res.applicationNumber})`, { variant: 'success' })
      }
    } catch (err: any) {
      showToast('Submission failed', { description: err.message, variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedResult) {
    return (
      <Card className="border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <CardTitle>Application Submitted Successfully</CardTitle>
              <CardDescription>
                Your application is recorded and queued for review. Keep your Application ID for tracking.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500">Application ID</p>
              <p className="font-mono font-bold text-teal-600 dark:text-teal-400">
                {submittedResult.applicationNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Current Status</p>
              <Badge variant="info">{submittedResult.status}</Badge>
            </div>
            <div>
              <p className="text-xs text-slate-500">Preferred Track</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {submittedResult.preferredDomain}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/applications/track">
              <Button size="sm">
                Track My Application <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/applications">
              <Button variant="outline" size="sm">
                Back to Application Center
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>{pathway.title} — Application Form</CardTitle>
            <CardDescription>
              {draftId
                ? 'Resuming your saved draft. Complete all steps and submit when ready.'
                : 'Complete the 6 steps below. You can save a draft or submit immediately.'}
            </CardDescription>
          </div>
          {user ? (
            <Badge variant="available">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 inline" />
              Email Verified: {user.email}
            </Badge>
          ) : (
            <Badge variant="warning">
              <Lock className="w-3.5 h-3.5 mr-1 inline" />
              Sign In Required to Submit
            </Badge>
          )}
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-4">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold text-left border transition-colors cursor-pointer ${
                step === s.id
                  ? 'bg-teal-600 text-white border-teal-600'
                  : step > s.id
                    ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                    : 'bg-slate-50 dark:bg-navy-950 text-slate-500 border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="block text-[10px] opacity-80">Step {s.id}</span>
              <span className="truncate block">{s.label}</span>
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {!user && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-amber-900 dark:text-amber-200">
              <p className="font-semibold">Verify email ownership before submitting</p>
              <p className="text-xs opacity-90">
                Sign in or register an account so your email is verified and your application ID stays linked privately to your dashboard.
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link to={`/login?redirect=${encodeURIComponent(location.pathname)}`}>
                <Button size="sm">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button size="sm" variant="outline">Register</Button>
              </Link>
            </div>
          </div>
        )}

        {/* STEP 1 – Personal Information */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">STEP 1 – Personal Information</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
              <Input
                label="Verified Email *"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                readOnly={Boolean(user)}
                required
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Mobile Number *"
                value={form.mobileNumber}
                onChange={(e) => setForm((p) => ({ ...p, mobileNumber: e.target.value }))}
                placeholder="+91 9876543210"
                required
              />
              <Input
                label="Date of Birth (Optional)"
                type="date"
                value={form.dob ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
              />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Gender (Optional)
                </label>
                <select
                  value={form.gender ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Current Location (City / State) *"
                value={form.currentLocation}
                onChange={(e) => setForm((p) => ({ ...p, currentLocation: e.target.value }))}
                placeholder="e.g. Chennai, Tamil Nadu"
                required
              />
              <Input
                label={pathway.pathwayCode === 'INTERNATIONAL' ? 'Country *' : 'Country'}
                value={form.country ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                required={pathway.pathwayCode === 'INTERNATIONAL'}
              />
              <Input
                label="Timezone"
                value={form.timezone ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
                placeholder="e.g. UTC+05:30 / EST"
              />
            </div>
          </div>
        )}

        {/* STEP 2 – Academic / Background Information */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {pathway.pathwayCode === 'STUDENT_INTERNSHIP'
                ? 'STEP 2 – Academic Information'
                : 'STEP 2 – Professional & Academic Background'}
            </h3>

            {pathway.pathwayCode !== 'STUDENT_INTERNSHIP' && (
              <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <Input
                  label={pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Target Role *' : 'Target Role / Fellowship'}
                  value={form.targetRole ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, targetRole: e.target.value }))}
                  placeholder="e.g. Full Stack Engineer / Technical Reviewer"
                />
                <Input
                  label="Years of Experience"
                  type="number"
                  min={0}
                  max={45}
                  value={form.yearsExperience ?? 0}
                  onChange={(e) => setForm((p) => ({ ...p, yearsExperience: Number(e.target.value) }))}
                />
                <Input
                  label="Current Organization / University"
                  value={form.currentCompany ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, currentCompany: e.target.value }))}
                />
                <Input
                  label="Notice Period / Availability"
                  value={form.noticePeriod ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, noticePeriod: e.target.value }))}
                  placeholder="e.g. Immediate / 30 Days"
                />
                {pathway.pathwayCode === 'INTERNATIONAL' && (
                  <div className="sm:col-span-2">
                    <Input
                      label="Remote Work Authorization / Timezone Overlap Note"
                      value={form.workAuthorizationNote ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, workAuthorizationNote: e.target.value }))}
                      placeholder="Confirm asynchronous availability or overlap hours"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label={pathway.pathwayCode === 'STUDENT_INTERNSHIP' ? 'College / University *' : 'College / University'}
                value={form.collegeName ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, collegeName: e.target.value }))}
              />
              <Input
                label={pathway.pathwayCode === 'STUDENT_INTERNSHIP' ? 'Degree *' : 'Highest Degree'}
                value={form.degree ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                placeholder="e.g. B.Tech / B.E / BCA / MCA"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label={pathway.pathwayCode === 'STUDENT_INTERNSHIP' ? 'Department *' : 'Department / Specialization'}
                value={form.department ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                placeholder="e.g. Computer Science"
              />
              <Input
                label={pathway.pathwayCode === 'STUDENT_INTERNSHIP' ? 'Graduation Year *' : 'Graduation Year'}
                type="number"
                min={1990}
                max={2035}
                value={form.graduationYear ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, graduationYear: Number(e.target.value) }))}
              />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Current Academic Status
                </label>
                <select
                  value={form.academicStatus ?? 'Pursuing'}
                  onChange={(e) => setForm((p) => ({ ...p, academicStatus: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  <option value="Pursuing">Currently Pursuing</option>
                  <option value="Final Year">Final Year Student</option>
                  <option value="Graduated">Graduated / Fresher</option>
                  <option value="Working Professional">Working Professional</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 – Internship / Track Preferences */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              STEP 3 – {pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Role Preferences' : 'Internship Preferences'}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Preferred Domain *
                </label>
                <select
                  value={form.preferredDomain}
                  onChange={(e) => setForm((p) => ({ ...p, preferredDomain: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  {domainOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Preferred Technology"
                value={form.preferredTechnology ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, preferredTechnology: e.target.value }))}
                placeholder="e.g. Spring Boot, React, Python, TensorFlow"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  Experience Level
                </label>
                <select
                  value={form.experienceLevel ?? 'Beginner'}
                  onChange={(e) => setForm((p) => ({ ...p, experienceLevel: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {pathway.pathwayCode === 'EXPERIENCED_JOB' ? 'Engagement Type' : 'Internship Duration'}
                </label>
                <select
                  value={form.internshipDuration ?? '1 Month'}
                  onChange={(e) => setForm((p) => ({ ...p, internshipDuration: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                >
                  <option value="1 Month">1 Month</option>
                  <option value="2 Months">2 Months</option>
                  <option value="3 Months">3 Months</option>
                  <option value="Full-Time">Full-Time Role</option>
                  <option value="Contract / Reviewer">Contract / Reviewer</option>
                </select>
              </div>
              <Input
                label="Available Start Date"
                type="date"
                value={form.availableStartDate ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, availableStartDate: e.target.value }))}
              />
            </div>
          </div>
        )}

        {/* STEP 4 – Technical Information */}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">STEP 4 – Technical Information</h3>
            <Textarea
              label="Skills (comma-separated)"
              rows={2}
              value={form.skills ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
              placeholder="REST APIs, Spring Security, Tailwind CSS, SQL"
            />
            <Input
              label="Programming Languages"
              value={form.programmingLanguages ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, programmingLanguages: e.target.value }))}
              placeholder="Java, TypeScript, Python, C++"
            />
            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="GitHub URL"
                type="url"
                value={form.githubUrl ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="https://github.com/username"
              />
              <Input
                label="Portfolio URL"
                type="url"
                value={form.portfolioUrl ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, portfolioUrl: e.target.value }))}
                placeholder="https://portfolio.example.com"
              />
              <Input
                label="LinkedIn URL"
                type="url"
                value={form.linkedinUrl ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
                placeholder="https://linkedin.com/in/username"
              />
            </div>
            <Textarea
              label="Statement of Purpose / Summary (Optional)"
              rows={3}
              value={form.statementOfPurpose ?? ''}
              onChange={(e) => setForm((p) => ({ ...p, statementOfPurpose: e.target.value }))}
              placeholder="Briefly describe what you hope to build or contribute."
            />
          </div>
        )}

        {/* STEP 5 – Documents */}
        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">STEP 5 – Documents</h3>
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Resume PDF * (Max 10MB)
              </label>
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 cursor-pointer hover:border-teal-500">
                <Upload className="w-5 h-5 text-teal-600" />
                <div className="text-sm">
                  <p className="font-medium text-slate-800 dark:text-slate-100">
                    {resumeFile
                      ? resumeFile.name
                      : existingResumeSaved
                        ? 'Resume already uploaded (choose file to replace)'
                        : 'Select Resume PDF (.pdf, .doc, .docx)'}
                  </p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf"
                  className="hidden"
                  onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Additional Supporting Document (Optional — Transcript, Cover Letter, Certificate, or Image)
              </label>
              <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 cursor-pointer hover:border-teal-500">
                <FileText className="w-5 h-5 text-slate-500" />
                <div className="text-sm">
                  <p className="font-medium text-slate-800 dark:text-slate-100">
                    {supportFile
                      ? supportFile.name
                      : existingSupportSaved
                        ? 'Supporting document saved (choose file to replace)'
                        : 'Select optional supporting document'}
                  </p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => setSupportFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>
        )}

        {/* STEP 6 – Declaration */}
        {step === 6 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">STEP 6 – Declaration</h3>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-3 text-sm">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.termsAccepted}
                  onChange={(e) => setForm((p) => ({ ...p, termsAccepted: e.target.checked }))}
                  className="mt-1"
                />
                <span>
                  I accept the Mavrista{' '}
                  <Link to="/terms" className="text-teal-600 underline" target="_blank">
                    Terms &amp; Conditions
                  </Link>{' '}
                  governing program participation and code integrity.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.privacyConsent}
                  onChange={(e) => setForm((p) => ({ ...p, privacyConsent: e.target.checked }))}
                  className="mt-1"
                />
                <span>
                  I consent to the{' '}
                  <Link to="/privacy" className="text-teal-600 underline" target="_blank">
                    Privacy Policy
                  </Link>{' '}
                  for processing my application documents and communication updates.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.accuracyConfirmed}
                  onChange={(e) => setForm((p) => ({ ...p, accuracyConfirmed: e.target.checked }))}
                  className="mt-1"
                />
                <span>
                  I confirm that all personal, academic, technical details, and uploaded documents are accurate and authentic.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Navigation & Submit Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-2">
            {step > 1 && (
              <Button type="button" variant="outline" size="sm" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="w-4 h-4" /> Previous
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={submitting || !user}
              onClick={() => submitForm(true)}
            >
              <Save className="w-4 h-4" /> Save Draft
            </Button>
          </div>

          {step < 6 ? (
            <Button type="button" size="sm" onClick={handleNext}>
              Next Step <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              type="button"
              size="md"
              disabled={submitting || !user}
              onClick={() => submitForm(false)}
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit Application'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
