import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'

interface GuideAction {
  label: string
  to: string
}

interface GuideMessage {
  id: string
  sender: 'erick' | 'user'
  text: string
  actions?: GuideAction[]
}

function ErickMascotLogo({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mgBg" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#13293d" />
          <stop offset="100%" stopColor="#070d18" />
        </radialGradient>
        <linearGradient id="mgRing" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id="mgGlow" x1="20" y1="26" x2="60" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <filter id="mgEyeBlur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Dark obsidian base */}
      <circle cx="40" cy="40" r="39" fill="url(#mgBg)" />

      {/* Subtle floating orbit ring */}
      <ellipse
        cx="40"
        cy="43"
        rx="32"
        ry="11"
        transform="rotate(-14 40 43)"
        stroke="url(#mgRing)"
        strokeWidth="1.6"
        strokeOpacity="0.45"
      />
      <circle cx="67" cy="31" r="2.6" fill="#5eead4" />

      {/* Antenna beacon */}
      <line x1="40" y1="12" x2="40" y2="21" stroke="url(#mgRing)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="40" cy="11" r="3.2" fill="#2dd4bf" filter="url(#mgEyeBlur)" />

      {/* Sleek bot ears */}
      <rect x="13" y="34" width="5" height="14" rx="2.5" fill="url(#mgRing)" />
      <rect x="62" y="34" width="5" height="14" rx="2.5" fill="url(#mgRing)" />

      {/* Main glossy rounded visor head */}
      <rect
        x="17"
        y="21"
        width="46"
        height="36"
        rx="16"
        fill="#0f1b2e"
        stroke="url(#mgRing)"
        strokeWidth="2.4"
      />
      {/* Visor inner glass screen */}
      <rect x="22" y="27" width="36" height="24" rx="11" fill="#060c17" />

      {/* Expressive glowing cyber eyes */}
      <g filter="url(#mgEyeBlur)">
        <rect x="28" y="34" width="7.5" height="9.5" rx="3.75" fill="url(#mgGlow)" />
        <rect x="44.5" y="34" width="7.5" height="9.5" rx="3.75" fill="url(#mgGlow)" />
      </g>
      {/* Crisp eye sparkle highlights */}
      <circle cx="30.6" cy="36.8" r="1.4" fill="#ffffff" />
      <circle cx="47.1" cy="36.8" r="1.4" fill="#ffffff" />

      {/* Subtle friendly glowing smile arc */}
      <path
        d="M34.5 46.2 C37.2 48.6, 42.8 48.6, 45.5 46.2"
        stroke="#2dd4bf"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />

      {/* Sleek hover base accent */}
      <path
        d="M29 63 C34 66.5, 46 66.5, 51 63"
        stroke="url(#mgRing)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  )
}

const WELCOME_GREETING_SPEECH =
  "Hi there! I'm Erick, your AI guide at Mavrista Technologies. " +
  "Welcome! Here you can explore 25 hands-on tech courses across 6 domains, " +
  "follow a structured 5-task roadmap with narrated video lectures, code directly in our live workspace, " +
  "and build unique real-world projects. Ask me anything whenever you're ready!"

const QUICK_TOPICS: Array<{ label: string; prompt: string }> = [
  { label: 'Course Overview', prompt: 'Give me an overview of the courses and domains.' },
  { label: 'How Enrollment Works', prompt: 'How do enrollment and 1, 3, 6 month plans work?' },
  { label: 'Tasks & Codespace', prompt: 'How do the 5 tasks, videos, and codespace work?' },
  { label: 'Project Topics', prompt: 'How are Task 4 and Task 5 project topics assigned?' },
  { label: 'Internships', prompt: 'How do I apply for an internship?' },
  { label: 'Certificates', prompt: 'How do I earn a verified certificate?' },
]

function buildErickReply(rawInput: string): { text: string; actions?: GuideAction[] } {
  const q = rawInput.toLowerCase()

  if (q.includes('course') || q.includes('overview') || q.includes('domain') || q.includes('learn') || q.includes('catalog')) {
    return {
      text:
        'Mavrista offers 25 practical courses across 6 domains: Web & Full-Stack Development (MERN, MEAN, Vibe Coding), ' +
        'Data Science & AI (ML, GenAI, Agentic AI, Analytics, Prompt Engineering), Java & Backend, Python & Backend, ' +
        'SQL & BI Visualization (Power BI, Tableau, UI/UX), Cybersecurity & Cloud, and Software Testing (QA). ' +
        'Pick a domain first so your 5-task roadmap matches your career path!',
      actions: [
        { label: 'Browse All Courses', to: '/courses' },
        { label: 'Explore Programs', to: '/programs' },
      ],
    }
  }

  if (q.includes('enroll') || q.includes('plan') || q.includes('month') || q.includes('duration') || q.includes('1 month')) {
    return {
      text:
        'Students enroll in one active course at a time so you stay focused. When enrolling, choose a 1-Month (fast-track: Days 4, 9, 15, 22, 30), ' +
        '3-Month, or 6-Month schedule. As soon as you enroll, Mavrista automatically assigns 5 domain-aligned tasks with a live progress bar.',
      actions: [
        { label: 'Choose a Course', to: '/courses' },
        { label: 'Go to Student Portal', to: '/student' },
      ],
    }
  }

  if (q.includes('task') || q.includes('video') || q.includes('lecture') || q.includes('codespace') || q.includes('run') || q.includes('code')) {
    return {
      text:
        'Every enrolled course gives you 5 progressive tasks: Task 1–3 include Study Notes, narrated coding lecture videos, quiz questions, ' +
        'and a runnable Code Completion Editor (Java, Python, or JavaScript). Tasks 4 & 5 give you an interactive multi-file Codespace IDE ' +
        'with Run Project, live HTML preview, automated verification, and Trainer review.',
      actions: [
        { label: 'Open My Tasks', to: '/student/tasks' },
        { label: 'How It Works', to: '/how-it-works' },
      ],
    }
  }

  if (q.includes('topic') || q.includes('project') || q.includes('capstone') || q.includes('random') || q.includes('unique')) {
    return {
      text:
        'To keep every student portfolio unique, Task 4 (Mini-Project) and Task 5 (Capstone) automatically assign a random, domain-specific ' +
        'project topic when you enroll — for example, Java students pull from 25 Mini-Project topics and 25 Enterprise Capstone topics like ' +
        'Library & Book Lending Service or Digital Banking & Wallet Transaction System.',
      actions: [
        { label: 'View Showcase Projects', to: '/projects' },
        { label: 'Start Learning', to: '/courses' },
      ],
    }
  }

  if (q.includes('intern') || q.includes('apply') || q.includes('job') || q.includes('career')) {
    return {
      text:
        'You can apply through our Application Center with 3 dedicated pathways: Student / Fresher Internship, Experienced Candidate / Jobs, ' +
        'and International Applicant. Once submitted, you get a unique Application ID to track your review status in real time.',
      actions: [
        { label: 'Apply Now', to: '/applications' },
        { label: 'Internship Program', to: '/internships' },
      ],
    }
  }

  if (q.includes('certif') || q.includes('verify') || q.includes('badge') || q.includes('msme')) {
    return {
      text:
        'When all 5 tasks are verified and approved by a Mavrista Trainer, your course hits 100% completion and unlocks eligible ' +
        'completion documents and verified certificates backed by our structured evaluation workflow.',
      actions: [
        { label: 'Certification Details', to: '/certification' },
        { label: 'My Documents', to: '/student/documents' },
      ],
    }
  }

  if (q.includes('service') || q.includes('company') || q.includes('build') || q.includes('website') || q.includes('software')) {
    return {
      text:
        'Alongside training and internships, Mavrista builds custom IT solutions: Website & Web App Development, Mobile Apps, ' +
        'Enterprise Software, API Development, Cloud & Deployment, and Technical Support.',
      actions: [
        { label: 'Explore IT Services', to: '/services' },
        { label: 'Request Consultation', to: '/contact' },
      ],
    }
  }

  if (q.includes('login') || q.includes('sign') || q.includes('account') || q.includes('register') || q.includes('password')) {
    return {
      text:
        'Students can register and log in directly to start learning right away — no email verification delay! ' +
        'Use the single unified Login page for students, trainers, and administrators.',
      actions: [
        { label: 'Login', to: '/login' },
        { label: 'Create Account', to: '/register' },
      ],
    }
  }

  if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.includes('who are you') || q.includes('erick')) {
    return {
      text:
        "Hello! I'm ERICK, Mavrista's AI Guide & Support assistant. Tell me what you're looking for — courses, roadmaps, " +
        "internships, live coding tasks, certificates, or IT services — and I'll point you right to it!",
      actions: [
        { label: 'Browse Courses', to: '/courses' },
        { label: 'Contact Support', to: '/contact' },
      ],
    }
  }

  return {
    text:
      "I'm happy to help with anything on Mavrista! You can ask me about our 25 courses, enrollment plans (1, 3, or 6 months), " +
      "5-task roadmaps, narrated video lectures, random project topics, internships, certificates, or IT services.",
    actions: [
      { label: 'Explore Courses', to: '/courses' },
      { label: 'Contact Us', to: '/contact' },
    ],
  }
}

function speakText(text: string, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.98
    utterance.pitch = 1.0
    const voices = window.speechSynthesis.getVoices()
    const preferred =
      voices.find((v) => /en-US|en-GB|en-IN/i.test(v.lang) && /natural|andrew|guy|david|daniel|google/i.test(v.name)) ||
      voices.find((v) => /en/i.test(v.lang))
    if (preferred) utterance.voice = preferred
    utterance.onend = () => onEnd?.()
    utterance.onerror = () => onEnd?.()
    window.speechSynthesis.speak(utterance)
  } catch {
    onEnd?.()
  }
}

function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore
    }
  }
}

export function ErickAiGuide() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [showGreeting, setShowGreeting] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [avatarFailed] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<GuideMessage[]>([
    {
      id: 'welcome',
      sender: 'erick',
      text:
        "Hi! I'm ERICK, your Mavrista AI Guide. Welcome! I can give you a quick course overview, explain our 5-task roadmaps, " +
        'walk you through the live Codespace, or help you apply for an internship.',
      actions: [
        { label: 'Explore 25 Courses', to: '/courses' },
        { label: 'Apply Now', to: '/applications' },
      ],
    },
  ])
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const isHome = useMemo(() => location.pathname === '/', [location.pathname])

  // Show small welcome popup once on website entry, then auto-hide leaving just the small logo
  useEffect(() => {
    if (open) return
    const dismissed = sessionStorage.getItem('erick_greeting_dismissed')
    if (dismissed) return
    const showTimer = window.setTimeout(() => setShowGreeting(true), 700)
    const hideTimer = window.setTimeout(() => {
      setShowGreeting(false)
      sessionStorage.setItem('erick_greeting_dismissed', '1')
    }, 6700)
    return () => {
      window.clearTimeout(showTimer)
      window.clearTimeout(hideTimer)
    }
  }, [isHome, open])

  // Auto-scroll chat log
  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, open])

  // Cleanup speech on unmount
  useEffect(() => () => stopSpeaking(), [])

  const handleToggleSpeech = (text: string) => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    speakText(text, () => setSpeaking(false))
  }

  const handleSend = (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim()
    if (!trimmed) return

    const userMsg: GuideMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    }
    const reply = buildErickReply(trimmed)
    const botMsg: GuideMessage = {
      id: `e-${Date.now() + 1}`,
      sender: 'erick',
      text: reply.text,
      actions: reply.actions,
    }
    setMessages((prev) => [...prev, userMsg, botMsg])
    if (!overrideText) setInput('')
  }

  const handleOpen = () => {
    setOpen(true)
    setShowGreeting(false)
    sessionStorage.setItem('erick_greeting_dismissed', '1')
  }

  const handleDismissGreeting = () => {
    setShowGreeting(false)
    sessionStorage.setItem('erick_greeting_dismissed', '1')
    stopSpeaking()
    setSpeaking(false)
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 pointer-events-none">
      {/* Interactive ERICK AI Guide Panel */}
      {open && (
        <div className="pointer-events-auto w-[340px] sm:w-[375px] max-h-[560px] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-900 to-teal-950 text-white border-b border-teal-500/30">
            <div className="relative shrink-0">
              <ErickMascotLogo className="w-11 h-11 rounded-full ring-2 ring-teal-400/70" />
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${
                  speaking ? 'bg-sky-400 animate-ping' : 'bg-emerald-400'
                }`}
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-wide">ERICK</span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30">
                  AI Guide
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                {speaking ? 'Speaking...' : 'Online · Mavrista AI Support'}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                handleToggleSpeech(
                  messages.length > 1
                    ? messages[messages.length - 1].text
                    : WELCOME_GREETING_SPEECH
                )
              }
              title={speaking ? 'Stop voice' : 'Hear ERICK speak'}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            >
              {speaking ? <VolumeX className="w-4 h-4 text-sky-300" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                stopSpeaking()
                setSpeaking(false)
              }}
              aria-label="Close ERICK guide"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50 dark:bg-slate-900/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'erick' && !avatarFailed && (
                  <ErickMascotLogo className="w-7 h-7 rounded-full shrink-0 mt-0.5 ring-1 ring-teal-500/40" />
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-teal-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.actions && m.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {m.actions.map((a) => (
                        <Link
                          key={a.to + a.label}
                          to={a.to}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition"
                        >
                          {a.label} <ArrowRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Topic Chips */}
          <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex gap-1.5 overflow-x-auto">
            {QUICK_TOPICS.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => handleSend(t.prompt)}
                className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/60 hover:text-teal-700 dark:hover:text-teal-300 border border-slate-200 dark:border-slate-700 transition"
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Message Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-2 px-3 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ERICK about courses, tasks, or support..."
              className="flex-1 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Small Welcome Popup shown once on website entry */}
      {!open && showGreeting && (
        <div
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOpen() }}
          className="pointer-events-auto relative max-w-[235px] cursor-pointer rounded-2xl border border-teal-500/40 bg-slate-950/95 backdrop-blur-md text-slate-100 px-3.5 py-2.5 shadow-xl shadow-teal-950/40 transition hover:border-teal-400"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleDismissGreeting()
            }}
            aria-label="Dismiss message"
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-3 h-3" />
          </button>
          <p className="text-xs leading-snug text-slate-100">
            Here is our AI guide — if you have any doubts, you can ask him.
          </p>
        </div>
      )}

      {/* Small Circular Character Logo Button Only (No Name / Label) */}
      <button
        type="button"
        onClick={open ? () => setOpen(false) : handleOpen}
        aria-label="Open chat"
        className="pointer-events-auto group relative w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-teal-500 via-sky-400 to-teal-300 shadow-2xl shadow-teal-950/50 transition-all hover:scale-110 active:scale-95"
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center">
          <ErickMascotLogo className="w-full h-full" />
        </div>
        <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
      </button>
    </div>
  )
}
