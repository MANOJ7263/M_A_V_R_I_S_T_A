import type { CourseCategory } from '@/data/courses'

export interface DomainRoadmap {
  id: string
  title: string
  subtitle: string
  categories: CourseCategory[]
  slugFilter?: (slug: string) => boolean
  steps: Array<{ step: string; title: string; detail: string }>
}

export const DOMAIN_ROADMAPS: DomainRoadmap[] = [
  {
    id: 'web-development',
    title: 'Web & Full-Stack Development',
    subtitle: 'Build responsive sites, frontend UIs, REST APIs, and full-stack web apps.',
    categories: ['Development', 'Visualization'],
    slugFilter: (slug) =>
      slug.includes('mern') || slug.includes('mean') || slug.includes('vibe') ||
      slug.includes('fullstack') || slug.includes('ui-ux'),
    steps: [
      { step: 'Task 1', title: 'Semantic HTML5 & UI Structure', detail: 'Accessible layouts & card markup generator' },
      { step: 'Task 2', title: 'JavaScript State & Filtering', detail: 'Dynamic arrays, search, and UI state logic' },
      { step: 'Task 3', title: 'REST APIs & Form Validation', detail: 'HTTP status codes, security & client validation' },
      { step: 'Task 4', title: 'Responsive Mini-App (Codespace)', detail: 'Live HTML/CSS/JS preview in workspace' },
      { step: 'Task 5', title: 'Full Web Capstone (Codespace)', detail: 'Multi-folder web application + README' },
    ],
  },
  {
    id: 'data-science-ai',
    title: 'Data Science & AI',
    subtitle: 'Master data cleaning, EDA, feature scaling, evaluation metrics, and ML pipelines.',
    categories: ['AI'],
    steps: [
      { step: 'Task 1', title: 'Data Cleaning & EDA (Python)', detail: 'Missing values & summary statistics' },
      { step: 'Task 2', title: 'Feature Scaling & Normalization', detail: 'Min-Max scaler in Python' },
      { step: 'Task 3', title: 'Model Evaluation & Metrics', detail: 'Accuracy, Precision, Recall & confusion matrix' },
      { step: 'Task 4', title: 'Data Pipeline Mini-Project', detail: 'CSV processing pipeline in Codespace' },
      { step: 'Task 5', title: 'End-to-End ML Capstone', detail: 'Preprocess + baseline model in Codespace' },
    ],
  },
  {
    id: 'programming-backend',
    title: 'Java, Python & Core Programming',
    subtitle: 'Strong OOP, collections, backend APIs, exception safety, and systems skills.',
    categories: ['Programming', 'Development'],
    slugFilter: (slug) =>
      slug === 'java' || slug === 'python' || slug === 'sql' || slug === 'c-programming' ||
      slug.startsWith('backend-'),
    steps: [
      { step: 'Task 1', title: 'Language OOP & Foundations', detail: 'Classes, functions & clean formatting' },
      { step: 'Task 2', title: 'Collections, Streams & Safety', detail: 'Filtering, sorting & exception handling' },
      { step: 'Task 3', title: 'Validation & Automated Checks', detail: 'Defensive coding & unit assertions' },
      { step: 'Task 4', title: 'Layered Mini-Project (Codespace)', detail: 'Multi-file console/service module' },
      { step: 'Task 5', title: 'Backend Capstone System', detail: 'Clean multi-folder architecture + docs' },
    ],
  },
  {
    id: 'visualization-bi',
    title: 'Data Analytics & Visualization',
    subtitle: 'Turn raw business data into clean KPI dashboards and UX designs.',
    categories: ['Visualization', 'AI'],
    slugFilter: (slug) =>
      slug === 'power-bi' || slug === 'tableau' || slug === 'ui-ux' || slug === 'data-analytics',
    steps: [
      { step: 'Task 1', title: 'Metrics & Schema Foundations', detail: 'KPI definitions & raw data cleanup' },
      { step: 'Task 2', title: 'Aggregation & Filtering', detail: 'Grouped summaries & normalization' },
      { step: 'Task 3', title: 'Insight Evaluation', detail: 'Testing data quality & business metrics' },
      { step: 'Task 4', title: 'CSV Report Pipeline (Codespace)', detail: 'Automated analytics script' },
      { step: 'Task 5', title: 'Analytics Capstone', detail: 'Complete insight report + README' },
    ],
  },
  {
    id: 'security-cloud',
    title: 'Cybersecurity & Cloud',
    subtitle: 'Secure systems, defensive automation, and cloud engineering fundamentals.',
    categories: ['Security'],
    steps: [
      { step: 'Task 1', title: 'Security & Cloud Foundations', detail: 'Core concepts & Python utilities' },
      { step: 'Task 2', title: 'Input Safety & Error Handling', detail: 'Defensive coding patterns' },
      { step: 'Task 3', title: 'Automated Verification Checks', detail: 'Assertions & validation tests' },
      { step: 'Task 4', title: 'Automation Tool Mini-Project', detail: 'Multi-file script in Codespace' },
      { step: 'Task 5', title: 'Security/Cloud Capstone', detail: 'Tested tool + documentation' },
    ],
  },
  {
    id: 'software-testing',
    title: 'Software Testing & QA',
    subtitle: 'Manual QA, test cases, automation scripts, and bug reporting.',
    categories: ['Testing'],
    steps: [
      { step: 'Task 1', title: 'Testing Fundamentals & Notes', detail: 'Test design & QA mindset' },
      { step: 'Task 2', title: 'OOP & Exception Scenarios', detail: 'Handling failure paths cleanly' },
      { step: 'Task 3', title: 'Automated Test Assertions', detail: 'Edge cases & regression checks' },
      { step: 'Task 4', title: 'Test Utility Mini-Project', detail: 'Multi-file runner in Codespace' },
      { step: 'Task 5', title: 'QA Automation Capstone', detail: 'Test suite + README report' },
    ],
  },
]

export function getRoadmapForCourse(slug: string): DomainRoadmap {
  for (const r of DOMAIN_ROADMAPS) {
    if (r.slugFilter && r.slugFilter(slug)) return r
  }
  const s = slug.toLowerCase()
  if (s.includes('data-science') || s.includes('machine') || s.includes('ai') || s.includes('analytics')) {
    return DOMAIN_ROADMAPS[1]
  }
  if (s.includes('power-bi') || s.includes('tableau') || s.includes('ui-ux')) {
    return DOMAIN_ROADMAPS[3]
  }
  if (s.includes('security') || s.includes('cloud')) {
    return DOMAIN_ROADMAPS[4]
  }
  if (s.includes('testing')) {
    return DOMAIN_ROADMAPS[5]
  }
  if (s.includes('mern') || s.includes('mean') || s.includes('web') || s.includes('vibe')) {
    return DOMAIN_ROADMAPS[0]
  }
  return DOMAIN_ROADMAPS[2]
}
