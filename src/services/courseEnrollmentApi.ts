import { apiRequest } from '@/services/apiClient'

export interface CodespaceNode {
  id: string
  path: string
  type: 'file' | 'folder'
  content: string
}

export interface EnrollmentTaskSummary {
  id: string
  taskCode: string
  title: string
  category: string
  taskType: string
  weekNumber: number
  dueDate?: string | null
  status: string
  verificationPassed: boolean
  submissionCount: number
  latestScore?: number | null
  latestSubmissionId?: string | null
  latestFeedback?: string | null
}

export interface CourseEnrollmentStatus {
  id: string
  courseSlug: string
  courseTitle: string
  courseCategory?: string | null
  status: string
  durationMonths: number
  planLabel?: string | null
  targetEndDate?: string | null
  enrolledAt: string
  completedAt?: string | null
  totalTasks: number
  approvedTasks: number
  submittedOrReviewTasks: number
  inProgressTasks: number
  progressPercent: number
  tasks: EnrollmentTaskSummary[]
}

export interface TaskWorkspaceView {
  taskId: string
  taskCode: string
  title: string
  courseSlug?: string | null
  taskType: string
  category: string
  instructions: string
  requirements?: string | null
  expectedOutput?: string | null
  evaluationCriteria?: string | null
  studyNotes?: string | null
  starterCodeJson?: string | null
  status: string
  dueDate?: string | null
  quizAnswersJson?: string | null
  codeCompletion?: string | null
  codespaceJson?: string | null
  verificationPassed: boolean
  verificationResultJson?: string | null
  submissionCount: number
  latestFeedback?: string | null
  latestScore?: number | null
  updatedAt?: string | null
}

export interface VerificationCheck {
  label: string
  passed: boolean
  detail: string
}

export interface VerificationReport {
  passed: boolean
  passedCount: number
  totalChecks: number
  verifiedAt: string
  checks: VerificationCheck[]
}

export interface TrainerEnrollmentTrack {
  enrollmentId: string
  studentId: string
  studentName: string
  studentEmail: string
  courseSlug: string
  courseTitle: string
  durationMonths: number
  planLabel?: string | null
  targetEndDate?: string | null
  status: string
  enrolledAt: string
  totalTasks: number
  approvedTasks: number
  submittedTasks: number
  progressPercent: number
  tasks: EnrollmentTaskSummary[]
}

export interface SubmissionSnapshot {
  submissionId: string
  taskId: string
  taskTitle: string
  taskType: string
  studentName: string
  studentEmail: string
  versionNumber: number
  status: string
  score?: number | null
  feedback?: string | null
  quizAnswersJson?: string | null
  codeCompletion?: string | null
  codespaceJson?: string | null
  verificationProofJson?: string | null
  githubUrl?: string | null
  liveDemoUrl?: string | null
  notes?: string | null
  submittedAt: string
}

export interface RunCodeResponse {
  success: boolean
  exitCode: number
  language: string
  stdout: string
  stderr: string
  durationMs: number
}

export const courseEnrollmentApi = {
  runCode: (payload: {
    language?: string
    code?: string
    entryFile?: string
    files?: Array<{ path: string; type: string; content: string }>
  }) =>
    apiRequest<RunCodeResponse>('/student/code/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getActiveEnrollment: () => apiRequest<CourseEnrollmentStatus | null>('/student/enrollment'),
  getEnrollmentHistory: () => apiRequest<CourseEnrollmentStatus[]>('/student/enrollment/history'),
  enroll: (payload: { courseSlug: string; courseTitle: string; courseCategory: string; durationMonths: number }) =>
    apiRequest<CourseEnrollmentStatus>('/student/enrollment', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  withdraw: () =>
    apiRequest<{ message: string }>('/student/enrollment/withdraw', { method: 'POST' }),

  getWorkspace: (taskId: string) =>
    apiRequest<TaskWorkspaceView>(`/student/tasks/${taskId}/workspace`),
  saveWorkspace: (
    taskId: string,
    payload: { quizAnswersJson?: string; codeCompletion?: string; codespaceJson?: string }
  ) =>
    apiRequest<TaskWorkspaceView>(`/student/tasks/${taskId}/workspace`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  submitWorkspace: (
    taskId: string,
    payload: {
      quizAnswersJson?: string
      codeCompletion?: string
      codespaceJson?: string
      githubUrl?: string
      liveDemoUrl?: string
      notes?: string
    }
  ) =>
    apiRequest<VerificationReport>(`/student/tasks/${taskId}/workspace/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Trainer / Admin tracking
  listTrainerEnrollments: () => apiRequest<TrainerEnrollmentTrack[]>('/trainer/enrollments'),
  getSubmissionSnapshot: (submissionId: string) =>
    apiRequest<SubmissionSnapshot>(`/trainer/submissions/${submissionId}/snapshot`),
}
