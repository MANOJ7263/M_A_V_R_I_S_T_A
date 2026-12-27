import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { apiRequest } from '@/services/apiClient'
import { 
  User, BookOpen, Layers, Link as LinkIcon, FileText, CheckCircle2, 
  ArrowLeft, ArrowRight, AlertCircle, Upload 
} from 'lucide-react'

const DOMAINS = [
  'Python Development', 'Java Development', 'SQL', 'C Programming', 'C++ Programming',
  'Prompt Engineering', 'Generative AI', 'Machine Learning', 'Deep Learning', 'Agentic AI',
  'Vibe Coding', 'Data Science', 'Data Analytics', 'Full Stack (Python)', 'Full Stack (Java)',
  'Backend Development (Python)', 'Backend Development (Java)', 'Frontend Development',
  'Web Development', 'UI/UX (Figma)', 'Computer Vision', 'Power BI', 'Cloud Computing',
  'Software Testing'
]

export default function ProfileCompletionPage() {
  const { setProfileCompleted } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form Fields
  const [formData, setFormData] = useState({
    mobileNumber: '',
    whatsappNumber: '',
    gender: 'Male',
    dob: '',
    city: '',
    state: '',
    
    // Academic Details
    collegeName: '',
    university: '',
    degree: '',
    branchDepartment: '',
    expectedGraduationYear: '',
    currentYearOfStudy: '1st',

    // Internship Details
    areasOfInterest: '',
    languagesKnown: '',
    skillLevel: 'Beginner',
    hadPastInternship: false,
    pastInternshipDetails: 'NA',
    internshipDomain: 'Python Development',
    internshipDuration: '1 Month Internship',
    hasDomainProjects: false,
    projectDetails: 'NA',

    // Social Links
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    expectations: '',
    preferredCommunication: 'Email',
    referralSource: 'LinkedIn'
  })

  // Declarations
  const [declarations, setDeclarations] = useState({
    accurateInfo: false,
    isOnline: false,
    completeTasks: false,
    followGuidelines: false
  })

  // Files
  const [resume, setResume] = useState<File | null>(null)
  const [linkedinScreenshot, setLinkedinScreenshot] = useState<File | null>(null)
  const [instagramScreenshot, setInstagramScreenshot] = useState<File | null>(null)
  const [whatsappScreenshot, setWhatsappScreenshot] = useState<File | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, checked } = e.target
    if (id in declarations) {
      setDeclarations(prev => ({ ...prev, [id]: checked }))
    } else {
      setFormData(prev => ({ ...prev, [id]: checked }))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<File | null>>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds the 10 MB limit.')
        return
      }
      setter(file)
    }
  }

  const validateStep = () => {
    setError(null)
    if (step === 1) {
      const { mobileNumber, whatsappNumber, dob, city, state } = formData
      if (!mobileNumber || !whatsappNumber || !dob || !city || !state) {
        setError('Please fill in all mandatory fields.')
        return false
      }
    } else if (step === 2) {
      const { collegeName, university, degree, branchDepartment, expectedGraduationYear } = formData
      if (!collegeName || !university || !degree || !branchDepartment || !expectedGraduationYear) {
        setError('Please fill in all mandatory academic fields.')
        return false
      }
    } else if (step === 3) {
      const { areasOfInterest, languagesKnown } = formData
      if (!areasOfInterest || !languagesKnown) {
        setError('Please specify your areas of interest and programming languages.')
        return false
      }
    } else if (step === 4) {
      const { linkedinUrl, expectations } = formData
      if (!linkedinUrl || !expectations) {
        setError('LinkedIn URL and internship expectations are required.')
        return false
      }
      if (!resume) {
        setError('Please upload your Resume.')
        return false
      }
      if (!linkedinScreenshot || !instagramScreenshot || !whatsappScreenshot) {
        setError('Please upload screenshots confirming you followed our channels.')
        return false
      }
    }
    return true
  }

  const nextStep = () => {
    if (validateStep()) {
      setStep(prev => prev + 1)
      window.scrollTo(0, 0)
    }
  }

  const prevStep = () => {
    setStep(prev => prev - 1)
    window.scrollTo(0, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const allDeclarationsChecked = Object.values(declarations).every(val => val)
    if (!allDeclarationsChecked) {
      setError('You must accept all declarations to proceed.')
      return
    }

    if (!resume || !linkedinScreenshot || !instagramScreenshot || !whatsappScreenshot) {
      setError('All required files and screenshots must be uploaded.')
      return
    }

    setLoading(true)

    try {
      const payload = {
        ...formData,
        expectedGraduationYear: parseInt(formData.expectedGraduationYear, 10),
        declarationAccepted: allDeclarationsChecked
      }

      const postData = new FormData()
      postData.append('profile', JSON.stringify(payload))
      postData.append('resume', resume)
      postData.append('linkedinScreenshot', linkedinScreenshot)
      postData.append('instagramScreenshot', instagramScreenshot)
      postData.append('whatsappScreenshot', whatsappScreenshot)

      await apiRequest('/profiles/complete', {
        method: 'POST',
        body: postData,
      })

      setProfileCompleted(true)
      setStep(6) // Success screen
    } catch (err: any) {
      setError(err.message || 'Submission failed. Please check files and network.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20 px-4 flex justify-center">
      <div className="max-w-3xl w-full bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden relative">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-teal-500 to-emerald-600" />
        
        {/* Step Progress Header */}
        {step <= 5 && (
          <div className="border-b border-slate-100 bg-slate-50/50 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 font-space">Complete Your Profile</h1>
              <p className="text-xs text-slate-500 mt-0.5">Please provide your details to lock in your internship domain</p>
            </div>
            
            <div className="flex items-center gap-1.5 self-center">
              {[1, 2, 3, 4, 5].map(idx => (
                <div key={idx} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                    idx === step 
                      ? 'bg-teal-600 text-white ring-4 ring-teal-50' 
                      : idx < step 
                      ? 'bg-teal-50 text-teal-600 border border-teal-200' 
                      : 'bg-white text-slate-400 border border-slate-200'
                  }`}>
                    {idx < step ? '✓' : idx}
                  </div>
                  {idx < 5 && <div className={`w-6 h-0.5 transition-colors duration-300 ${idx < step ? 'bg-teal-300' : 'bg-slate-200'}`} />}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-lg text-rose-700 text-sm flex items-start gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: Personal Details */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-teal-600 border-b border-slate-100 pb-3 mb-4">
                <User className="w-5 h-5" />
                <h3 className="font-bold text-lg text-slate-900 font-space">Personal Details</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="mobileNumber" className="block text-sm font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    id="mobileNumber"
                    required
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. +91 9876543210"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="whatsappNumber" className="block text-sm font-semibold text-slate-700 mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    id="whatsappNumber"
                    required
                    value={formData.whatsappNumber}
                    onChange={handleInputChange}
                    placeholder="e.g. +91 9876543210"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-semibold text-slate-700 mb-1">
                    Gender *
                  </label>
                  <select
                    id="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dob" className="block text-sm font-semibold text-slate-700 mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    id="dob"
                    required
                    value={formData.dob}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-semibold text-slate-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    id="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="e.g. Chennai"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-semibold text-slate-700 mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    id="state"
                    required
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="e.g. Tamil Nadu"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-6">
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md cursor-pointer transition-colors"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Academic Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-teal-600 border-b border-slate-100 pb-3 mb-4">
                <BookOpen className="w-5 h-5" />
                <h3 className="font-bold text-lg text-slate-900 font-space">Academic Details</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label htmlFor="collegeName" className="block text-sm font-semibold text-slate-700 mb-1">
                    College Name *
                  </label>
                  <input
                    type="text"
                    id="collegeName"
                    required
                    value={formData.collegeName}
                    onChange={handleInputChange}
                    placeholder="e.g. Anna University"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="university" className="block text-sm font-semibold text-slate-700 mb-1">
                    University Name *
                  </label>
                  <input
                    type="text"
                    id="university"
                    required
                    value={formData.university}
                    onChange={handleInputChange}
                    placeholder="e.g. State Board / Affiliated University"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="degree" className="block text-sm font-semibold text-slate-700 mb-1">
                    Degree *
                  </label>
                  <input
                    type="text"
                    id="degree"
                    required
                    value={formData.degree}
                    onChange={handleInputChange}
                    placeholder="e.g. B.E / B.Tech / B.Sc"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="branchDepartment" className="block text-sm font-semibold text-slate-700 mb-1">
                    Branch / Department *
                  </label>
                  <input
                    type="text"
                    id="branchDepartment"
                    required
                    value={formData.branchDepartment}
                    onChange={handleInputChange}
                    placeholder="e.g. Computer Science & Engineering"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="expectedGraduationYear" className="block text-sm font-semibold text-slate-700 mb-1">
                    Expected Graduation Year *
                  </label>
                  <input
                    type="number"
                    id="expectedGraduationYear"
                    required
                    value={formData.expectedGraduationYear}
                    onChange={handleInputChange}
                    placeholder="e.g. 2027"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="currentYearOfStudy" className="block text-sm font-semibold text-slate-700 mb-1">
                    Current Year of Study *
                  </label>
                  <select
                    id="currentYearOfStudy"
                    value={formData.currentYearOfStudy}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  >
                    <option value="1st">1st</option>
                    <option value="2nd">2nd</option>
                    <option value="Pre-Final Year">Pre-Final Year</option>
                    <option value="Final Year">Final Year</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={prevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md cursor-pointer transition-colors"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Internship Domain Details */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-teal-600 border-b border-slate-100 pb-3 mb-4">
                <Layers className="w-5 h-5" />
                <h3 className="font-bold text-lg text-slate-900 font-space">Internship Details</h3>
              </div>

              <div className="space-y-5">
                <div>
                  <label htmlFor="areasOfInterest" className="block text-sm font-semibold text-slate-700 mb-1">
                    Areas of Interest *
                  </label>
                  <textarea
                    id="areasOfInterest"
                    rows={2}
                    required
                    value={formData.areasOfInterest}
                    onChange={handleInputChange}
                    placeholder="e.g. Web Development, Deep Learning..."
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="languagesKnown" className="block text-sm font-semibold text-slate-700 mb-1">
                    Programming Languages Known *
                  </label>
                  <input
                    type="text"
                    id="languagesKnown"
                    required
                    value={formData.languagesKnown}
                    onChange={handleInputChange}
                    placeholder="e.g. Python, JS, Java"
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="skillLevel" className="block text-sm font-semibold text-slate-700 mb-1">
                      Current Skill Level *
                    </label>
                    <select
                      id="skillLevel"
                      value={formData.skillLevel}
                      onChange={handleInputChange}
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="internshipDomain" className="block text-sm font-semibold text-slate-700 mb-1">
                      Select Internship Domain *
                    </label>
                    <select
                      id="internshipDomain"
                      value={formData.internshipDomain}
                      onChange={handleInputChange}
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    >
                      {DOMAINS.map(dom => (
                        <option key={dom} value={dom}>{dom}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="internshipDuration" className="block text-sm font-semibold text-slate-700 mb-1">
                      What do you prefer? *
                    </label>
                    <select
                      id="internshipDuration"
                      value={formData.internshipDuration}
                      onChange={handleInputChange}
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    >
                      <option value="1 Month Internship">1 Month Internship</option>
                      <option value="2 Month Internship">2 Month Internship</option>
                      <option value="3 Month Internship">3 Month Internship</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        id="hadPastInternship"
                        checked={formData.hadPastInternship}
                        onChange={handleCheckboxChange}
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500/20"
                      />
                      Have you done any Internship before?
                    </label>
                  </div>

                  {formData.hadPastInternship && (
                    <div className="animate-fade-in">
                      <label htmlFor="pastInternshipDetails" className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">
                        Past Internship Details
                      </label>
                      <textarea
                        id="pastInternshipDetails"
                        rows={2}
                        value={formData.pastInternshipDetails === 'NA' ? '' : formData.pastInternshipDetails}
                        onChange={handleInputChange}
                        placeholder="Company, Role, Work done..."
                        className="block w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-4">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        id="hasDomainProjects"
                        checked={formData.hasDomainProjects}
                        onChange={handleCheckboxChange}
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500/20"
                      />
                      Have you completed any projects in this domain?
                    </label>
                  </div>

                  {formData.hasDomainProjects && (
                    <div className="animate-fade-in">
                      <label htmlFor="projectDetails" className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">
                        Share Project Details
                      </label>
                      <textarea
                        id="projectDetails"
                        rows={2}
                        value={formData.projectDetails === 'NA' ? '' : formData.projectDetails}
                        onChange={handleInputChange}
                        placeholder="Title, Tech stack, functionality..."
                        className="block w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={prevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md cursor-pointer transition-colors"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Professional profiles & Verification uploads */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-teal-600 border-b border-slate-100 pb-3 mb-4">
                <LinkIcon className="w-5 h-5" />
                <h3 className="font-bold text-lg text-slate-900 font-space">Profiles & Files</h3>
              </div>

              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2">
                    <label htmlFor="linkedinUrl" className="block text-sm font-semibold text-slate-700 mb-1">
                      LinkedIn Profile URL *
                    </label>
                    <input
                      type="url"
                      id="linkedinUrl"
                      required
                      value={formData.linkedinUrl}
                      onChange={handleInputChange}
                      placeholder="e.g. https://www.linkedin.com/in/yourname"
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="githubUrl" className="block text-sm font-semibold text-slate-700 mb-1">
                      GitHub Profile (Optional)
                    </label>
                    <input
                      type="url"
                      id="githubUrl"
                      value={formData.githubUrl}
                      onChange={handleInputChange}
                      placeholder="e.g. github.com/yourname"
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="portfolioUrl" className="block text-sm font-semibold text-slate-700 mb-1">
                      Portfolio Link (Optional)
                    </label>
                    <input
                      type="url"
                      id="portfolioUrl"
                      value={formData.portfolioUrl}
                      onChange={handleInputChange}
                      placeholder="e.g. myportfolio.dev"
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">
                      Resume Upload * (PDF/DOCX, Max 10MB)
                    </label>
                    <div className="flex items-center justify-between border border-slate-200 rounded-lg p-2.5 bg-slate-50">
                      <span className="text-slate-500 text-xs truncate max-w-[200px]">
                        {resume ? resume.name : 'No file selected'}
                      </span>
                      <label className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 text-xs font-semibold text-slate-700 rounded shadow-sm hover:bg-slate-50 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Browse
                        <input
                          type="file"
                          accept=".pdf,.docx,.doc"
                          required
                          onChange={(e) => handleFileChange(e, setResume)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Social verification panels */}
                <div className="border border-slate-100 rounded-xl p-6 bg-slate-50/50 space-y-5">
                  <h4 className="font-bold text-sm text-slate-950 font-space uppercase tracking-wider mb-2">
                    Community Verification (Upload screenshots confirming follow)
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* LinkedIn Verification */}
                    <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-teal-600 block mb-1">LinkedIn Follow *</span>
                        <a href="https://www.linkedin.com/company/mavrrix-technologies" target="_blank" rel="noopener noreferrer" className="text-[11px] text-slate-400 hover:underline block mb-3">
                          Visit Company Page
                        </a>
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-[11px] text-slate-500 truncate block">
                          {linkedinScreenshot ? linkedinScreenshot.name : 'Select file (PDF/Image)'}
                        </span>
                        <label className="flex items-center justify-center gap-1.5 py-2 border border-slate-200 text-xs font-semibold text-slate-700 rounded bg-slate-50 hover:bg-slate-100 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            required
                            onChange={(e) => handleFileChange(e, setLinkedinScreenshot)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Instagram Verification */}
                    <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-teal-600 block mb-1">Instagram Follow *</span>
                        <a href="https://www.instagram.com/mavrrix" target="_blank" rel="noopener noreferrer" className="text-[11px] text-slate-400 hover:underline block mb-3">
                          Visit Instagram Profile
                        </a>
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-[11px] text-slate-500 truncate block">
                          {instagramScreenshot ? instagramScreenshot.name : 'Select file (PDF/Image)'}
                        </span>
                        <label className="flex items-center justify-center gap-1.5 py-2 border border-slate-200 text-xs font-semibold text-slate-700 rounded bg-slate-50 hover:bg-slate-100 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            required
                            onChange={(e) => handleFileChange(e, setInstagramScreenshot)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* WhatsApp Verification */}
                    <div className="bg-white border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-teal-600 block mb-1">WhatsApp Channel *</span>
                        <a href="https://whatsapp.com/channel/mavrrix" target="_blank" rel="noopener noreferrer" className="text-[11px] text-slate-400 hover:underline block mb-3">
                          Join WhatsApp Channel
                        </a>
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-[11px] text-slate-500 truncate block">
                          {whatsappScreenshot ? whatsappScreenshot.name : 'Select file (PDF/Image)'}
                        </span>
                        <label className="flex items-center justify-center gap-1.5 py-2 border border-slate-200 text-xs font-semibold text-slate-700 rounded bg-slate-50 hover:bg-slate-100 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Upload
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            required
                            onChange={(e) => handleFileChange(e, setWhatsappScreenshot)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="expectations" className="block text-sm font-semibold text-slate-700 mb-1">
                    What do you expect from this internship? *
                  </label>
                  <textarea
                    id="expectations"
                    rows={2}
                    required
                    value={formData.expectations}
                    onChange={handleInputChange}
                    placeholder="e.g. Learn industry skills, obtain mentor support..."
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={prevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md cursor-pointer transition-colors"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Declarations & Submit */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-teal-600 border-b border-slate-100 pb-3 mb-4">
                <FileText className="w-5 h-5" />
                <h3 className="font-bold text-lg text-slate-900 font-space">Declarations</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
                <div>
                  <label htmlFor="preferredCommunication" className="block text-sm font-semibold text-slate-700 mb-1">
                    Preferred Communication Method *
                  </label>
                  <select
                    id="preferredCommunication"
                    value={formData.preferredCommunication}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  >
                    <option value="Email">Email</option>
                    <option value="WhatsApp">WhatsApp</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="referralSource" className="block text-sm font-semibold text-slate-700 mb-1">
                    How did you hear about Mavrix? *
                  </label>
                  <select
                    id="referralSource"
                    value={formData.referralSource}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  >
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Instagram">Instagram</option>
                    <option value="WhatsApp">WhatsApp Group</option>
                    <option value="Friend">Friend</option>
                    <option value="College">College</option>
                    <option value="Google Search">Google Search</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border border-slate-200/60 rounded-xl space-y-4">
                <h4 className="font-bold text-xs uppercase text-slate-500 tracking-wider">Please confirm all points below</h4>
                
                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    id="accurateInfo"
                    checked={declarations.accurateInfo}
                    onChange={handleCheckboxChange}
                    className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500/20"
                  />
                  <span>I confirm that all provided details and uploads are accurate.</span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    id="isOnline"
                    checked={declarations.isOnline}
                    onChange={handleCheckboxChange}
                    className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500/20"
                  />
                  <span>I understand that this is an online, self-paced internship.</span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    id="completeTasks"
                    checked={declarations.completeTasks}
                    onChange={handleCheckboxChange}
                    className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500/20"
                  />
                  <span>I agree to complete and submit all weekly tasks before deadlines to remain eligible for certification.</span>
                </label>

                <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    id="followGuidelines"
                    checked={declarations.followGuidelines}
                    onChange={handleCheckboxChange}
                    className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500/20"
                  />
                  <span>I agree to follow all the internship guidelines and instructions.</span>
                </label>
              </div>

              <div className="flex justify-between pt-6 border-t border-slate-100">
                <button
                  type="button"
                  disabled={loading}
                  onClick={prevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {loading ? 'Submitting...' : 'Submit Profile'}
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Success screen */}
          {step === 6 && (
            <div className="text-center py-12 px-4 flex flex-col items-center">
              <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mb-6 shadow-sm ring-8 ring-teal-50/50 animate-scale-in">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 font-space mb-2">Application Submitted!</h2>
              <p className="text-slate-500 text-sm max-w-md mx-auto mb-8 leading-relaxed">
                Thank you for completing your profile. Your application for the free internship at Mavrista Technologies has been registered successfully.
              </p>
              <button
                onClick={() => navigate('/apply')}
                className="inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 shadow-md transition-colors cursor-pointer"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
