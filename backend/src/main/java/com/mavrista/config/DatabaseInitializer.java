package com.mavrista.config;

import com.mavrista.model.CompanyProfile;
import com.mavrista.model.InternshipBatch;
import com.mavrista.model.InternshipDomain;
import com.mavrista.model.InternshipProgramConfig;
import com.mavrista.model.ItServiceOffering;
import com.mavrista.model.Permission;
import com.mavrista.model.Project;
import com.mavrista.model.ProjectCategory;
import com.mavrista.model.Role;
import com.mavrista.model.RoleName;
import com.mavrista.model.TrainingModule;
import com.mavrista.model.User;
import com.mavrista.repository.CompanyProfileRepository;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.InternshipDomainRepository;
import com.mavrista.repository.InternshipProgramConfigRepository;
import com.mavrista.repository.ItServiceOfferingRepository;
import com.mavrista.repository.PermissionRepository;
import com.mavrista.repository.ProjectCategoryRepository;
import com.mavrista.repository.ProjectRepository;
import com.mavrista.repository.RoleRepository;
import com.mavrista.repository.TrainingModuleRepository;
import com.mavrista.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Component
public class DatabaseInitializer implements CommandLineRunner {
    private static final Logger logger = LoggerFactory.getLogger(DatabaseInitializer.class);

    @Value("${app.seed.dev-users:false}")
    private boolean seedDevUsers;

    @Value("${app.seed.super-admin-password:}")
    private String devAdminPassword;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PermissionRepository permissionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ItServiceOfferingRepository serviceOfferingRepository;

    @Autowired
    private InternshipDomainRepository domainRepository;

    @Autowired
    private TrainingModuleRepository trainingModuleRepository;

    @Autowired
    private InternshipBatchRepository batchRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectCategoryRepository projectCategoryRepository;

    @Autowired
    private CompanyProfileRepository companyProfileRepository;

    @Autowired
    private InternshipProgramConfigRepository internshipProgramConfigRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired(required = false)
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Override
    @Transactional
    public void run(String... args) {
        ensureNullableLegacyTaskColumns();
        Map<String, Permission> perms = seedPermissions();
        seedRolesAndPermissions(perms);
        syncStaticAdminAndTrainerAccounts();
        seedPublicCatalogDefaults();
    }

    private void ensureNullableLegacyTaskColumns() {
        if (jdbcTemplate == null) return;
        try {
            jdbcTemplate.execute("ALTER TABLE tasks MODIFY COLUMN project_id VARCHAR(36) NULL");
            jdbcTemplate.execute("ALTER TABLE tasks MODIFY COLUMN batch_id VARCHAR(36) NULL");
            jdbcTemplate.execute("ALTER TABLE task_submissions MODIFY COLUMN submission_url VARCHAR(500) NULL");
        } catch (Exception ex) {
            logger.debug("Skipping legacy column nullability patch: {}", ex.getMessage());
        }
    }

    private Map<String, Permission> seedPermissions() {
        Map<String, String> definitions = new LinkedHashMap<>();
        definitions.put("USER_MANAGE", "Create, update, assign roles, and archive platform users");
        definitions.put("SERVICE_MANAGE", "Manage corporate IT service offerings and client inquiries");
        definitions.put("DOMAIN_MANAGE", "Manage internship domains and course tracks");
        definitions.put("BATCH_MANAGE", "Create and manage internship cohorts and batches");
        definitions.put("APPLICATION_REVIEW", "Review, approve, reject, and onboard student applications");
        definitions.put("COLLEGE_MANAGE", "Manage partner colleges, TPO contacts, and college cohorts");
        definitions.put("PROJECT_MANAGE", "Create and assign internship projects and weekly tasks");
        definitions.put("TASK_REVIEW", "Evaluate student task submissions and give technical feedback");
        definitions.put("PAYMENT_MANAGE", "Track payments, invoices, and fee statuses");
        definitions.put("DOCUMENT_ISSUE", "Generate and revoke offer letters, ID cards, and certificates");
        definitions.put("ANALYTICS_VIEW", "View platform reports, KPIs, and exports");
        definitions.put("AUDIT_VIEW", "Inspect system security and audit logs");

        Map<String, Permission> saved = new LinkedHashMap<>();
        for (Map.Entry<String, String> entry : definitions.entrySet()) {
            Permission perm = permissionRepository.findByName(entry.getKey())
                    .orElseGet(() -> permissionRepository.save(new Permission(entry.getKey(), entry.getValue())));
            saved.put(entry.getKey(), perm);
        }
        return saved;
    }

    private void seedRolesAndPermissions(Map<String, Permission> perms) {
        assignRole(RoleName.ROLE_SUPER_ADMIN, perms.values().stream().toList());
        assignRole(RoleName.ROLE_ADMIN, List.of(
                perms.get("USER_MANAGE"), perms.get("SERVICE_MANAGE"), perms.get("DOMAIN_MANAGE"),
                perms.get("BATCH_MANAGE"), perms.get("APPLICATION_REVIEW"), perms.get("COLLEGE_MANAGE"),
                perms.get("PROJECT_MANAGE"), perms.get("DOCUMENT_ISSUE"), perms.get("ANALYTICS_VIEW")
        ));
        assignRole(RoleName.ROLE_TRAINER, List.of(
                perms.get("SERVICE_MANAGE"), perms.get("DOMAIN_MANAGE"), perms.get("BATCH_MANAGE"),
                perms.get("APPLICATION_REVIEW"), perms.get("COLLEGE_MANAGE"), perms.get("PROJECT_MANAGE"),
                perms.get("TASK_REVIEW"), perms.get("DOCUMENT_ISSUE"), perms.get("ANALYTICS_VIEW")
        ));
        assignRole(RoleName.ROLE_HR_MANAGER, List.of(
                perms.get("APPLICATION_REVIEW"), perms.get("DOCUMENT_ISSUE"), perms.get("ANALYTICS_VIEW")
        ));
        assignRole(RoleName.ROLE_INTERNSHIP_COORDINATOR, List.of(
                perms.get("DOMAIN_MANAGE"), perms.get("BATCH_MANAGE"),
                perms.get("APPLICATION_REVIEW"), perms.get("DOCUMENT_ISSUE")
        ));
        assignRole(RoleName.ROLE_PROJECT_MANAGER, List.of(
                perms.get("PROJECT_MANAGE"), perms.get("TASK_REVIEW")
        ));
        assignRole(RoleName.ROLE_TECHNICAL_REVIEWER, List.of(
                perms.get("TASK_REVIEW")
        ));
        assignRole(RoleName.ROLE_FINANCE_MANAGER, List.of(
                perms.get("PAYMENT_MANAGE"), perms.get("ANALYTICS_VIEW")
        ));
        assignRole(RoleName.ROLE_COLLEGE_ADMIN, List.of(
                perms.get("COLLEGE_MANAGE")
        ));
        assignRole(RoleName.ROLE_STUDENT, List.of());
    }

    private void assignRole(RoleName roleName, List<Permission> permissions) {
        Role role = roleRepository.findByName(roleName.name())
                .orElseGet(() -> new Role(roleName.name()));
        role.setPermissions(new HashSet<>(permissions));
        roleRepository.save(role);
    }

    private void seedPublicCatalogDefaults() {
        ensureService(
                "Website Development",
                "website-development",
                "Website Development",
                "Globe",
                "High-performance corporate websites, landing pages, and SEO-friendly brand portals.",
                "We engineer fast, accessible, responsive corporate websites tailored for lead conversion, CMS-driven updates, and modern search visibility.",
                "Businesses often rely on slow, rigid templates that fail on mobile screens, lack backend CMS control, and lose potential customer inquiries.",
                "Faster page load times and Core Web Vitals\nUnified light/dark responsive design\nDirect backend CMS and inquiry pipeline integration",
                "Responsive Multi-Device UI\nSEO Metadata & JSON-LD Schema\nCMS-Managed Content Sections\nContact & Consultation Capture",
                "Discovery & Wireframing|Align brand goals, sitemap, and target conversion flows.\nUI & Component Build|Implement responsive Tailwind and React/Next.js layouts.\nCMS & API Wiring|Connect pages to database endpoints and inquiry storage.\nQA & Launch|Verify accessibility, SEO tags, SSL, and production hosting.",
                "React,TypeScript,Tailwind CSS,Spring Boot,MySQL",
                "Responsive website, Admin CMS controls, SEO metadata setup, Inquiry form integration",
                "How long does a corporate website build take?|Typically 2–4 weeks depending on custom CMS and integration requirements.\nCan our team edit page content later?|Yes, key sections, statistics, and services are managed directly from the Admin CMS.",
                new BigDecimal("18000")
        );
        ensureService(
                "Web Application Development",
                "web-application-development",
                "Web Application Development",
                "Code2",
                "Full-stack portals, SaaS dashboards, and role-based web applications built for scale.",
                "Custom multi-role web applications with secure authentication, relational data modeling, and clean analytics workflows.",
                "Spreadsheets and disconnected tools create data silos, manual errors, and security risks as teams grow.",
                "Centralized role-based portals\nAutomated business rules and validations\nAudit trails and live reporting",
                "9-Role RBAC & JWT Auth\nSearchable & Paginated Data Tables\nMultipart Document Uploads\nStructured Error Handling",
                "Domain Modeling|Design normalized MySQL/PostgreSQL entities and access policies.\nAPI & Auth Layer|Implement stateless JWT + refresh-token security and validations.\nPortal UI Build|Create reusable forms, tables, and role dashboards.\nVerification & Release|Automated tests, load checks, and staged deployment.",
                "React,TypeScript,Java Spring Boot,MySQL,Tailwind CSS",
                "Full-stack web app, Role-based dashboards, REST APIs, Automated test suite",
                "Do you build both frontend and backend?|Yes, we deliver the complete UI, backend APIs, and database schema together.\nIs role-based access enforced on the server?|Yes, every endpoint enforces permissions via backend security guards.",
                new BigDecimal("35000")
        );
        ensureService(
                "Mobile Application Development",
                "mobile-application-development",
                "Mobile Application Development",
                "Smartphone",
                "Android and cross-platform mobile apps integrated seamlessly with cloud REST APIs.",
                "Responsive Android and hybrid mobile applications supporting native file uploads, offline retry UX, and synchronized web-mobile workflows.",
                "Desktop-only portals exclude mobile-first users and students who rely primarily on Android devices.",
                "Native Android packaging with responsive parity\nNative file-picker & document upload bridge\nShared backend APIs across web and mobile",
                "Android Studio Java Build\nWebView & Native Bridge\nEnvironment BuildConfig Profiles\nPush/Notification Readiness",
                "UX Alignment|Adapt key flows for touchscreens and mobile viewports.\nAndroid Integration|Configure permissions, file chooser bridge, and BuildConfig URLs.\nAPI Sync|Verify JWT auth and multipart uploads over mobile networks.\nAPK/AAB Packaging|Signed debug and release builds ready for distribution.",
                "Android Java,WebView,React,REST APIs,JWT",
                "Signed APK/AAB build, Native file upload support, Environment configs",
                "Can one backend serve both web and Android?|Yes, both clients consume the exact same Spring Boot REST APIs.",
                new BigDecimal("30000")
        );
        ensureService(
                "Enterprise Software Development",
                "enterprise-software-development",
                "Enterprise Software Development",
                "Layers",
                "Custom ERP, CRM, campus portals, and workflow automation systems for organizations.",
                "Tailored internal software suites unifying student management, HR onboarding, finance tracking, and audit reporting.",
                "Off-the-shelf SaaS rarely fits institution-specific approvals, document formats, and multi-department permissions.",
                "Workflows matched to your exact operations\nZero per-seat SaaS lock-in\nFull auditability and data ownership",
                "Multi-Department RBAC\nDocument & Certificate Generation\nApproval & Onboarding Pipelines\nAudit Logs & Exports",
                "Process Mapping|Document roles, approval states, and compliance rules.\nCore Architecture|Build modular domain services and audit trails.\nPortal Rollout|Deliver role-specific admin, HR, finance, and partner views.\nTraining & Handover|Documentation and staff onboarding.",
                "Java Spring Boot,MySQL,React,TypeScript,Docker",
                "Custom enterprise platform, Audit logs, Document templates, Admin portal",
                "Can existing data be imported?|Yes, we build structured migration scripts for CSV/MySQL datasets.",
                new BigDecimal("45000")
        );
        ensureService(
                "API Development",
                "api-development",
                "API Development",
                "Webhook",
                "Secure RESTful APIs, webhook pipelines, and payment/email third-party integrations.",
                "Cleanly documented, rate-limited backend APIs connecting web apps, mobile clients, payment gateways, and external webhooks.",
                "Fragile ad-hoc endpoints leak errors, fail under burst traffic, and break client integrations.",
                "Strict DTO input validation\nRate limiting and JWT refresh rotation\nReliable async webhooks and email hooks",
                "RESTful Resource Endpoints\nJWT + Refresh Token Rotation\nRate Limiting & Security Headers\nRazorpay / Resend / Sheets Sync",
                "Contract Design|Define DTO schemas, pagination, and HTTP error contracts.\nSecurity & Validation|Enforce Jakarta validation and role permissions.\nIntegration|Connect webhooks, payment signatures, and async jobs.\nAPI Testing|MockMvc security and validation verification.",
                "Spring Boot,Java 21,Spring Security,REST,JWT",
                "REST API suite, Validation & global error handler, Integration tests",
                "Do your APIs support pagination and filtering?|Yes, standard PageResponse payloads with search, sort, and filters.",
                new BigDecimal("15000")
        );
        ensureService(
                "Database Design",
                "database-design",
                "Database Design",
                "Database",
                "Normalized relational schemas, query optimization, indexing, and safe migrations.",
                "Well-structured MySQL and PostgreSQL database architectures built for referential integrity, fast reporting, and clean backups.",
                "Unindexed tables and missing foreign keys cause slow queries, orphaned records, and painful refactoring.",
                "Referential integrity with proper foreign keys\nIndexed search and audit columns\nClean migration & backup practices",
                "ER Schema Architecture\nComposite & Lookup Indexing\nJPA / SQL Optimization\nBackup & Restore Readiness",
                "Data Audit|Analyze entities, cardinality, and query patterns.\nSchema Modeling|Design normalized tables with constraints and timestamps.\nIndexing & Tuning|Optimize joins, pagination counts, and slow queries.\nVerification|Validate constraints and backup/restore scripts.",
                "MySQL,PostgreSQL,Hibernate JPA,SQL",
                "Normalized ERD & schema, Indexed queries, Seed & backup plan",
                "Can you refactor an existing schema safely?|Yes, we design backward-compatible migrations without losing records.",
                new BigDecimal("12000")
        );
        ensureService(
                "Cloud Solutions",
                "cloud-solutions",
                "Cloud Solutions",
                "Cloud",
                "Cloud infrastructure setup, object storage (S3/Cloudinary), and scalable hosting.",
                "Reliable cloud provisioning for applications, media storage, managed databases, and environment secret management.",
                "Local-only configurations and hardcoded credentials create downtime and security exposure in production.",
                "Environment-isolated secret management\nManaged file storage & CDN delivery\nHigh-availability database hosting",
                "AWS / Cloud Compute Setup\nS3 / Cloudinary Media Buckets\nManaged MySQL / Postgres\nHTTPS & Domain Routing",
                "Topology Plan|Size compute, database, and object storage.\nProvisioning|Configure VPC/firewall rules, SSL, and env variables.\nStorage Integration|Connect secure file uploads and signed/public media.\nLoad Check|Verify failover, health checks, and alerts.",
                "AWS,Cloudinary,Linux,Nginx,SSL",
                "Cloud environment, Object storage setup, Env secret configuration",
                "Do you manage secrets via environment variables?|Yes, zero hardcoded production secrets in repositories.",
                new BigDecimal("14000")
        );
        ensureService(
                "Deployment and Maintenance",
                "deployment-and-maintenance",
                "Deployment and Maintenance",
                "Server",
                "Automated CI/CD pipelines, Docker containerization, zero-downtime releases, and patching.",
                "Repeatable build and deployment pipelines with automated tests, dependency updates, and health monitoring.",
                "Manual FTP/JAR uploads lead to broken releases, configuration drift, and difficult rollbacks.",
                "Automated build & test gates before deploy\nContainerized parity across dev and prod\nScheduled backups and fast rollbacks",
                "Docker & Compose Config\nCI/CD Build Pipelines\nAutomated DB Backups\nLog & Uptime Monitoring",
                "Containerization|Package frontend and Spring Boot backend cleanly.\nPipeline Setup|Automate test, build, and artifact checks.\nMonitoring|Wire structured logging and health endpoints.\nOngoing Care|Apply security patches and dependency upgrades.",
                "Docker,GitHub Actions,Linux,Nginx,Maven",
                "CI/CD pipeline, Dockerfiles, Monitoring & backup runbook",
                "Can you deploy to our existing VPS or cloud account?|Yes, we set up reproducible pipelines on your preferred host.",
                new BigDecimal("12000")
        );
        ensureService(
                "Technical Support",
                "technical-support",
                "Technical Support",
                "Headphones",
                "Dedicated engineering support, bug resolution, security audits, and SLA maintenance.",
                "Responsive post-launch technical support covering incident triage, performance tuning, and incremental feature updates.",
                "Launching software without dedicated maintainers leaves teams stuck when dependencies or business needs change.",
                "Predictable SLA response windows\nProactive security & dependency updates\nContinuous performance & UX improvements",
                "Bug Triage & Hotfixes\nSecurity & Auth Audits\nDatabase Performance Tuning\nMonthly Enhancement Hours",
                "Onboarding Audit|Review codebase, logs, and backup health.\nSupport Channel|Establish prioritized issue tracking.\nResolution|Ship tested fixes with regression checks.\nMonthly Report|Summarize uptime, fixes, and recommendations.",
                "Spring Boot,React,TypeScript,MySQL,Monitoring",
                "Support SLA, Security patching, Monthly health summary",
                "What response time do you offer?|Standard business-day acknowledgment within 24 hours and critical triage priority.",
                new BigDecimal("8000")
        );

        ensureProgram("Java Development", "java", "Java Development",
                "Core Java, OOP, collections, generics, and enterprise coding foundations.",
                "Build enterprise-grade Java applications starting from object-oriented fundamentals through collections, exception handling, file I/O, and clean design patterns.",
                "Beginner to Intermediate", "Java 17+,OOP,Collections,Generics,Maven", BigDecimal.ZERO);
        ensureProgram("Full Stack Java", "full-stack-java", "Full Stack Java",
                "End-to-end Spring Boot REST APIs, React TypeScript UI, and MySQL database engineering.",
                "Master full-stack application delivery by combining Spring Boot microservices, Spring Security JWT authentication, MySQL schemas, and modern React TypeScript frontends.",
                "Intermediate", "Java,Spring Boot,React,TypeScript,MySQL", BigDecimal.ZERO);
        ensureProgram("Python Development", "python", "Python Development",
                "Python scripting, OOP, automation pipelines, and REST API clients.",
                "Develop production Python skills covering modular OOP, file processing, web API integration, and automated data workflows.",
                "Beginner", "Python 3.x,OOP,REST APIs,Automation", BigDecimal.ZERO);
        ensureProgram("Web Development", "web-development", "Web Development",
                "Modern responsive HTML5, CSS3, Tailwind CSS, JavaScript, and TypeScript websites.",
                "Design and ship accessible, responsive web interfaces with semantic HTML, modern CSS/Tailwind layouts, and clean browser APIs.",
                "Beginner", "HTML5,CSS3,JavaScript,TypeScript,Tailwind CSS", BigDecimal.ZERO);
        ensureProgram("React Development", "react-development", "React Development",
                "Component architecture, hooks, state management, forms, and API integration in React.",
                "Build interactive single-page web applications using React 19, TypeScript, React Router, form validation, and REST API integration.",
                "Beginner to Intermediate", "React,TypeScript,Tailwind CSS,REST APIs", BigDecimal.ZERO);
        ensureProgram("Data Science", "data-science", "Data Science",
                "Exploratory data analysis, visualization, statistics, and predictive modeling.",
                "Work through real-world datasets using Pandas, NumPy, visualization libraries, and reproducible analytical notebooks.",
                "Beginner to Intermediate", "Python,Pandas,NumPy,SQL,Matplotlib", BigDecimal.ZERO);
        ensureProgram("Artificial Intelligence", "artificial-intelligence", "Artificial Intelligence",
                "LLM workflows, prompt engineering, RAG patterns, and intelligent agents.",
                "Learn practical applied AI engineering including structured prompting, tool calling, evaluation harnesses, and AI-powered backend integrations.",
                "Intermediate", "Python,LLMs,Prompt Engineering,APIs", BigDecimal.ZERO);
        ensureProgram("Machine Learning", "machine-learning", "Machine Learning",
                "Supervised & unsupervised learning, feature engineering, and model evaluation.",
                "Implement end-to-end machine learning pipelines from data cleaning and cross-validation to hyperparameter tuning and error analysis.",
                "Intermediate", "Python,Scikit-learn,Pandas,NumPy", BigDecimal.ZERO);
        ensureProgram("Mobile Development", "mobile-development", "Mobile Development",
                "Android Java mobile engineering, layouts, networking, and WebView/REST integration.",
                "Build native Android Java apps in Android Studio connected to RESTful backends with file uploads and clean responsive screens.",
                "Beginner to Intermediate", "Android Studio,Java,XML,Retrofit,REST", BigDecimal.ZERO);
        ensureProgram("UI/UX Design", "ui-ux-design", "UI/UX Design",
                "User research, wireframing, Figma design systems, and interactive prototyping.",
                "Craft usable product interfaces from user flows and component libraries to high-fidelity responsive prototypes in Figma.",
                "Beginner", "Figma,Design Systems,Wireframing,Prototyping", BigDecimal.ZERO);

        ensureProjectCategory("Web Development", "web-development", "Responsive websites, SEO-ready corporate portals, and accessible UI engineering.", 1);
        ensureProjectCategory("Full Stack Development", "full-stack-development", "End-to-end React/TypeScript frontends integrated with RESTful backend APIs and SQL databases.", 2);
        ensureProjectCategory("Java Applications", "java-applications", "Spring Boot microservices, security systems, and modular Java business backends.", 3);
        ensureProjectCategory("Python Applications", "python-applications", "Automation scripts, analytics services, and API integrations built in Python.", 4);
        ensureProjectCategory("AI and Machine Learning", "ai-and-machine-learning", "Applied machine learning pipelines, predictive scoring, and LLM workflow engines.", 5);
        ensureProjectCategory("Mobile Applications", "mobile-applications", "Android Java applications and mobile-first companion portals with REST integration.", 6);
        ensureProjectCategory("Database Systems", "database-systems", "Normalized relational schemas, query optimization, indexing, and audit reporting.", 7);
        ensureProjectCategory("Enterprise Applications", "enterprise-applications", "Multi-role internal portals, ERP workflows, and document/certificate automation platforms.", 8);

        ensureShowcaseProject(
                "Campus & Internship Management Suite",
                "campus-internship-management-suite",
                "Enterprise Applications",
                "Centralized multi-role portal managing student onboarding, batch tracking, task evaluations, and verifiable certificates.",
                "React,TypeScript,Spring Boot,MySQL,Tailwind CSS",
                "ADVANCED",
                "COMPLETED",
                true,
                "A full-scale multi-role operations platform uniting public corporate workflows, student internship applications, coordinator batch capacity controls, reviewer task evaluation, and certificate verification.",
                "Training organizations and colleges commonly juggle spreadsheets, static forms, and manual PDF certificates, resulting in duplicate entries, missed deadlines, and unverifiable student records.",
                "Centralize student onboarding, batch assignment, and task evaluation in one database\nEnforce 9-role RBAC permissions across all backend endpoints\nEliminate manual credential verification with unique tamper-evident IDs",
                "9-Role RBAC & JWT Refresh Rotation\nAutomated Batch Capacity & Enrollment Controls\nTask Rubric Evaluation & Submission Feedback\nAudit Logs & Verifiable Credential Generation",
                "Identity & RBAC Module|Role and permission enforcement with stateless JWT access tokens and rotated SHA-256 refresh tokens.\nCohort & Domain Engine|Structured training tracks, syllabi, seat limits, and student enrollment workflows.\nEvaluation & Credential Service|Task scoring rubrics, completion eligibility checks, and verifiable document records.",
                "React 19 SPA + Tailwind CSS frontend communicates over REST JSON with a layered Spring Boot 3.3 backend backed by MySQL 8 and Hibernate JPA with audit logging.",
                "Design normalized multi-entity relational schemas in JPA/MySQL\nImplement defense-in-depth RBAC security with Spring Security\nBuild reusable searchable, paginated portal tables in TypeScript",
                "1. Review domain entities (User, Role, Permission, InternshipDomain, InternshipBatch).\n2. Configure environment variables for MySQL and JWT signing keys.\n3. Run automated MockMvc RBAC security tests before staging deployment."
        );
        ensureShowcaseProject(
                "AI Workflow & Lead Automation Engine",
                "ai-workflow-lead-automation-engine",
                "AI and Machine Learning",
                "Automated client inquiry classification, webhook synchronization, and real-time analytics reporting system.",
                "Python,Spring Boot,REST APIs,Docker",
                "ADVANCED",
                "COMPLETED",
                true,
                "An intelligent triage and automation service that categorizes inbound service inquiries, assigns priority metadata, notifies internal teams asynchronously, and pushes sanitized lead telemetry.",
                "Growing technical teams waste hours manually reading unstructured contact messages, routing inquiries to the right engineering lead, and keeping internal trackers synchronized.",
                "Automatically classify inbound inquiries by technical service domain\nDecouple external webhook retries from user-facing form submissions\nSurface inquiry funnel metrics without exposing raw customer PII in logs",
                "Deterministic Inquiry Numbering (INQ-YYYYMMDD-XXXX)\nAsynchronous Webhook & Email Notification Hooks\nRole-Based Staff Assignment & 7-Stage Status Pipeline\nStructured Audit & Error Handling",
                "Ingestion & Validation Layer|Strict DTO validation and rate limiting on public inquiry endpoints.\nAsync Dispatch Pipeline|Non-blocking webhook and transactional email dispatchers.\nTriage Dashboard|Admin filters by service category, status, and assigned engineer.",
                "Spring Boot async executor services paired with Python classification workers and REST webhook queues, containerized for predictable deployment.",
                "Build non-blocking asynchronous notification pipelines in Spring Boot\nImplement idempotent webhook synchronization and failure logging\nDesign clean state machines for multi-stage inquiry tracking",
                "1. Configure optional webhook and email API secrets via environment variables.\n2. Verify inquiry payload schema validation rules.\n3. Test state transitions across NEW -> CONTACTED -> QUOTATION_SENT -> APPROVED."
        );
        ensureShowcaseProject(
                "Cross-Platform Student Companion App",
                "cross-platform-student-companion-app",
                "Mobile Applications",
                "Android mobile application integrated with secure JWT authentication, native file uploads, and responsive dashboards.",
                "Android Java,WebView,Spring Security,JWT",
                "INTERMEDIATE",
                "COMPLETED",
                true,
                "An Android Studio Java companion application enabling students to browse programs, complete onboarding profiles, upload resumes/screenshots natively from Android storage, and check task progress.",
                "Undergraduate applicants predominantly access portals on Android phones where desktop layouts break and file-upload inputs require explicit Android WebChromeClient and permission handling.",
                "Deliver full mobile parity with the web portal in Android Java\nEnable seamless native Android file picker support for PDF resumes and images\nSupport local emulator and production environment switching via BuildConfig",
                "Android WebView with Native File Chooser Bridge\nBuildConfig Debug (10.0.2.2) & Release URL Switching\nHardware Back Navigation & Swipe Refresh\nResponsive Light/Dark Mobile Parity",
                "WebView Shell & Bridge|MainActivity lifecycle, WebSettings DOM storage, and WebChromeClient file picker callback.\nNetwork & Security Config|Cleartext local dev rules isolated cleanly from production HTTPS configs.\nShared Backend API Integration|Same REST endpoints and JWT session handling across web and mobile.",
                "Native Android Java shell wrapping responsive React views via WebView with clean BuildConfig URL injection and shared Spring Boot REST APIs.",
                "Configure Android WebChromeClient onShowFileChooser cleanly\nHandle ActivityResultLauncher permissions across modern Android API levels\nVerify cross-origin rules between Android emulator and local backend servers",
                "1. Open the android/ project in Android Studio.\n2. Ensure backend CORS allows 10.0.2.2:5173 for emulator testing.\n3. Build debug APK and test file upload picker on Android API 33+."
        );
        ensureShowcaseProject(
                "Responsive Corporate Brand & CMS Portal",
                "responsive-corporate-brand-cms-portal",
                "Web Development",
                "SEO-structured corporate website with dynamic CMS statistics, consent-gated testimonials, and accessible dark/light theming.",
                "React,TypeScript,Tailwind CSS,Spring Boot",
                "BEGINNER",
                "COMPLETED",
                false,
                "A fast, accessible corporate website architecture where administrators manage published stats, company mission/vision, leadership profiles, and client testimonials directly from a secured CMS.",
                "Static marketing sites require developer deployments for simple copy updates and frequently display unverified placeholder numbers or inaccessible color contrasts.",
                "Move all dynamic homepage and About Us blocks into a relational CMS\nEnforce consent checks before any testimonial can be published publicly\nGuarantee WCAG-friendly light and dark theme contrast across breakpoints",
                "Semantic HTML5 & JSON-LD Organization Metadata\nAdmin-Managed Company Profile, Stats & Team Bios\nConsent-Gated Testimonial Publishing Workflow\nUnified Light & Dark Design Tokens",
                "Public Content API|Read-only cached CMS endpoints serving active services, stats, and team profiles.\nAdmin CMS Workspace|Tabbed management interface with form validation and image uploads.\nDesign Token System|CSS custom properties and reusable Card/Modal/Badge primitives.",
                "React Router v7 SPA bundled with Vite, styled with Tailwind CSS v4 tokens and powered by Spring Boot REST endpoints.",
                "Structure accessible semantic React pages with Helmet SEO metadata\nDesign reusable UI primitives without CSS duplication\nEnforce backend consent validation rules in CMS services",
                "1. Seed default CompanyProfile and TeamMember entities cleanly on startup.\n2. Configure theme tokens in src/app/globals.css.\n3. Manage content securely through /portal/cms."
        );
        ensureShowcaseProject(
                "Full-Stack Training & Cohort Enrollment Hub",
                "full-stack-training-cohort-enrollment-hub",
                "Full Stack Development",
                "Dynamic course catalog, multi-module syllabus builder, batch seat tracker, and student program enrollment pipeline.",
                "React,TypeScript,Java,Spring Boot,MySQL",
                "INTERMEDIATE",
                "ACTIVE",
                false,
                "An integrated full-stack training management system allowing administrators to publish structured technical programs, configure modular syllabi, manage batch seat capacities, and review student enrollments.",
                "Disconnected landing pages and static forms cannot track batch seat availability, syllabus revisions, or whether enrollment windows are currently open or closed.",
                "Serve all program cards, syllabi, and batch schedules dynamically from MySQL\nEnforce seat capacity and enrollment-open checks inside database transactions\nProvide students a single-click application flow linked to their authenticated profile",
                "Dynamic Program Catalog & Slug Detail Pages (/programs/:slug)\nOrdered Module & Syllabus Builder\nTransactional Batch Seat Counters\nAdmin Enrollment Open/Close Controls",
                "Catalog & Syllabus Engine|Hierarchical InternshipDomain -> TrainingModule -> InternshipBatch schema.\nEnrollment Service|Transactional capacity check preventing duplicate or over-capacity enrollments.\nAdmin Batch Controls|Create cohorts, adjust seat caps, and toggle availability instantly.",
                "Full-stack React TypeScript + Spring Boot JPA architecture using optimistic/transactional seat verification in MySQL.",
                "Model one-to-many ordered module relationships cleanly in JPA\nPrevent race conditions and duplicate applications at the service layer\nBuild synchronized public detail pages and admin management tabs",
                "1. Inspect InternshipDomain, TrainingModule, and InternshipBatch entity relations.\n2. Create a cohort batch with maxSeats and status = OPEN.\n3. Verify transactional enrollment updates seat counts accurately."
        );
        ensureShowcaseProject(
                "Spring Security RBAC & Audit Framework",
                "spring-security-rbac-audit-framework",
                "Java Applications",
                "Production-oriented Java security foundation featuring 9 granular roles, permission authorities, JWT rotation, and audit trails.",
                "Java 21,Spring Boot,Spring Security,JWT,MySQL",
                "ADVANCED",
                "COMPLETED",
                false,
                "A reusable Java security module providing granular authority-based endpoint guards, SHA-256 hashed refresh token rotation, IP-scoped auth rate limiting, and immutable audit logging.",
                "Course and enterprise Java demos often rely solely on frontend route hiding and long-lived static JWTs without revocation, permission granularity, or audit visibility.",
                "Enforce fine-grained PERM_* authorities alongside 9 ROLE_* definitions on the server\nRotate refresh tokens with SHA-256 hashing and reuse detection\nRecord sensitive state-changing actions in a structured audit_logs table",
                "JWT Access + Rotated Refresh Token Flow\nIn-Memory Sliding Rate Limit Filter for /api/auth/**\nCentralized GlobalExceptionHandler JSON Contracts\nAutomated MockMvc @WithMockUser Security Tests",
                "Authentication Filter Chain|JWT parsing, SecurityContext population, and strict CORS + security headers.\nAuthority Mapping|UserDetailsImpl expanding role permissions into Spring GrantedAuthorities.\nAudit Service|Consistent actor email, roles, entity ID, and client IP capture.",
                "Spring Security 6 stateless filter chain paired with JPA Role/Permission join tables and Spring AOP @PreAuthorize guards.",
                "Configure stateless Spring Security filters without session leakage\nWrite targeted @WebMvcTest security specs verifying 401/403 behavior\nDesign clean token refresh rotation patterns",
                "1. Configure JWT_SECRET via backend/.env (minimum 32 bytes).\n2. Review SecurityConfig filter order and CORS origins.\n3. Run mvn test to execute MockMvc RBAC verification suites."
        );
        ensureShowcaseProject(
                "Automated Telemetry & CSV Processing Pipeline",
                "automated-telemetry-csv-processing-pipeline",
                "Python Applications",
                "Modular Python data ingestion, schema validation, and scheduled summary export utility for operational reporting.",
                "Python 3,FastAPI,Pandas,REST APIs,SQL",
                "INTERMEDIATE",
                "COMPLETED",
                false,
                "A clean Python utility pipeline that ingests exported operational logs, validates column integrity, normalizes timestamps, and generates structured summary datasets for management review.",
                "Ad-hoc scripts often break silently on malformed CSV rows, timezone mismatches, and missing schema validations during batch reporting.",
                "Validate incoming tabular exports against explicit schema contracts\nProduce reproducible daily and weekly aggregation summaries\nEliminate silent data drops with clear row-level quarantine reports",
                "Strict Column Schema & Type Validation\nTimezone-Normalized Date Grouping\nQuarantine Report for Malformed Rows\nCLI & REST Integration Support",
                "Validation Stage|Checks required headers, data formats, and value bounds before processing.\nAggregation Engine|Computes domain, status, and cohort completion metrics deterministically.\nExport Adapter|Outputs clean JSON and CSV summaries ready for dashboards.",
                "Modular Python package separating schema validators, transformation pipelines, and storage adapters with unit-tested edge cases.",
                "Structure maintainable Python modules with type hints and clear error contracts\nHandle encoding and timezone edge cases in CSV/JSON pipelines\nSeparate validation logic cleanly from I/O adapters",
                "1. Install Python dependencies inside an isolated virtual environment.\n2. Run the sample validator against test fixtures.\n3. Inspect generated summary and quarantine outputs."
        );
        ensureShowcaseProject(
                "Normalized Academic & Inquiry Relational Store",
                "normalized-academic-inquiry-relational-store",
                "Database Systems",
                "High-integrity MySQL database schema design featuring composite indexing, soft-archive patterns, and migration discipline.",
                "MySQL 8,Hibernate JPA,SQL,Indexing",
                "INTERMEDIATE",
                "COMPLETED",
                false,
                "A relational database reference architecture modeling users, roles, student profiles, project deliverables, inquiries, and audit records with strict foreign-key integrity.",
                "Unstructured single-table schemas and hard deletes break historical reporting, create orphan records, and slow down search/filter queries as tables grow.",
                "Maintain strict third-normal-form entity boundaries and foreign-key constraints\nUse consistent archived flags instead of destructive deletes on linked records\nDesign lookup indexes aligned with high-frequency dashboard filter queries",
                "Normalized Multi-Tenant-Ready Entity Relationships\nSoft-Archive Pattern Preserving Audit History\nIndexed Inquiry Numbers & Unique Slugs\nDeterministic Seed & Idempotent Backfill Logic",
                "Identity & Access Schema|users, roles, permissions, role_permissions, and refresh_tokens.\nCatalog & Operations Schema|it_services, service_inquiries, internship_domains, projects, task_items.\nGovernance & Audit Schema|audit_logs, notifications, and issued_documents.",
                "MySQL 8 InnoDB tables managed via Spring Data JPA repositories with indexed lookup columns and @PrePersist/@PreUpdate timestamps.",
                "Model complex many-to-many and one-to-many JPA relationships without N+1 pitfalls\nWrite idempotent seed/backfill routines safe across restarts\nProtect referential integrity during archive vs permanent delete flows",
                "1. Review entity constraints in backend/src/main/java/com/mavrista/model.\n2. Verify MySQL connection settings in backend/.env.\n3. Inspect Hibernate-generated indexes and foreign keys in mavrista_db."
        );

        if (companyProfileRepository.findById("default").isEmpty()) {
            CompanyProfile cp = new CompanyProfile();
            cp.setId("default");
            cp.setCompanyName("Mavrista Technologies");
            cp.setHeroTitle("Engineering Reliable Software & Empowering Future Technologists");
            cp.setHeroSubtitle("An MSME-registered and Startup India (DPIIT) recognized technology studio delivering modern web, mobile, API, and cloud solutions alongside structured technical internships.");
            cp.setOverview("Mavrista Technologies bridges real-world software delivery and practical developer education. We partner with organizations to build maintainable digital platforms while giving undergraduate students honest, structured, mentor-reviewed engineering experience.");
            cp.setMission("To deliver dependable, scalable software systems for businesses and democratize practical technical internships with transparent evaluation, real project work, and verifiable credentials.");
            cp.setVision("To become a trusted engineering partner for growing enterprises and a benchmark career launchpad where every student graduates with genuine production skills.");
            cp.setCoreValues("Skills Over Signaling|Every deliverable is evaluated on real engineering quality.\nHonesty & Verification|Registrations, certificates, and published figures remain transparent and verifiable.\nStructured Execution|Clear weekly milestones, rubrics, and documented workflows.\nContinuous Learning|Practical mentorship across modern frontend, backend, cloud, and AI stacks.");
            cp.setWhatWeDo("We operate two integrated tracks: full-cycle custom IT software engineering for startups and SMEs, and structured 1, 2, and 3-month technical training & internship programs.");
            cp.setItServicesSummary("From corporate web platforms and Android apps to REST APIs, cloud deployments, and ongoing technical support, our engineering team delivers production-ready systems.");
            cp.setSoftwareTrainingSummary("Hands-on tracks in Full-Stack Development, Java, Python, AI/ML, and Web Development with weekly tasks, mentor feedback, and verifiable completion certificates.");
            cp.setMethodologySummary("Agile, iterative execution: Discovery & Architecture -> Modular Implementation -> Automated Testing & Code Review -> Cloud Deployment & Monitoring.");
            cp.setWhyChooseUsSummary("Practical engineering approach, modern TypeScript/Java/Python stack, transparent governance, and measurable client & learner outcomes.");
            cp.setLocation("Chennai, Tamil Nadu, India");
            cp.setContactEmail("mavristatechnologies@gmail.com");
            companyProfileRepository.save(cp);
        }

        if (internshipProgramConfigRepository.findById("default").isEmpty()) {
            InternshipProgramConfig cfg = new InternshipProgramConfig();
            cfg.setId("default");
            cfg.setHeroTitle("Mavrista Structured Technical Internship Program");
            cfg.setHeroDescription("Practical 1, 2, and 3-month remote internship tracks with weekly task assignments, rubric-based mentor evaluation, and verifiable completion documentation.");
            cfg.setDurationSummary("1 Month (4 tasks), 2 Months (6 tasks), or 3 Months (6 tasks + Capstone Project) — plus a 5-day final submission grace period.");
            cfg.setWorkMode("Remote / Online (Self-Paced weekly deliverables with asynchronous mentor reviews)");
            cfg.setEligibility("Undergraduate & Postgraduate students across engineering, computer applications, and technology streams.");
            cfg.setRequirements("Personal laptop with internet access, GitHub account, LinkedIn profile, and commitment to weekly task deadlines.");
            cfg.setFeesNote("Applying and completing internship tasks is free. Optional administrative/certificate processing fees apply only where explicitly configured for a program.");
            cfg.setExpectations("Students are expected to write original code, submit weekly deliverables on time, incorporate mentor feedback, and uphold academic integrity.");
            cfg.setCompletionCriteria("Complete all assigned weekly tasks (and capstone for 3-month tracks) meeting published rubric thresholds within the track window or 5-day grace period.");
            cfg.setWhatStudentsReceive(
                    "Assigned practical tasks\n" +
                    "Project resources\n" +
                    "Submission access\n" +
                    "Evaluation feedback\n" +
                    "Progress tracking\n" +
                    "Eligible completion documents"
            );
            cfg.setFaqs(
                    "Does this internship guarantee a job placement?|No. Mavrista internships focus on practical skill building, real tasks, and portfolio evidence — we do not make false job guarantees.\n" +
                    "How are weekly tasks evaluated?|Submitted repositories and deliverables are reviewed against published grading rubrics by domain reviewers within 48 hours.\n" +
                    "Can I use this for college internship credits?|Yes, subject to your college department or TPO guidelines — you receive offer letters and verifiable completion certificates."
            );
            cfg.setApplicationsOpen(true);
            internshipProgramConfigRepository.save(cfg);
        }
    }

    private void ensureService(
            String title,
            String slug,
            String category,
            String iconName,
            String summary,
            String description,
            String problemStatement,
            String benefits,
            String features,
            String processSteps,
            String technologies,
            String deliverables,
            String faqs,
            BigDecimal price) {
        ItServiceOffering s = serviceOfferingRepository.findBySlug(slug).orElseGet(ItServiceOffering::new);
        if (s.getId() != null && s.getProblemStatement() != null) {
            return;
        }
        s.setTitle(title);
        s.setSlug(slug);
        s.setCategory(category);
        s.setIconName(iconName);
        s.setSummary(summary);
        s.setDescription(description);
        s.setProblemStatement(problemStatement);
        s.setBenefits(benefits);
        s.setFeatures(features);
        s.setProcessSteps(processSteps);
        s.setTechnologies(technologies);
        s.setDeliverables(deliverables);
        s.setFaqs(faqs);
        s.setStartingPriceInr(price);
        serviceOfferingRepository.save(s);
    }

    private void ensureProgram(
            String title,
            String slug,
            String category,
            String shortDesc,
            String description,
            String skillLevel,
            String skills,
            BigDecimal feeInr) {
        InternshipDomain d = domainRepository.findBySlug(slug).orElseGet(InternshipDomain::new);
        boolean isNew = d.getId() == null;
        if (!isNew && d.getLearningObjectives() != null) {
            return;
        }
        d.setTitle(title);
        d.setSlug(slug);
        d.setCategory(category);
        d.setShortDescription(shortDesc);
        d.setDescription(description);
        d.setSkillLevel(skillLevel);
        d.setDeliveryMethod("Online / Self-Paced + Mentor Reviews");
        d.setEligibility("UG / PG Students & Fresh Graduates");
        d.setRequirements("Laptop with internet access, GitHub account, and willingness to complete weekly tasks.");
        d.setLearningObjectives(
                "Understand core industry architecture and best practices in " + title + "\n" +
                "Build and submit weekly hands-on tasks evaluated against grading rubrics\n" +
                "Deliver a portfolio-ready capstone project with clean documentation"
        );
        d.setSyllabusTopics(
                "Week 1: Foundations, Tooling & Environment Setup\n" +
                "Week 2: Core Implementation & Mini-Project 1\n" +
                "Week 3: Advanced Architecture, APIs & Mini-Project 2\n" +
                "Week 4: Optimization, Testing & Final Capstone (+5-day grace period)"
        );
        d.setSkills(skills);
        d.setProjectsSummary(
                title + " Starter Application|Build a structured foundational solution following rubric standards.\n" +
                title + " Capstone System|Deliver an end-to-end production-style project with documentation."
        );
        d.setFaqs(
                "Is there any application fee?|Internship participation is free; optional administrative/certification fees apply only if configured.\n" +
                "What durations are available?|You can choose between 1 Month, 2 Months, or 3 Months tracks."
        );
        d.setDurationOptions("1 Month,2 Months,3 Months");
        d.setFeeInr(feeInr);
        d.setEnrollmentOpen(true);
        d.setActive(true);
        InternshipDomain saved = domainRepository.save(d);

        if (trainingModuleRepository.findByDomainIdAndArchivedFalseOrderByModuleOrderAscCreatedAtAsc(saved.getId()).isEmpty()) {
            seedModule(saved, 1, "Foundations & Architecture", "Week 1", "Environment setup, Core principles, Baseline assessment");
            seedModule(saved, 2, "Hands-On Implementation", "Week 2", "Modular coding, Data structures, Task 1 deliverable");
            seedModule(saved, 3, "Integration & Best Practices", "Week 3", "API/Database integration, Error handling, Task 2 deliverable");
            seedModule(saved, 4, "Testing & Capstone Delivery", "Week 4", "Code review, Documentation, Final submission");
        }

        if (batchRepository.findByDomainIdAndArchivedFalseOrderByStartDateAsc(saved.getId()).isEmpty()) {
            InternshipBatch batch = new InternshipBatch();
            batch.setDomain(saved);
            String prefix = slug.replaceAll("[^a-zA-Z0-9]", "").toUpperCase();
            if (prefix.length() > 6) prefix = prefix.substring(0, 6);
            batch.setBatchCode("MV-" + prefix + "-01");
            batch.setName(title + " — Cohort 01");
            batch.setStartDate(LocalDate.now().plusDays(7));
            batch.setEndDate(LocalDate.now().plusDays(37));
            batch.setMaxSeats(100);
            batch.setEnrolledSeats(0);
            batch.setStatus("OPEN");
            batchRepository.save(batch);
        }
    }

    private void seedModule(InternshipDomain domain, int order, String title, String durationLabel, String topics) {
        TrainingModule m = new TrainingModule();
        m.setDomain(domain);
        m.setModuleOrder(order);
        m.setTitle(title);
        m.setDurationLabel(durationLabel);
        m.setTopics(topics);
        trainingModuleRepository.save(m);
    }

    private void ensureProjectCategory(String name, String slug, String description, int order) {
        if (projectCategoryRepository.findBySlug(slug).isPresent()
                || projectCategoryRepository.findByNameIgnoreCase(name).isPresent()) {
            return;
        }
        ProjectCategory cat = new ProjectCategory();
        cat.setName(name);
        cat.setSlug(slug);
        cat.setDescription(description);
        cat.setDisplayOrder(order);
        cat.setActive(true);
        projectCategoryRepository.save(cat);
    }

    private void ensureShowcaseProject(
            String title,
            String slug,
            String category,
            String description,
            String techStack,
            String difficultyLevel,
            String status,
            boolean featured,
            String overview,
            String problemStatement,
            String objectives,
            String features,
            String functionalModules,
            String architectureOverview,
            String learningOutcomes,
            String documentation) {
        Project p = projectRepository.findBySlug(slug)
                .or(() -> projectRepository.findByTitleIgnoreCase(title))
                .orElseGet(Project::new);
        if (p.getId() != null && p.getSlug() != null && p.getOverview() != null) {
            return;
        }
        p.setTitle(title);
        p.setSlug(slug);
        p.setCategory(category);
        p.setDescription(description);
        p.setTechStack(techStack);
        p.setDifficultyLevel(difficultyLevel);
        p.setStatus(status);
        p.setVisibility("PUBLIC");
        p.setConfidentialSource(false);
        p.setFeatured(featured);
        p.setOverview(overview);
        p.setProblemStatement(problemStatement);
        p.setObjectives(objectives);
        p.setFeatures(features);
        p.setFunctionalModules(functionalModules);
        p.setArchitectureOverview(architectureOverview);
        p.setLearningOutcomes(learningOutcomes);
        p.setDocumentation(documentation);
        projectRepository.save(p);
    }

    private void syncStaticAdminAndTrainerAccounts() {
        Role superAdminRole = roleRepository.findByName(RoleName.ROLE_SUPER_ADMIN.name()).orElseThrow();
        Role trainerRole = roleRepository.findByName(RoleName.ROLE_TRAINER.name()).orElseThrow();

        // Deactivate and strip staff roles from any legacy non-staffUsername staff accounts (e.g. old dev seed users)
        for (User existing : userRepository.findAllNonStudentUsers()) {
            if (existing.getStaffUsername() == null || existing.getStaffUsername().isBlank()) {
                existing.setActive(false);
                existing.setRoles(new HashSet<>());
                userRepository.save(existing);
                logger.info("Revoked legacy non-static staff account: {}", existing.getEmail());
            }
        }

        upsertStaticAccount(
                "admin.static@mavrista.internal",
                "M@v|$t@#AD/<!?",
                "|^^|/~\\vista*p@ssworD",
                "Mavrista",
                "Admin",
                superAdminRole
        );
        upsertStaticAccount(
                "trainer.1@mavrista.internal",
                "M@v|$T@#AT/<!?",
                "|^m^|/~\\vista*p@ssworD",
                "Trainer",
                "Manager 1",
                trainerRole
        );
        upsertStaticAccount(
                "trainer.2@mavrista.internal",
                "M@V|$t@#AT/<!?",
                "|^^|/~\\^ista*p@ssMorD",
                "Trainer",
                "Manager 2",
                trainerRole
        );
    }

    private void upsertStaticAccount(String internalEmail, String exactUsername, String rawPassword,
                                     String firstName, String lastName, Role role) {
        User user = userRepository.findByEmail(internalEmail).orElse(null);
        if (user == null) {
            user = new User(internalEmail, passwordEncoder.encode(rawPassword), firstName, lastName);
        } else {
            user.setPasswordHash(passwordEncoder.encode(rawPassword));
            user.setFirstName(firstName);
            user.setLastName(lastName);
        }
        user.setStaffUsername(exactUsername);
        user.setStaticAccount(true);
        user.setEmailVerified(true);
        user.setTermsAccepted(true);
        user.setActive(true);
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setRoles(new HashSet<>(Set.of(role)));
        userRepository.save(user);
    }

    private void seedDevelopmentUsers() {
        // Legacy dev-user seeding intentionally disabled: only the 3 static Admin/Trainer accounts and Admin-created trainers are permitted.
    }
}
