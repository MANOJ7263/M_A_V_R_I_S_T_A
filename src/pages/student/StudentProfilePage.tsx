import React, { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Award, CheckCircle2, Download, Save, Upload, User } from 'lucide-react'
import {
  getStudentPictureUrl,
  studentPortalApi,
  type IssuedDocumentItem,
  type StudentInternshipOverview,
  type StudentProfileDetail,
} from '@/services/studentPortalApi'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/FormFields'
import { ErrorState, LoadingState } from '@/components/ui/States'

export default function StudentProfilePage() {
  const { setProfileCompleted } = useAuth()
  const { showToast } = useToast()
  const [profile, setProfile] = useState<StudentProfileDetail | null>(null)
  const [internship, setInternship] = useState<StudentInternshipOverview | null>(null)
  const [docs, setDocs] = useState<IssuedDocumentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [imgKey, setImgKey] = useState(0)

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    whatsappNumber: '',
    gender: 'PREFER_NOT_TO_SAY',
    dob: '',
    city: '',
    state: '',
    collegeName: '',
    university: '',
    degree: '',
    branchDepartment: '',
    expectedGraduationYear: new Date().getFullYear() + 1,
    currentYearOfStudy: 'Final Year',
    areasOfInterest: '',
    languagesKnown: '',
    skillLevel: 'Beginner',
    internshipDomain: '',
    internshipDuration: '1 Month',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    expectations: '',
    preferredCommunication: 'Email',
  })

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [p, intern, dList] = await Promise.all([
        studentPortalApi.getProfile(),
        studentPortalApi.getInternship(),
        studentPortalApi.listDocuments(),
      ])
      setProfile(p)
      setInternship(intern)
      setDocs(dList)
      setForm({
        firstName: p.firstName ?? '',
        lastName: p.lastName ?? '',
        mobileNumber: p.mobileNumber ?? '',
        whatsappNumber: p.whatsappNumber ?? '',
        gender: p.gender ?? 'PREFER_NOT_TO_SAY',
        dob: p.dob ?? '',
        city: p.city ?? '',
        state: p.state ?? '',
        collegeName: p.collegeName ?? '',
        university: p.university ?? '',
        degree: p.degree ?? '',
        branchDepartment: p.branchDepartment ?? '',
        expectedGraduationYear: p.expectedGraduationYear ?? new Date().getFullYear() + 1,
        currentYearOfStudy: p.currentYearOfStudy ?? 'Final Year',
        areasOfInterest: p.areasOfInterest ?? '',
        languagesKnown: p.languagesKnown ?? '',
        skillLevel: p.skillLevel ?? 'Beginner',
        internshipDomain: p.internshipDomain ?? 'Full Stack Java',
        internshipDuration: p.internshipDuration ?? '1 Month',
        githubUrl: p.githubUrl ?? '',
        linkedinUrl: p.linkedinUrl ?? '',
        portfolioUrl: p.portfolioUrl ?? '',
        expectations: p.expectations ?? '',
        preferredCommunication: p.preferredCommunication ?? 'Email',
      })
    } catch (err: any) {
      setError(err.message || 'Unable to load profile.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await studentPortalApi.updateProfile({
        ...form,
        dob: form.dob || null,
      })
      setProfile(updated)
      setProfileCompleted(true)
      showToast('Student profile saved', { variant: 'success' })
    } catch (err: any) {
      showToast('Save failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handlePictureUpload = async (file?: File | null) => {
    if (!file) return
    setSaving(true)
    try {
      const updated = await studentPortalApi.uploadPicture(file)
      setProfile(updated)
      setImgKey((k) => k + 1)
      showToast('Profile picture uploaded', { variant: 'success' })
    } catch (err: any) {
      showToast('Upload failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleResumeUpload = async (file?: File | null) => {
    if (!file) return
    setSaving(true)
    try {
      const updated = await studentPortalApi.uploadResume(file)
      setProfile(updated)
      showToast('Resume uploaded', { variant: 'success' })
    } catch (err: any) {
      showToast('Resume upload failed', { description: err.message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>My Profile | Student Portal | Mavrista</title>
      </Helmet>

      <StudentLayout title="Student Profile Management" subtitle="Personal, academic, technical skills, links, resume & credentials">
        {loading ? (
          <LoadingState label="Loading student profile..." />
        ) : error || !profile ? (
          <ErrorState message={error || 'Profile unavailable'} onRetry={load} />
        ) : (
          <div className="space-y-6 max-w-5xl">
            {/* Header & Profile Completion */}
            <Card>
              <CardContent className="pt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  {profile.hasProfilePicture ? (
                    <img
                      src={`${getStudentPictureUrl()}?v=${imgKey}`}
                      alt="Profile avatar"
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center">
                      <User className="w-7 h-7" />
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {profile.firstName} {profile.lastName}
                      </h2>
                      {profile.studentCode && <Badge variant="info">{profile.studentCode}</Badge>}
                    </div>
                    <p className="text-xs text-slate-500">{profile.email}</p>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 mt-1 cursor-pointer hover:underline">
                      <Upload className="w-3.5 h-3.5" />
                      {profile.hasProfilePicture ? 'Replace profile picture' : 'Upload profile picture (save profile first)'}
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                        className="hidden"
                        disabled={!profile.id || saving}
                        onChange={(e) => handlePictureUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <div className="w-full md:w-72 space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Profile Completion</span>
                    <span className="text-teal-600">{profile.profileCompletionPercent}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-navy-950 overflow-hidden">
                    <div
                      className="h-full bg-teal-600 transition-all"
                      style={{ width: `${profile.profileCompletionPercent}%` }}
                    />
                  </div>
                  {profile.missingFields.length > 0 && (
                    <p className="text-[11px] text-slate-500">
                      Remaining: {profile.missingFields.slice(0, 3).join(', ')}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Editable Profile Form */}
            <form onSubmit={handleSave} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal &amp; Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-3 gap-4">
                  <Input label="First Name *" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} required />
                  <Input label="Last Name *" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} required />
                  <Input label="Mobile Number *" value={form.mobileNumber} onChange={(e) => setForm((f) => ({ ...f, mobileNumber: e.target.value }))} required />
                  <Input label="WhatsApp Number" value={form.whatsappNumber} onChange={(e) => setForm((f) => ({ ...f, whatsappNumber: e.target.value }))} />
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 text-sm"
                    >
                      <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                      <option value="FEMALE">Female</option>
                      <option value="MALE">Male</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <Input label="Date of Birth" type="date" value={form.dob} onChange={(e) => setForm((f) => ({ ...f, dob: e.target.value }))} />
                  <Input label="City *" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} required />
                  <Input label="State *" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} required />
                  <Input label="Preferred Communication" value={form.preferredCommunication} onChange={(e) => setForm((f) => ({ ...f, preferredCommunication: e.target.value }))} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Academic Details</CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-3 gap-4">
                  <Input label="College Name *" value={form.collegeName} onChange={(e) => setForm((f) => ({ ...f, collegeName: e.target.value }))} required />
                  <Input label="University" value={form.university} onChange={(e) => setForm((f) => ({ ...f, university: e.target.value }))} />
                  <Input label="Degree *" value={form.degree} onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))} required />
                  <Input label="Department *" value={form.branchDepartment} onChange={(e) => setForm((f) => ({ ...f, branchDepartment: e.target.value }))} required />
                  <Input label="Graduation Year" type="number" value={form.expectedGraduationYear} onChange={(e) => setForm((f) => ({ ...f, expectedGraduationYear: Number(e.target.value) }))} />
                  <Input label="Year of Study" value={form.currentYearOfStudy} onChange={(e) => setForm((f) => ({ ...f, currentYearOfStudy: e.target.value }))} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Technical Skills, Internship Preferences &amp; Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input label="Internship Domain" value={form.internshipDomain} onChange={(e) => setForm((f) => ({ ...f, internshipDomain: e.target.value }))} />
                    <Input label="Internship Duration" value={form.internshipDuration} onChange={(e) => setForm((f) => ({ ...f, internshipDuration: e.target.value }))} />
                    <Input label="Technical Skills / Areas of Interest" value={form.areasOfInterest} onChange={(e) => setForm((f) => ({ ...f, areasOfInterest: e.target.value }))} />
                    <Input label="Programming Languages Known" value={form.languagesKnown} onChange={(e) => setForm((f) => ({ ...f, languagesKnown: e.target.value }))} />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <Input label="GitHub Profile URL" type="url" value={form.githubUrl} onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/..." />
                    <Input label="LinkedIn Profile URL" type="url" value={form.linkedinUrl} onChange={(e) => setForm((f) => ({ ...f, linkedinUrl: e.target.value }))} placeholder="https://linkedin.com/in/..." />
                    <Input label="Portfolio URL" type="url" value={form.portfolioUrl} onChange={(e) => setForm((f) => ({ ...f, portfolioUrl: e.target.value }))} placeholder="https://..." />
                  </div>
                  <Textarea label="Goals & Expectations" rows={2} value={form.expectations} onChange={(e) => setForm((f) => ({ ...f, expectations: e.target.value }))} />
                  <Button type="submit" size="md" disabled={saving}>
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Profile Changes'}
                  </Button>
                </CardContent>
              </Card>
            </form>

            {/* Resume & Certificates / Applications */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Resume Document</CardTitle>
                  <CardDescription>Upload or replace your latest PDF resume</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3">
                  {profile.hasResume && (
                    <Button size="sm" variant="outline" onClick={() => studentPortalApi.downloadOwnResume()}>
                      <Download className="w-4 h-4" /> Download Current Resume
                    </Button>
                  )}
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4 text-teal-600" />
                    <span>{profile.hasResume ? 'Replace Resume (PDF/DOCX)' : 'Upload Resume (Save profile first)'}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf"
                      className="hidden"
                      disabled={!profile.id || saving}
                      onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                    />
                  </label>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-teal-600" />
                    <CardTitle>Earned Documents &amp; Applications</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <p className="text-slate-500">
                    Central Applications: <strong>{internship?.centralApplications.length ?? 0}</strong> · Program Enrollments:{' '}
                    <strong>{internship?.programApplications.length ?? 0}</strong>
                  </p>
                  {docs.length === 0 ? (
                    <p className="text-slate-500">No certificates or letters issued yet.</p>
                  ) : (
                    docs.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          {doc.title}
                        </span>
                        <span className="font-mono text-teal-600">{doc.verificationCode}</span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </StudentLayout>
    </>
  )
}
