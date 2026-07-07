export type CourseStatus = "available" | "coming-soon";

export type CourseCategory =
  | "Programming Languages"
  | "AI, ML & Data"
  | "Development & Engineering"
  | "BI & Visualization"
  | "Design & Communication"
  | "Security & Infrastructure";

export interface Course {
  id: string;
  title: string;
  slug: string;
  category: CourseCategory;
  description: string;
  status: CourseStatus;
  weeklyTasks: number;
  duration: "30 days";
  skills: string[];
  icon: string;
}

export const COURSES: Course[] = [
  // ── Programming Languages ──────────────────────────────────
  {
    id: "python-development",
    title: "Python Development",
    slug: "python-development",
    category: "Programming Languages",
    description:
      "Build real Python programs from scripting fundamentals to automation tools. Weekly tasks cover CLI apps, file processors, and REST API clients.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Python 3.x", "OOP", "File I/O", "REST APIs", "Automation"],
    icon: "Code2",
  },
  {
    id: "java-development",
    title: "Java Development",
    slug: "java-development",
    category: "Programming Languages",
    description:
      "Core Java from object-oriented fundamentals through collections, generics, and I/O. Build real console and basic web applications.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Java 17+", "OOP", "Collections", "Generics", "Maven"],
    icon: "Coffee",
  },
  {
    id: "c-cpp-programming",
    title: "C & C++ Programming",
    slug: "c-cpp-programming",
    category: "Programming Languages",
    description:
      "Master memory management, pointers, and systems programming in C, then transition to modern C++ with STL and object-oriented design.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["C", "C++", "Pointers", "STL", "Memory Management"],
    icon: "Cpu",
  },
  {
    id: "sql-database",
    title: "SQL & Database Fundamentals",
    slug: "sql-database",
    category: "Programming Languages",
    description:
      "From SELECT basics to complex JOINs, transactions, indexing, and query optimisation. Tasks use real-world datasets and database design scenarios.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["SQL", "PostgreSQL", "Indexing", "Joins", "Schema Design"],
    icon: "Database",
  },
  {
    id: "r-programming",
    title: "R Programming",
    slug: "r-programming",
    category: "Programming Languages",
    description:
      "Statistical computing with R: data manipulation using tidyverse, ggplot2 visualisations, and statistical modelling with real datasets.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["R", "tidyverse", "ggplot2", "Statistics", "R Markdown"],
    icon: "BarChart2",
  },

  // ── AI, ML & Data ──────────────────────────────────────────
  {
    id: "machine-learning",
    title: "Machine Learning",
    slug: "machine-learning",
    category: "AI, ML & Data",
    description:
      "From linear regression to ensemble methods. Tasks use real datasets — no toy examples. Weekly model evaluation and tuning exercises.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Scikit-learn", "Pandas", "NumPy", "Model Tuning", "EDA"],
    icon: "Brain",
  },
  {
    id: "deep-learning",
    title: "Deep Learning",
    slug: "deep-learning",
    category: "AI, ML & Data",
    description:
      "Neural network architectures from scratch through CNNs, RNNs, and Transformers. Hands-on with PyTorch training loops and GPU optimisation.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["PyTorch", "CNNs", "RNNs", "Transformers", "GPU Training"],
    icon: "Zap",
  },
  {
    id: "ai-fundamentals",
    title: "Artificial Intelligence Fundamentals",
    slug: "ai-fundamentals",
    category: "AI, ML & Data",
    description:
      "Core AI concepts: search algorithms, neural networks, NLP basics, and ethical AI considerations. Hands-on with PyTorch and TensorFlow.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Neural Networks", "NLP Basics", "AI Ethics", "PyTorch", "Search Algorithms"],
    icon: "BotMessageSquare",
  },
  {
    id: "generative-ai",
    title: "Generative AI (GenAI)",
    slug: "generative-ai",
    category: "AI, ML & Data",
    description:
      "LLMs, diffusion models, and RAG architectures. Build real GenAI applications using APIs, embeddings, and vector databases.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["LLMs", "RAG", "Embeddings", "Vector DBs", "LangChain"],
    icon: "Sparkles",
  },
  {
    id: "prompt-engineering",
    title: "Prompt Engineering",
    slug: "prompt-engineering",
    category: "AI, ML & Data",
    description:
      "Systematic techniques for eliciting reliable outputs from large language models. Chain-of-thought, few-shot, and structured output prompting.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Prompt Design", "Chain-of-Thought", "Few-shot", "LLM APIs", "Output Structuring"],
    icon: "MessageSquare",
  },
  {
    id: "agentic-ai",
    title: "Agentic AI",
    slug: "agentic-ai",
    category: "AI, ML & Data",
    description:
      "Build autonomous AI agents using tool-use, memory, and planning loops. Content in preparation — launching when curriculum is complete.",
    status: "coming-soon",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["AI Agents", "Tool Use", "Memory Systems", "Planning", "LangGraph"],
    icon: "Bot",
  },
  {
    id: "computer-vision",
    title: "Computer Vision",
    slug: "computer-vision",
    category: "AI, ML & Data",
    description:
      "Image classification, object detection, and segmentation using PyTorch and OpenCV. Real-world datasets and deployment pipelines.",
    status: "coming-soon",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["OpenCV", "PyTorch", "CNNs", "Object Detection", "Segmentation"],
    icon: "Eye",
  },
  {
    id: "data-science",
    title: "Data Science",
    slug: "data-science",
    category: "AI, ML & Data",
    description:
      "End-to-end data science workflow: problem scoping, exploratory analysis, feature engineering, modelling, and result communication.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Pandas", "Matplotlib", "Seaborn", "Scikit-learn", "Jupyter"],
    icon: "BarChart3",
  },
  {
    id: "data-analytics",
    title: "Data Analytics",
    slug: "data-analytics",
    category: "AI, ML & Data",
    description:
      "Business-focused analytics: dashboards, KPI tracking, cohort analysis, and actionable insights from real business datasets.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Excel", "SQL", "Pandas", "Dashboard Design", "KPI Analysis"],
    icon: "TrendingUp",
  },

  // ── Development & Engineering ──────────────────────────────
  {
    id: "fullstack-python",
    title: "Full Stack Development — Python",
    slug: "fullstack-python",
    category: "Development & Engineering",
    description:
      "Build complete web applications with FastAPI or Django on the backend and React or HTMX on the frontend, with PostgreSQL as the data layer.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["FastAPI", "React", "PostgreSQL", "REST APIs", "Docker"],
    icon: "Layers",
  },
  {
    id: "fullstack-java",
    title: "Full Stack Development — Java",
    slug: "fullstack-java",
    category: "Development & Engineering",
    description:
      "Master Spring Boot backend and React frontend. Build, test, and deploy full stack enterprise applications with relational databases.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Spring Boot", "React", "JPA", "MySQL", "Maven"],
    icon: "Server",
  },
  {
    id: "backend-python",
    title: "Backend Development — Python",
    slug: "backend-python",
    category: "Development & Engineering",
    description:
      "Production-style REST APIs with FastAPI and Django. Covers authentication, database design with SQLAlchemy, and API testing with Pytest.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["FastAPI", "Django", "PostgreSQL", "JWT Auth", "Pytest"],
    icon: "Server",
  },
  {
    id: "backend-java",
    title: "Backend Development — Java",
    slug: "backend-java",
    category: "Development & Engineering",
    description:
      "Build secure, enterprise-grade backend APIs with Spring Boot, Spring Security, and JPA. Covers relational databases and microservice principles.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Spring Boot", "Spring Security", "JPA", "REST APIs", "Swagger"],
    icon: "Server",
  },
  {
    id: "frontend-development",
    title: "Frontend Development",
    slug: "frontend-development",
    category: "Development & Engineering",
    description:
      "Modern frontend engineering with React, TypeScript, and state management. Accessibility, performance, and deployment to Vercel/Netlify.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["React", "TypeScript", "Tailwind CSS", "Zustand", "Vite"],
    icon: "Monitor",
  },
  {
    id: "web-development",
    title: "Web Development",
    slug: "web-development",
    category: "Development & Engineering",
    description:
      "HTML, CSS, and JavaScript fundamentals through to building multi-page responsive websites. Solid entry point for any web career track.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["HTML5", "CSS3", "JavaScript", "Responsive Design", "Git"],
    icon: "Globe",
  },
  {
    id: "app-development",
    title: "App Development",
    slug: "app-development",
    category: "Development & Engineering",
    description:
      "Build cross-platform mobile apps with Flutter and Dart. Covers mobile UI components, state management, local storage, and deployment.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Flutter", "Dart", "React Native", "State Management", "App Store"],
    icon: "Smartphone",
  },
  {
    id: "vibe-coding",
    title: "Vibe Coding (AI-assisted development)",
    slug: "vibe-coding",
    category: "Development & Engineering",
    description:
      "Accelerate development workflows using AI coding assistants. Learn rapid prototyping, prompt-driven code generation, and debugging automation.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["AI Coding", "Cursor", "Copilot", "Prompt-driven Dev", "Rapid Prototyping"],
    icon: "Wand2",
  },

  // ── BI & Visualization ─────────────────────────────────────
  {
    id: "power-bi",
    title: "Power BI",
    slug: "power-bi",
    category: "BI & Visualization",
    description:
      "Build end-to-end Power BI solutions: data modelling with Power Query, DAX calculations, interactive dashboards, and report publishing.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Power BI", "DAX", "Power Query", "Data Modelling", "Report Design"],
    icon: "PieChart",
  },
  {
    id: "tableau",
    title: "Tableau",
    slug: "tableau",
    category: "BI & Visualization",
    description:
      "Create compelling business dashboards with Tableau Desktop. Data blending, calculated fields, and Tableau Server publishing workflows.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Tableau Desktop", "Calculated Fields", "Data Blending", "LOD Expressions", "Dashboards"],
    icon: "BarChart",
  },

  // ── Design & Communication ─────────────────────────────────
  {
    id: "ui-ux-figma",
    title: "UI/UX Design",
    slug: "ui-ux-figma",
    category: "Design & Communication",
    description:
      "User research, wireframing, prototyping, and high-fidelity UI design in Figma. Usability testing and design systems. Content in preparation.",
    status: "coming-soon",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Figma", "Wireframing", "Prototyping", "Design Systems", "User Research"],
    icon: "Pen",
  },
  {
    id: "technical-writing",
    title: "Technical Writing & Content Writing",
    slug: "technical-writing",
    category: "Design & Communication",
    description:
      "Master technical communication. Write clean, developer-focused documentation, user manuals, API references, and technical articles.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Documentation", "API Writing", "Markdown", "Style Guides", "SEO Writing"],
    icon: "FileText",
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    slug: "digital-marketing",
    category: "Design & Communication",
    description:
      "Learn core digital marketing strategies including SEO, SEM, social media campaigns, analytics tracking, and content distribution channels.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["SEO", "Google Ads", "Meta Ads", "Email Marketing", "GA4"],
    icon: "Megaphone",
  },

  // ── Security & Infrastructure ──────────────────────────────
  {
    id: "cybersecurity",
    title: "Cybersecurity Fundamentals",
    slug: "cybersecurity",
    category: "Security & Infrastructure",
    description:
      "Networking basics, cryptography, ethical hacking introduction, and CTF challenges. Solid foundation for a security career. Content in preparation.",
    status: "coming-soon",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Networking", "Cryptography", "Linux", "CTF", "OWASP Top 10"],
    icon: "Shield",
  },
  {
    id: "cloud-computing",
    title: "Cloud Computing (AWS/Azure)",
    slug: "cloud-computing",
    category: "Security & Infrastructure",
    description:
      "Core cloud concepts, EC2, S3, Lambda, IAM, and Azure equivalents. Infrastructure-as-code basics with Terraform. Content in preparation.",
    status: "coming-soon",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["AWS EC2", "S3 & IAM", "Serverless", "Azure Basics", "Terraform"],
    icon: "Cloud",
  },
  {
    id: "software-testing",
    title: "Software Testing & QA",
    slug: "software-testing",
    category: "Security & Infrastructure",
    description:
      "Master manual and automated software testing. Write tests using Selenium and Playwright, cover API validations, and run checks in CI pipelines.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Manual Testing", "Selenium", "Playwright", "API Testing", "CI/CD"],
    icon: "TestTube",
  },
];

// ── Filter tabs (in display order) ───────────────────────────
export const FILTER_TABS = [
  { label: "All", value: "All" },
  { label: "Programming", value: "Programming Languages" },
  { label: "AI & Data", value: "AI, ML & Data" },
  { label: "Development", value: "Development & Engineering" },
  { label: "BI & Visualization", value: "BI & Visualization" },
  { label: "Design & Comms", value: "Design & Communication" },
  { label: "Security & Infra", value: "Security & Infrastructure" },
] as const;

export type FilterTab = (typeof FILTER_TABS)[number]["value"];
