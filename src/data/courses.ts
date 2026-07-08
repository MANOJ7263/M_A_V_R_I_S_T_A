export type CourseStatus = "available" | "coming-soon";

export type CourseCategory =
  | "Programming"
  | "AI"
  | "Development"
  | "Visualization"
  | "Security"
  | "Testing";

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
  // ── Programming ──────────────────────────────────────────────
  {
    id: "python",
    title: "Python",
    slug: "python",
    category: "Programming",
    description:
      "Build real Python programs from scripting fundamentals to automation and REST API clients. Weekly tasks cover CLI apps, file processors, web scraping, and data pipelines — designed to give you a portfolio-ready output by the end.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Python 3.x", "OOP", "File I/O", "REST APIs", "Automation"],
    icon: "Code2",
  },
  {
    id: "java",
    title: "Java",
    slug: "java",
    category: "Programming",
    description:
      "Master core Java from object-oriented fundamentals through collections, generics, exception handling, and I/O. Tasks progress from console applications to multi-class systems that demonstrate real enterprise coding patterns.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Java 17+", "OOP", "Collections", "Generics", "Exception Handling"],
    icon: "Coffee",
  },
  {
    id: "sql",
    title: "SQL",
    slug: "sql",
    category: "Programming",
    description:
      "Go from SELECT basics to complex JOINs, subqueries, window functions, transactions, and query optimisation. All tasks use real-world relational datasets and require you to justify your schema and indexing decisions.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["SQL", "PostgreSQL", "Window Functions", "Indexing", "Schema Design"],
    icon: "Database",
  },
  {
    id: "c-programming",
    title: "C",
    slug: "c-programming",
    category: "Programming",
    description:
      "Develop a solid systems programming foundation in C — covering pointers, memory management, structs, file I/O, and the standard library. Tasks build incrementally toward writing a functioning command-line tool from scratch.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["C", "Pointers", "Memory Management", "Structs", "File I/O"],
    icon: "Cpu",
  },

  // ── AI ────────────────────────────────────────────────────────
  {
    id: "machine-learning",
    title: "Machine Learning",
    slug: "machine-learning",
    category: "AI",
    description:
      "From linear regression to ensemble methods and model evaluation pipelines. Every task uses real datasets — no toy examples. You'll tune hyperparameters, interpret feature importance, and document model performance with reproducible notebooks.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Scikit-learn", "Pandas", "NumPy", "Model Tuning", "EDA"],
    icon: "Brain",
  },
  {
    id: "prompt-engineering",
    title: "Prompt Engineering",
    slug: "prompt-engineering",
    category: "AI",
    description:
      "Systematic techniques for reliably eliciting high-quality outputs from large language models. Covers chain-of-thought, few-shot prompting, structured output formatting, and prompt evaluation — with hands-on tasks using live LLM APIs.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Prompt Design", "Chain-of-Thought", "Few-shot", "LLM APIs", "Output Structuring"],
    icon: "MessageSquare",
  },
  {
    id: "generative-ai",
    title: "GenAI",
    slug: "generative-ai",
    category: "AI",
    description:
      "Build real generative AI applications using LLMs, embeddings, and vector databases. Tasks cover RAG pipelines, image generation API integration, and deploying a GenAI-powered tool — not just prompting, but engineering end-to-end AI products.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["LLMs", "RAG", "Embeddings", "Vector DBs", "LangChain"],
    icon: "Sparkles",
  },
  {
    id: "agentic-ai",
    title: "Agentic AI",
    slug: "agentic-ai",
    category: "AI",
    description:
      "Design and build autonomous AI agents that use tools, maintain memory, and execute multi-step planning loops. Tasks progress from single-tool agents to multi-agent systems that coordinate to solve complex, open-ended problems.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["AI Agents", "Tool Use", "Memory Systems", "Planning", "LangGraph"],
    icon: "Bot",
  },
  {
    id: "data-science",
    title: "Data Science",
    slug: "data-science",
    category: "AI",
    description:
      "End-to-end data science workflow: problem scoping, exploratory analysis, feature engineering, model selection, and communicating results to a non-technical audience. Weekly tasks use real business datasets across different industries.",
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
    category: "AI",
    description:
      "Business-focused analytics: KPI tracking, cohort analysis, funnel analysis, and building dashboards that drive decisions. Tasks are grounded in real business scenarios — you'll present insights, not just charts.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Excel", "SQL", "Pandas", "Dashboard Design", "KPI Analysis"],
    icon: "TrendingUp",
  },

  // ── Development ───────────────────────────────────────────────
  {
    id: "backend-java",
    title: "Backend Development — Java",
    slug: "backend-java",
    category: "Development",
    description:
      "Build secure, enterprise-grade REST APIs with Spring Boot, Spring Security, and JPA/Hibernate. Tasks cover authentication flows, database design, and API documentation with Swagger — the exact stack used in Indian product companies.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Spring Boot", "Spring Security", "JPA", "REST APIs", "Swagger"],
    icon: "Server",
  },
  {
    id: "backend-python",
    title: "Backend Development — Python",
    slug: "backend-python",
    category: "Development",
    description:
      "Production-style REST APIs with FastAPI and Django. Covers JWT authentication, database design with SQLAlchemy, background task queues, and API testing with Pytest — taught through building a real multi-endpoint backend service.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["FastAPI", "Django", "PostgreSQL", "JWT Auth", "Pytest"],
    icon: "Server",
  },
  {
    id: "fullstack-java",
    title: "Fullstack Development — Java",
    slug: "fullstack-java",
    category: "Development",
    description:
      "Build complete web applications with Spring Boot on the backend and React on the frontend, connected via a REST API layer with a relational database. Weekly tasks culminate in deploying a working full-stack Java web app.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Spring Boot", "React", "JPA", "MySQL", "Maven"],
    icon: "Layers",
  },
  {
    id: "fullstack-python",
    title: "Fullstack Development — Python",
    slug: "fullstack-python",
    category: "Development",
    description:
      "Full-stack web development with FastAPI or Django on the backend, React or HTMX on the frontend, and PostgreSQL as the data layer. Tasks build a complete feature-rich web application that you can show in interviews.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["FastAPI", "React", "PostgreSQL", "REST APIs", "Docker"],
    icon: "Layers",
  },
  {
    id: "fullstack-mern",
    title: "Fullstack Development — MERN",
    slug: "fullstack-mern",
    category: "Development",
    description:
      "Build modern full-stack JavaScript applications using the MERN stack: MongoDB, Express.js, React, and Node.js. Tasks cover RESTful API design, MongoDB schema modelling, React state management, and deploying a MERN app end-to-end.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["MongoDB", "Express.js", "React", "Node.js", "JWT Auth"],
    icon: "Globe",
  },
  {
    id: "fullstack-mean",
    title: "Fullstack Development — MEAN",
    slug: "fullstack-mean",
    category: "Development",
    description:
      "Full-stack TypeScript/JavaScript development with MongoDB, Express, Angular, and Node.js. Learn Angular's component architecture, two-way data binding, and RxJS — then wire it to a production-grade Express API and MongoDB backend.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["MongoDB", "Express.js", "Angular", "Node.js", "TypeScript"],
    icon: "Globe",
  },
  {
    id: "vibe-coding",
    title: "Vibe Coding",
    slug: "vibe-coding",
    category: "Development",
    description:
      "Accelerate your development workflow using AI coding assistants — Cursor, GitHub Copilot, and similar tools. Learn rapid prototyping, prompt-driven code generation, debugging automation, and when not to trust AI-generated code.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Cursor", "Copilot", "Prompt-driven Dev", "Rapid Prototyping", "AI Debugging"],
    icon: "Wand2",
  },

  // ── Visualization ─────────────────────────────────────────────
  {
    id: "power-bi",
    title: "Power BI",
    slug: "power-bi",
    category: "Visualization",
    description:
      "End-to-end Power BI: connect and transform data with Power Query, write DAX measures, build interactive dashboards, and publish reports to Power BI Service. Tasks use realistic business datasets — sales, HR, and financial data.",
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
    category: "Visualization",
    description:
      "Create compelling business dashboards with Tableau Desktop: data blending, calculated fields, LOD expressions, and Tableau Server publishing. You'll build dashboards that stakeholders can actually use to make decisions.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Tableau Desktop", "Calculated Fields", "Data Blending", "LOD Expressions", "Dashboards"],
    icon: "BarChart",
  },
  {
    id: "ui-ux",
    title: "UI/UX",
    slug: "ui-ux",
    category: "Visualization",
    description:
      "User research, wireframing, prototyping, and high-fidelity UI design in Figma. Tasks cover user journey mapping, accessibility guidelines, design system creation, and conducting usability tests — the full UX design workflow.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Figma", "Wireframing", "Prototyping", "Design Systems", "User Research"],
    icon: "Pen",
  },

  // ── Security ──────────────────────────────────────────────────
  {
    id: "cybersecurity",
    title: "Cybersecurity Fundamentals",
    slug: "cybersecurity",
    category: "Security",
    description:
      "Networking fundamentals, cryptography basics, ethical hacking principles, and hands-on CTF challenges. Tasks introduce the OWASP Top 10, network scanning with Nmap, and basic penetration testing methodology — a solid entry to a security career.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Networking", "Cryptography", "Linux", "CTF", "OWASP Top 10"],
    icon: "Shield",
  },
  {
    id: "cloud-computing",
    title: "Cloud Computing",
    slug: "cloud-computing",
    category: "Security",
    description:
      "Core cloud concepts across AWS and Azure: compute (EC2, VMs), storage (S3, Blob), serverless (Lambda, Functions), identity (IAM), and infrastructure-as-code with Terraform. Tasks involve deploying real cloud architectures, not just reading docs.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["AWS EC2", "S3 & IAM", "Serverless", "Azure Basics", "Terraform"],
    icon: "Cloud",
  },

  // ── Testing ───────────────────────────────────────────────────
  {
    id: "manual-testing",
    title: "Manual Testing",
    slug: "manual-testing",
    category: "Testing",
    description:
      "Structured manual software testing: writing test cases, test plans, and bug reports using industry-standard templates. Tasks cover functional, regression, exploratory, and UAT testing — with real-world web application scenarios used throughout.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Test Case Design", "Bug Reporting", "JIRA", "Exploratory Testing", "UAT"],
    icon: "ClipboardCheck",
  },
  {
    id: "automation-testing-java",
    title: "Automation Testing — Java",
    slug: "automation-testing-java",
    category: "Testing",
    description:
      "Automated UI and API testing using Selenium WebDriver with Java, TestNG, and Maven. Tasks build a complete test automation framework from scratch — including page object model, data-driven tests, and integration into a CI pipeline.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Selenium", "Java", "TestNG", "Maven", "CI/CD"],
    icon: "TestTube",
  },
  {
    id: "automation-testing-python",
    title: "Automation Testing — Python",
    slug: "automation-testing-python",
    category: "Testing",
    description:
      "End-to-end test automation with Python using Playwright and Pytest. Covers browser automation, API validation with requests, test fixtures, and running automated checks in GitHub Actions — the modern Python QA engineer's toolkit.",
    status: "available",
    weeklyTasks: 4,
    duration: "30 days",
    skills: ["Playwright", "Pytest", "Python", "API Testing", "GitHub Actions"],
    icon: "TestTube",
  },
];

// ── Filter tabs (in display order) ───────────────────────────
export const FILTER_TABS = [
  { label: "All", value: "All" },
  { label: "Programming", value: "Programming" },
  { label: "AI", value: "AI" },
  { label: "Development", value: "Development" },
  { label: "Visualization", value: "Visualization" },
  { label: "Security", value: "Security" },
  { label: "Testing", value: "Testing" },
] as const;

export type FilterTab = (typeof FILTER_TABS)[number]["value"];
