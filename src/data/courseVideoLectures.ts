export interface TaskLectureMeta {
  courseSlug: string
  taskNumber: number
  videoUrl: string
  expectedFilePath: string
  suggestedDuration: string
  lectureTitle: string
  keyPoints: string[]
  demoHint: string
  domainLabel: string
}

type DomainKey = 'web' | 'data_ai' | 'java' | 'python' | 'analytics' | 'security_cloud'

interface TaskBlueprint {
  suggestedDuration: string
  lectureTitle: string
  keyPoints: string[]
  demoHint: string
}

const DOMAIN_BLUEPRINTS: Record<DomainKey, { label: string; tasks: TaskBlueprint[] }> = {
  web: {
    label: 'Web & Full-Stack Development',
    tasks: [
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Semantic HTML & Responsive UI Foundations',
        keyPoints: [
          'Semantic HTML5 tags (<header>, <nav>, <main>, <section>, <footer>) vs generic <div> soup.',
          'Accessibility basics: alt attributes, form labels, and heading hierarchy.',
          'Choosing Flexbox vs CSS Grid for responsive layouts.',
        ],
        demoHint: 'Walk through renderCourseCard(courseTitle, level) in JS and inspect its printed markup.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'JavaScript DOM State & Interactive Logic',
        keyPoints: [
          'Why modern UI code avoids mutating arrays directly.',
          'Using .filter() and .map() to derive clean UI state.',
          'Debouncing search inputs for smooth user interactions.',
        ],
        demoHint: 'Compare mutating vs immutable .filter() and run getPendingModules(modules) in Node.',
      },
      {
        suggestedDuration: '5 min',
        lectureTitle: 'REST API Integration & Form Validation',
        keyPoints: [
          'HTTP methods (GET, POST, PUT/PATCH, DELETE) and common status codes (200, 400, 401 vs 403, 500).',
          'Why CORS exists in browser-to-API calls.',
          'Combining frontend UX validation with backend security validation.',
        ],
        demoHint: 'Walk through validateSignup(data) and add the 8-character password check.',
      },
      {
        suggestedDuration: '5–6 min',
        lectureTitle: 'Responsive Landing Page Mini-App (Codespace)',
        keyPoints: [
          'Structuring src/index.html, src/app.js, and README.md inside the Codespace.',
          'Building a responsive card layout with interactive button state.',
          'Previewing and verifying output before submitting for trainer review.',
        ],
        demoHint: 'Create files/folders in Codespace, edit HTML/CSS/JS, click Preview and Run Project.',
      },
      {
        suggestedDuration: '6 min',
        lectureTitle: 'Full Web Application Capstone (Codespace)',
        keyPoints: [
          'Multi-folder project structure (src/components/, src/index.html).',
          'Separating markup, state, and business logic cleanly.',
          'Testing edge cases and writing a concise README.md for reviewers.',
        ],
        demoHint: 'Show the capstone folder tree and trainer verification checklist.',
      },
    ],
  },
  data_ai: {
    label: 'Data Science & AI',
    tasks: [
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Data Cleaning & Exploratory Analysis (EDA)',
        keyPoints: [
          'Why real-world datasets contain nulls, duplicates, and outliers.',
          'Mean vs median imputation tradeoffs.',
          'Computing count, min, max, and average before training any model.',
        ],
        demoHint: 'Clean a sample table in Python and run clean_and_summarize(raw_scores).',
      },
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Feature Scaling & Normalization',
        keyPoints: [
          'Why large-scale features (e.g., salary) dominate small ones (e.g., age) in KNN/SVM/gradient models.',
          'Min-Max formula: (x - min) / (max - min).',
          'Guarding against zero-division when max == min.',
        ],
        demoHint: 'Show before/after 0.0–1.0 charts and run min_max_scale(sample) in Python.',
      },
      {
        suggestedDuration: '5–6 min',
        lectureTitle: 'Model Evaluation & Confusion Matrix Metrics',
        keyPoints: [
          'Why accuracy is misleading on imbalanced datasets (e.g., 95% non-fraud).',
          'Understanding TP, FP, TN, FN, Precision, Recall, and F1 score.',
          'Overfitting vs underfitting and proper train/test splits.',
        ],
        demoHint: 'Step through a 2×2 confusion matrix and run evaluate(y_true, y_pred).',
      },
      {
        suggestedDuration: '5 min',
        lectureTitle: 'Data Pipeline & Analytics Script (Codespace)',
        keyPoints: [
          'Organizing data/sales.csv, src/pipeline.py, and README.md.',
          'Reading CSV rows using Python csv.DictReader.',
          'Aggregating KPIs with defaultdict and documenting insights.',
        ],
        demoHint: 'Add rows to the CSV, run src/pipeline.py via Run Project, and inspect metrics.',
      },
      {
        suggestedDuration: '6 min',
        lectureTitle: 'End-to-End ML / Analytics Capstone (Codespace)',
        keyPoints: [
          'Separating preprocessing (src/preprocess.py) from modeling (src/model.py).',
          'Keeping experiments reproducible with clear input/output formats.',
          'Documenting methodology, metrics, and limitations in README.md.',
        ],
        demoHint: 'Walk through the pipeline architecture from raw data to README report.',
      },
    ],
  },
  java: {
    label: 'Java & Backend Engineering',
    tasks: [
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Core Java OOP & Class Design',
        keyPoints: [
          'Four pillars of OOP with practical examples.',
          'Private fields, constructors, overloading vs overriding.',
          'String immutability and why it matters in Java.',
        ],
        demoHint: 'Walk through ExerciseSolution.java, compile with javac, and inspect output.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Collections, Streams & Filtering',
        keyPoints: [
          'List vs Set vs Map tradeoffs and lookup complexity.',
          'Writing declarative pipelines with stream().filter().sorted().toList().',
          'Avoiding null pitfalls inside stream transformations.',
        ],
        demoHint: 'Run StreamExercise.java and verify the filtered output list.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Exception Handling & Validation',
        keyPoints: [
          'Checked vs unchecked exceptions.',
          'Early guard clauses with IllegalArgumentException.',
          'Closing resources cleanly using try-with-resources.',
        ],
        demoHint: 'Test valid and invalid inputs in ValidationExercise.java.',
      },
      {
        suggestedDuration: '5 min',
        lectureTitle: 'Layered Java Mini-Project (Codespace)',
        keyPoints: [
          'Separating data models (StudentModel.java) from entry points (Main.java).',
          'Multi-file compilation inside the Mavrista Codespace.',
          'Documenting build and run instructions in README.md.',
        ],
        demoHint: 'Create a new Java class in Codespace and click Run Project.',
      },
      {
        suggestedDuration: '6 min',
        lectureTitle: 'Enterprise Java Capstone (Codespace)',
        keyPoints: [
          'Clean layered layout (src/service/, src/Main.java).',
          'Input validation and predictable error handling.',
          'Writing clear documentation and sample outputs for trainer review.',
        ],
        demoHint: 'Walk through the layered architecture and capstone verification checklist.',
      },
    ],
  },
  python: {
    label: 'Python & Backend Engineering',
    tasks: [
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Python Functions & Data Structures',
        keyPoints: [
          'When to use list, tuple, dict, and set.',
          'Writing clean, single-purpose functions with f-strings.',
          'Iterating with enumerate() instead of manual counters.',
        ],
        demoHint: 'Run summarize_topics() in Python and explain the printed summary.',
      },
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Python OOP & Error Handling',
        keyPoints: [
          'Designing classes with __init__, instance attributes, and methods.',
          'Avoiding bare except: clauses in favor of explicit exceptions.',
          'Giving users actionable error messages.',
        ],
        demoHint: 'Run the TaskTracker class demo and trigger an error case safely.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Automation Logic & Unit Assertions',
        keyPoints: [
          'Writing defensive helper functions for edge cases.',
          'Testing expected behavior with Python assert statements.',
          'Why automated assertions prevent regressions.',
        ],
        demoHint: 'Walk through slugify() and run all assertion checks.',
      },
      {
        suggestedDuration: '5 min',
        lectureTitle: 'CLI Automation Mini-Project (Codespace)',
        keyPoints: [
          'Splitting reusable helpers (src/utils.py) from entry script (src/main.py).',
          'Using local Python imports cleanly inside Codespace.',
          'Writing a clear README.md usage guide.',
        ],
        demoHint: 'Create helper modules in Codespace and execute with Run Project.',
      },
      {
        suggestedDuration: '6 min',
        lectureTitle: 'Python Backend / Automation Capstone',
        keyPoints: [
          'Multi-folder structure (src/, tests/) for maintainable scripts.',
          'Running verification tests before submission.',
          'Documenting architecture and sample runs in README.md.',
        ],
        demoHint: 'Review the capstone layout and trainer approval criteria.',
      },
    ],
  },
  analytics: {
    label: 'Data Analytics, SQL & Visualization',
    tasks: [
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Relational Schema & Data Cleanup',
        keyPoints: [
          'Primary keys, foreign keys, and basic normalization.',
          'Detecting and handling null fields before reporting.',
          'Choosing clean naming conventions for tables and columns.',
        ],
        demoHint: 'Walk through a sample schema diagram and cleanup query.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Filtering, Grouping & Scaling KPIs',
        keyPoints: [
          'Difference between WHERE (row filtering) and HAVING (group filtering).',
          'Computing clean ratios and normalized metrics with GROUP BY.',
          'Avoiding divide-by-zero errors in KPI calculations.',
        ],
        demoHint: 'Step through grouped KPI queries and inspect aggregated output.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Metric Accuracy & Quality Checks',
        keyPoints: [
          'Why unsegmented averages can hide important trends.',
          'Validating edge cases and missing categories.',
          'Cross-checking summary totals against raw rows.',
        ],
        demoHint: 'Compare raw vs validated KPI totals in the starter exercise.',
      },
      {
        suggestedDuration: '5 min',
        lectureTitle: 'Dataset Pipeline & Report (Codespace)',
        keyPoints: [
          'Reading CSV datasets and grouping by region or category.',
          'Formatting readable summary tables in output.',
          'Capturing key business takeaways inside README.md.',
        ],
        demoHint: 'Run the analytics script in Codespace and verify summarized KPIs.',
      },
      {
        suggestedDuration: '6 min',
        lectureTitle: 'Analytics / BI Capstone (Codespace)',
        keyPoints: [
          'Structuring reproducible data processing scripts.',
          'Turning raw metrics into clear business recommendations.',
          'Presenting methodology and caveats cleanly in README.md.',
        ],
        demoHint: 'Walk through the final analytics report and trainer review checklist.',
      },
    ],
  },
  security_cloud: {
    label: 'Cybersecurity, Cloud & Software Testing',
    tasks: [
      {
        suggestedDuration: '4 min',
        lectureTitle: 'Domain Foundations & Core Concepts',
        keyPoints: [
          'Core mental model (CIA triad / Cloud deployment models / Test pyramid / Memory basics).',
          'How foundational choices prevent downstream defects.',
          'Mapping task requirements to real-world engineering workflows.',
        ],
        demoHint: 'Review the core concept diagram and starter exercise walkthrough.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Input Safety & Error Scenarios',
        keyPoints: [
          'Treating all external inputs as untrusted.',
          'Designing predictable failure paths and boundary checks.',
          'Logging useful diagnostics without leaking sensitive data.',
        ],
        demoHint: 'Test normal, empty, and boundary inputs in the starter code.',
      },
      {
        suggestedDuration: '4–5 min',
        lectureTitle: 'Automated Verification & Assertions',
        keyPoints: [
          'Designing both positive and negative test cases.',
          'Verifying expected outcomes using assertions.',
          'Making tests fast, deterministic, and repeatable.',
        ],
        demoHint: 'Run positive and negative assertion cases step by step.',
      },
      {
        suggestedDuration: '5 min',
        lectureTitle: 'Utility / Test Runner Mini-Project',
        keyPoints: [
          'Structuring reusable helpers inside src/ in the Codespace.',
          'Keeping configuration separate from test/utility logic.',
          'Documenting exact run steps in README.md.',
        ],
        demoHint: 'Create helper files in Codespace and execute via Run Project.',
      },
      {
        suggestedDuration: '6 min',
        lectureTitle: 'Final Capstone & Verification Report',
        keyPoints: [
          'Organizing a multi-folder project (src/, tests/).',
          'Ensuring reproducible build, run, and verification steps.',
          'Summarizing test evidence clearly for trainer review.',
        ],
        demoHint: 'Walk through the capstone folder layout and final report checklist.',
      },
    ],
  },
}

function resolveDomainKey(courseSlug: string): DomainKey {
  const s = courseSlug.toLowerCase()
  if (
    s.includes('fullstack-mern') ||
    s.includes('fullstack-mean') ||
    s.includes('vibe-coding') ||
    s.includes('web') ||
    s.includes('react') ||
    s.includes('ui-ux')
  ) {
    return 'web'
  }
  if (
    s.includes('data-science') ||
    s.includes('machine-learning') ||
    s.includes('generative-ai') ||
    s.includes('agentic-ai') ||
    s.includes('prompt-engineering')
  ) {
    return 'data_ai'
  }
  if (s.includes('java')) {
    return 'java'
  }
  if (s.includes('python')) {
    return 'python'
  }
  if (s.includes('sql') || s.includes('power-bi') || s.includes('tableau') || s.includes('data-analytics')) {
    return 'analytics'
  }
  return 'security_cloud'
}

export function extractTaskNumber(taskCode?: string | null): number {
  if (!taskCode) return 1
  const match = taskCode.match(/-T(\d+)$/i)
  if (!match) return 1
  const num = Number.parseInt(match[1], 10)
  if (Number.isNaN(num) || num < 1) return 1
  return Math.min(num, 5)
}

const DOMAIN_VIDEO_FOLDER: Record<DomainKey, string> = {
  web: 'fullstack-mern',
  data_ai: 'data-science',
  java: 'java',
  python: 'python',
  analytics: 'data-science',
  security_cloud: 'python',
}

export function getTaskLectureMeta(courseSlug?: string | null, taskCode?: string | null): TaskLectureMeta {
  const safeSlug = (courseSlug || 'general').trim() || 'general'
  const taskNumber = extractTaskNumber(taskCode)
  const domainKey = resolveDomainKey(safeSlug)
  const domain = DOMAIN_BLUEPRINTS[domainKey]
  const blueprint = domain.tasks[taskNumber - 1] ?? domain.tasks[0]
  const videoFolder = DOMAIN_VIDEO_FOLDER[domainKey]
  const expectedFilePath = `public/videos/courses/${videoFolder}/task-${taskNumber}.mp4`
  const videoUrl = `/videos/courses/${videoFolder}/task-${taskNumber}.mp4`

  return {
    courseSlug: safeSlug,
    taskNumber,
    videoUrl,
    expectedFilePath,
    suggestedDuration: blueprint.suggestedDuration,
    lectureTitle: blueprint.lectureTitle,
    keyPoints: blueprint.keyPoints,
    demoHint: blueprint.demoHint,
    domainLabel: domain.label,
  }
}
