package com.mavrista.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Provides domain-aligned, unique 5-task learning roadmaps per course track
 * so Web Development students follow the Web roadmap, Data Science students
 * follow the Data/ML roadmap, Java students follow the Java/OOP roadmap, etc.
 */
public final class CourseRoadmapCatalog {

    public record RoadmapTaskSpec(
            String title,
            String category,
            String taskType, // CONTENT_EXERCISE, CODE_EXERCISE, CODESPACE_PROJECT
            String priority,
            String instructions,
            String requirements,
            String expectedOutput,
            String evaluationCriteria,
            String studyNotes,
            List<String> questions,
            String starterCode,
            List<Map<String, String>> starterCodespace
    ) {}

    private CourseRoadmapCatalog() {}

    public static String resolveDomainKey(String slug, String category) {
        String s = slug != null ? slug.toLowerCase() : "";
        String c = category != null ? category.toLowerCase() : "";
        if (s.contains("data-science") || s.contains("machine-learning") || s.contains("data-analytics")
                || s.contains("generative-ai") || s.contains("agentic-ai") || s.contains("prompt-engineering")
                || c.equals("ai")) {
            return "DATA_AI";
        }
        if (s.contains("mern") || s.contains("mean") || s.contains("vibe") || s.contains("web")
                || s.contains("react") || s.contains("front") || s.contains("ui-ux")) {
            return "WEB_DEV";
        }
        if (s.contains("java")) {
            return "JAVA_BACKEND";
        }
        if (s.contains("python")) {
            return "PYTHON_BACKEND";
        }
        if (s.contains("sql") || s.contains("power-bi") || s.contains("tableau")) {
            return "DATA_SQL_BI";
        }
        if (s.contains("security") || s.contains("cloud")) {
            return "SECURITY_CLOUD";
        }
        if (s.contains("testing")) {
            return "QA_TESTING";
        }
        return "GENERAL_SOFTWARE";
    }

    public static List<RoadmapTaskSpec> buildRoadmapTasks(String slug, String title, String category, int months) {
        String domain = resolveDomainKey(slug, category);
        List<RoadmapTaskSpec> base = switch (domain) {
            case "WEB_DEV" -> webDevRoadmap(title, months);
            case "DATA_AI" -> dataScienceRoadmap(title, months);
            case "JAVA_BACKEND" -> javaRoadmap(title, months);
            case "PYTHON_BACKEND" -> pythonRoadmap(title, months);
            case "DATA_SQL_BI" -> sqlBiRoadmap(title, months);
            case "SECURITY_CLOUD" -> securityCloudRoadmap(title, months);
            case "QA_TESTING" -> qaTestingRoadmap(title, months);
            default -> javaRoadmap(title, months);
        };
        return assignRandomProjectTopics(base, domain);
    }

    private static List<RoadmapTaskSpec> assignRandomProjectTopics(List<RoadmapTaskSpec> tasks, String domain) {
        List<RoadmapTaskSpec> result = new java.util.ArrayList<>(tasks.size());
        for (int i = 0; i < tasks.size(); i++) {
            RoadmapTaskSpec spec = tasks.get(i);
            int taskNum = i + 1;
            if ((taskNum == 4 || taskNum == 5) && "CODESPACE_PROJECT".equals(spec.taskType())) {
                String assignedTopic = ProjectTopicCatalog.pickTopic(domain, taskNum);
                String label = (taskNum == 5) ? "Capstone Topic" : "Mini-Project Topic";

                String updatedTitle = spec.title().replace(" (Codespace)", "")
                        + " — " + assignedTopic;
                String updatedInstructions = "Assigned " + label + ": " + assignedTopic + "\n\n"
                        + spec.instructions()
                        + "\n\nNote: Each enrolled student receives a randomly assigned project topic from the "
                        + domain.replace('_', ' ') + " pool so every submission is unique.";
                String updatedNotes = "# Assigned " + label + ": " + assignedTopic + "\n\n"
                        + (spec.studyNotes() != null ? spec.studyNotes() : "")
                        + "\n\n## Topic Implementation Guide\n"
                        + "- Model the core entities and workflows for **" + assignedTopic + "**.\n"
                        + "- Include input validation, clear sample output, and edge-case checks.\n"
                        + "- Document your design decisions and run instructions in `README.md`.";

                List<Map<String, String>> updatedNodes = null;
                if (spec.starterCodespace() != null) {
                    updatedNodes = new java.util.ArrayList<>(spec.starterCodespace().size());
                    for (Map<String, String> n : spec.starterCodespace()) {
                        if ("README.md".equalsIgnoreCase(n.get("path"))) {
                            String updatedReadme = "# Assigned " + label + ": " + assignedTopic + "\n\n"
                                    + n.get("content")
                                    + "\n## Selected Domain Topic\n**" + assignedTopic + "**\n"
                                    + "Implement the core features, validation rules, and sample execution for this topic.\n";
                            updatedNodes.add(node(n.get("path"), n.get("type"), updatedReadme));
                        } else {
                            updatedNodes.add(n);
                        }
                    }
                }

                result.add(new RoadmapTaskSpec(
                        updatedTitle,
                        spec.category(),
                        spec.taskType(),
                        spec.priority(),
                        updatedInstructions,
                        spec.requirements(),
                        spec.expectedOutput(),
                        spec.evaluationCriteria(),
                        updatedNotes,
                        spec.questions(),
                        spec.starterCode(),
                        updatedNodes
                ));
            } else {
                result.add(spec);
            }
        }
        return result;
    }

    private static List<RoadmapTaskSpec> webDevRoadmap(String title, int months) {
        String tag = " (" + months + "M Web Path)";
        return List.of(
                new RoadmapTaskSpec(
                        "Task 1: Semantic HTML & Responsive UI Foundations" + tag,
                        "Web Foundations", "CONTENT_EXERCISE", "MEDIUM",
                        "Follow Step 1 of the Web Development roadmap: semantic HTML5 structure, accessibility landmarks, and responsive page layout for " + title + ".",
                        "Answer at least 2 web fundamentals questions and complete the runnable JavaScript component formatter (remove '// TODO:').",
                        "Accessible navigation/card structure notes + working JS markup generator output.",
                        "Semantic HTML understanding (45%) + clean JS output (55%).",
                        "# Web Development Roadmap — Step 1: HTML5 & Structure\n\n"
                                + "- Use semantic tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) instead of bare `<div>` wrappers.\n"
                                + "- Always include `alt` text on images and proper `<label>` tags on inputs.\n"
                                + "- Follow mobile-first responsive layout thinking.",
                        List.of(
                                "1. Why should we prefer semantic HTML tags like <main> and <nav> over generic <div> tags?",
                                "2. List two accessibility practices every web developer should apply to forms and buttons.",
                                "3. Explain the difference between CSS Flexbox and CSS Grid in one example each."
                        ),
                        "// Web Task 1: Build a reusable HTML card string generator\n"
                                + "function renderCourseCard(courseTitle, level) {\n"
                                + "  // TODO: Enhance the returned HTML card string with a badge or button\n"
                                + "  return `<article class=\"card\"><h3>${courseTitle}</h3><p>Level: ${level}</p></article>`;\n"
                                + "}\n\n"
                                + "console.log(renderCourseCard('" + title + "', 'Beginner'));\n"
                                + "console.log(renderCourseCard('Responsive CSS Grid', 'Intermediate'));\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 2: JavaScript DOM State & Interactive Logic" + tag,
                        "JavaScript & State", "CODE_EXERCISE", "MEDIUM",
                        "Step 2 of the Web Development roadmap: manage dynamic UI state, filtering, and search arrays in JavaScript.",
                        "Answer the state management questions and implement the filter function in JavaScript.",
                        "Filtered web module list printed cleanly to stdout.",
                        "Correct array filtering (60%) + state concepts (40%).",
                        "# Web Development Roadmap — Step 2: JavaScript & UI State\n\n"
                                + "- Never mutate arrays directly in React/modern UI; use `.filter()`, `.map()`, and spread syntax.\n"
                                + "- Keep UI derived cleanly from state (source of truth).",
                        List.of(
                                "1. Why is immutability (using map/filter instead of mutating) important in modern web UIs?",
                                "2. How would you prevent unnecessary API calls while a user types in a search box?"
                        ),
                        "// Web Task 2: Filter web modules by keyword\n"
                                + "const modules = [\n"
                                + "  { name: 'HTML5 Forms', done: true },\n"
                                + "  { name: 'CSS Flexbox & Grid', done: true },\n"
                                + "  { name: 'Async Fetch API', done: false },\n"
                                + "  { name: 'JWT Auth Flows', done: false }\n"
                                + "];\n\n"
                                + "function getPendingModules(list) {\n"
                                + "  // TODO: Return only modules where done is false\n"
                                + "  return list.filter((m) => !m.done);\n"
                                + "}\n\n"
                                + "console.log('Pending modules:', getPendingModules(modules));\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 3: REST API Integration & Form Validation" + tag,
                        "APIs & Validation", "CONTENT_EXERCISE", "HIGH",
                        "Step 3 of the Web Development roadmap: validate user input safely on the client and prepare API payloads.",
                        "Answer the HTTP/REST questions and complete the validation helper.",
                        "Clean validation object returning valid true/false and descriptive error messages.",
                        "Validation accuracy (55%) + REST/security understanding (45%).",
                        "# Web Development Roadmap — Step 3: APIs & Validation\n\n"
                                + "- Understand HTTP methods: `GET` (read), `POST` (create), `PUT/PATCH` (update), `DELETE` (remove).\n"
                                + "- Always handle loading, empty, and error states for every API request.",
                        List.of(
                                "1. What is the difference between HTTP status codes 401 and 403?",
                                "2. Why must form validation be enforced on BOTH the frontend and the backend?",
                                "3. What does CORS protect users against in a browser?"
                        ),
                        "// Web Task 3: Validate a contact/signup form payload before calling fetch()\n"
                                + "function validateSignup(data) {\n"
                                + "  const errors = [];\n"
                                + "  if (!data.name || data.name.trim().length < 2) errors.push('Name is required');\n"
                                + "  if (!data.email || !data.email.includes('@')) errors.push('Valid email required');\n"
                                + "  // TODO: Add password length check (>= 8 characters)\n"
                                + "  return { valid: errors.length === 0, errors };\n"
                                + "}\n\n"
                                + "console.log(validateSignup({ name: 'Aarav', email: 'aarav@example.com', password: 'secret' }));\n"
                                + "console.log(validateSignup({ name: '', email: 'bad-email', password: '123' }));\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 4: Responsive Landing Page Mini-App (Codespace)" + tag,
                        "Web Mini Project", "CODESPACE_PROJECT", "HIGH",
                        "Step 4: Build a clean, responsive multi-file web mini-app (`index.html`, `styles.css`, `app.js`, `README.md`) inside the Codespace and preview it live.",
                        "Keep HTML/CSS/JS separated cleanly, include interactive JS behavior, and document features in README.md.",
                        "Runnable multi-file web app inside the Codespace.",
                        "UI structure & responsiveness (40%), JS interactivity (40%), README (20%).",
                        "# Web Development Mini Project Brief\n\n"
                                + "Create a clean landing page or task tracker web app for " + title + ". Click **Preview** in the Codespace toolbar to inspect `index.html` live!",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("src/index.html", "file",
                                        "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <title>" + title + " Mini App</title>\n  <style>\n    body { font-family: system-ui, sans-serif; margin: 0; padding: 32px; background: #0f172a; color: #f8fafc; }\n    .card { max-width: 520px; margin: auto; padding: 24px; border-radius: 16px; background: #1e293b; border: 1px solid #334155; }\n    button { background: #0d9488; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; }\n  </style>\n</head>\n<body>\n  <div class=\"card\">\n    <h1>" + title + "</h1>\n    <p id=\"status\">Click the button to test interactivity.</p>\n    <button onclick=\"document.getElementById('status').textContent='Web App Running Successfully!'\">Test Interaction</button>\n  </div>\n</body>\n</html>\n"),
                                node("src/app.js", "file",
                                        "// Run this logic with Node via 'Run Project'\nconsole.log('" + title + " Mini App logic initialized');\n"),
                                node("README.md", "file",
                                        "# " + title + " — Mini Web App\n\n## Features\n- Responsive semantic HTML layout\n- Interactive JavaScript controls\n\n## How to Preview\nOpen `src/index.html` and click **Preview**.\n")
                        )
                ),
                new RoadmapTaskSpec(
                        "Task 5: Full Web Application Capstone (Codespace)" + tag,
                        "Web Capstone", "CODESPACE_PROJECT", "HIGH",
                        "Step 5: Build your complete multi-folder web application capstone for " + title + " inside the Codespace (with optional GitHub/Live URL) and submit for trainer verification.",
                        "Organize folders (`src/pages/`, `src/components/`, `src/scripts/`), implement working flows, and complete README.md.",
                        "Portfolio-ready web application capstone verified by trainer.",
                        "Architecture & layout (35%), working functionality (40%), documentation (25%).",
                        "# Web Development Capstone Brief\n\n"
                                + "Combine semantic HTML, responsive styling, client-side state, and validation into one cohesive project.",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("src/components", "folder", ""),
                                node("src/index.html", "file",
                                        "<!doctype html>\n<html><head><title>" + title + " Capstone</title></head><body><h1>" + title + " Capstone</h1></body></html>\n"),
                                node("src/components/app.js", "file",
                                        "console.log('" + title + " Capstone ready');\n"),
                                node("README.md", "file",
                                        "# " + title + " — Capstone Web Project\n\n## Architecture\nDescribe pages, components, and state flow.\n")
                        )
                )
        );
    }

    private static List<RoadmapTaskSpec> dataScienceRoadmap(String title, int months) {
        String tag = " (" + months + "M Data/AI Path)";
        return List.of(
                new RoadmapTaskSpec(
                        "Task 1: Data Cleaning & Exploratory Analysis (EDA)" + tag,
                        "Data Cleaning & EDA", "CONTENT_EXERCISE", "MEDIUM",
                        "Step 1 of the Data Science & AI roadmap: inspect raw datasets, handle missing values, and compute summary statistics in Python.",
                        "Answer at least 2 EDA questions and complete the Python cleaning function (remove '# TODO:').",
                        "Cleaned numeric dataset + mean/min/max summary printed by Python.",
                        "Data cleaning reasoning (45%) + working Python EDA script (55%).",
                        "# Data Science Roadmap — Step 1: Data Cleaning & EDA\n\n"
                                + "- Real-world data always contains nulls, duplicates, and outliers.\n"
                                + "- Never train a model before inspecting distributions, mean/median, and missing-value ratios.\n"
                                + "- Choose imputation (mean/median) or dropping rows based on domain context.",
                        List.of(
                                "1. Why is data cleaning required before training any Machine Learning model?",
                                "2. When would you impute a missing value with the median instead of the mean?",
                                "3. What is an outlier and how can it affect summary statistics?"
                        ),
                        "# Data Science Task 1: Clean missing values and compute summary stats\n"
                                + "raw_scores = [78, None, 92, 65, None, 88, 100]\n\n"
                                + "def clean_and_summarize(values):\n"
                                + "    clean = [v for v in values if v is not None]\n"
                                + "    # TODO: Compute average score rounded to 2 decimals\n"
                                + "    avg = round(sum(clean) / len(clean), 2)\n"
                                + "    return {'count': len(clean), 'min': min(clean), 'max': max(clean), 'avg': avg}\n\n"
                                + "print('EDA Summary:', clean_and_summarize(raw_scores))\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 2: Feature Scaling & Normalization Exercise" + tag,
                        "Feature Engineering", "CODE_EXERCISE", "MEDIUM",
                        "Step 2 of the Data Science roadmap: transform numeric features using Min-Max normalization so models converge accurately.",
                        "Explain feature scaling and complete the Python min-max scaler function.",
                        "Scaled values normalized between 0.0 and 1.0 printed cleanly.",
                        "Correct normalization formula (60%) + conceptual clarity (40%).",
                        "# Data Science Roadmap — Step 2: Feature Engineering\n\n"
                                + "- Min-Max formula: `(x - min_x) / (max_x - min_x)`.\n"
                                + "- Scaling prevents large-range features (like salary) from dominating small-range features (like age).",
                        List.of(
                                "1. Why do distance-based algorithms (KNN, SVM) need feature scaling?",
                                "2. What happens if max_x equals min_x during Min-Max scaling?"
                        ),
                        "# Data Science Task 2: Implement Min-Max Normalization\n"
                                + "def min_max_scale(values):\n"
                                + "    lo, hi = min(values), max(values)\n"
                                + "    if hi == lo:\n"
                                + "        return [0.0 for _ in values]\n"
                                + "    # TODO: Return normalized values between 0.0 and 1.0\n"
                                + "    return [round((x - lo) / (hi - lo), 3) for x in values]\n\n"
                                + "sample = [20, 40, 60, 80, 100]\n"
                                + "print('Scaled:', min_max_scale(sample))\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 3: Model Evaluation & Confusion Matrix Metrics" + tag,
                        "Model Evaluation", "CONTENT_EXERCISE", "HIGH",
                        "Step 3 of the Data Science roadmap: evaluate model predictions using Accuracy, Precision, and Recall instead of relying on accuracy alone.",
                        "Answer the evaluation questions and run the Python metrics calculator.",
                        "Accuracy, Precision, and Recall printed accurately for sample predictions.",
                        "Correct metrics math (55%) + overfitting/imbalance insight (45%).",
                        "# Data Science Roadmap — Step 3: Model Evaluation\n\n"
                                + "- Accuracy can mislead on imbalanced datasets (e.g., 95% non-fraud vs 5% fraud).\n"
                                + "- Precision = `TP / (TP + FP)`, Recall = `TP / (TP + FN)`.",
                        List.of(
                                "1. Why can Accuracy be misleading on an imbalanced classification dataset?",
                                "2. Explain the difference between overfitting and underfitting.",
                                "3. Why do we split data into training and testing sets?"
                        ),
                        "# Data Science Task 3: Compute Accuracy, Precision & Recall\n"
                                + "y_true = [1, 0, 1, 1, 0, 1, 0, 0]\n"
                                + "y_pred = [1, 0, 0, 1, 1, 1, 0, 0]\n\n"
                                + "def evaluate(actual, pred):\n"
                                + "    tp = sum(1 for a, p in zip(actual, pred) if a == 1 and p == 1)\n"
                                + "    fp = sum(1 for a, p in zip(actual, pred) if a == 0 and p == 1)\n"
                                + "    fn = sum(1 for a, p in zip(actual, pred) if a == 1 and p == 0)\n"
                                + "    tn = sum(1 for a, p in zip(actual, pred) if a == 0 and p == 0)\n"
                                + "    accuracy = round((tp + tn) / len(actual), 3)\n"
                                + "    precision = round(tp / (tp + fp), 3) if (tp + fp) else 0\n"
                                + "    recall = round(tp / (tp + fn), 3) if (tp + fn) else 0\n"
                                + "    # TODO: Add F1 score calculation\n"
                                + "    return {'accuracy': accuracy, 'precision': precision, 'recall': recall}\n\n"
                                + "print('Metrics:', evaluate(y_true, y_pred))\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 4: Data Pipeline & Analytics Script (Codespace)" + tag,
                        "Data Pipeline Project", "CODESPACE_PROJECT", "HIGH",
                        "Step 4: Build a multi-file Python data processing pipeline (`data/dataset.csv`, `src/pipeline.py`, `README.md`) in the Codespace and run it live.",
                        "Read data cleanly, compute grouped KPIs, handle bad rows, and document findings in README.md.",
                        "Executable Python data pipeline inside the Codespace.",
                        "Pipeline modularity (40%), accurate analytics output (40%), README (20%).",
                        "# Data Science Mini Project Brief\n\n"
                                + "Build a reproducible Python data analysis pipeline for " + title + ". Click **Run Project** to execute `src/pipeline.py` directly!",
                        null, null,
                        List.of(
                                node("data", "folder", ""),
                                node("src", "folder", ""),
                                node("data/sales.csv", "file", "region,revenue\nNorth,1200\nSouth,950\nNorth,1500\nWest,800\n"),
                                node("src/pipeline.py", "file",
                                        "import csv\nfrom collections import defaultdict\n\ntotals = defaultdict(int)\nwith open('data/sales.csv', newline='') as f:\n    for row in csv.DictReader(f):\n        totals[row['region']] += int(row['revenue'])\n\nprint('Revenue by Region:', dict(totals))\n"),
                                node("README.md", "file", "# " + title + " — Data Pipeline Mini Project\n\n## Findings\nSummarize insights from your pipeline run here.\n")
                        )
                ),
                new RoadmapTaskSpec(
                        "Task 5: End-to-End ML / Analytics Capstone (Codespace)" + tag,
                        "Data/AI Capstone", "CODESPACE_PROJECT", "HIGH",
                        "Step 5: Build your complete " + title + " capstone (`src/preprocess.py`, `src/model.py`, `README.md`) in the Codespace and submit for trainer verification.",
                        "Separate preprocessing from prediction logic, print evaluation metrics, and document methodology & conclusions.",
                        "Verified end-to-end Data Science/AI capstone submission.",
                        "Architecture (30%), metrics & accuracy (40%), report README (30%).",
                        "# Data Science Capstone Brief\n\n"
                                + "Combine EDA, preprocessing, feature scaling, and model evaluation into a clean multi-module project.",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("src/preprocess.py", "file", "def clean(rows):\n    return [r for r in rows if r is not None]\n"),
                                node("src/model.py", "file", "from preprocess import clean\n\ndata = clean([10, None, 20, 30, 40])\nprint('Prepared dataset:', data)\nprint('Baseline prediction (mean):', sum(data) / len(data))\n"),
                                node("README.md", "file", "# " + title + " — Capstone Project\n\n## Methodology\nExplain preprocessing, model choice, and evaluation results.\n")
                        )
                )
        );
    }

    private static List<RoadmapTaskSpec> javaRoadmap(String title, int months) {
        String tag = " (" + months + "M Java Path)";
        return List.of(
                new RoadmapTaskSpec(
                        "Task 1: Core Java OOP & Class Design" + tag,
                        "Java OOP Basics", "CONTENT_EXERCISE", "MEDIUM",
                        "Step 1 of the Java roadmap: design clean classes, constructors, encapsulation, and methods for " + title + ".",
                        "Answer the OOP questions and complete the runnable Java class.",
                        "Clean OOP output compiled and executed via javac/java.",
                        "OOP concepts (45%) + working Java code (55%).",
                        "# Java Roadmap — Step 1: OOP Foundations\n\n"
                                + "- Four pillars of OOP: Encapsulation, Inheritance, Polymorphism, Abstraction.\n"
                                + "- Keep fields `private` and expose controlled getters/methods.",
                        List.of(
                                "1. What is encapsulation and why do we declare fields private in Java?",
                                "2. Explain the difference between method overloading and method overriding.",
                                "3. Why is String immutable in Java?"
                        ),
                        "public class ExerciseSolution {\n"
                                + "    private final String courseName;\n\n"
                                + "    public ExerciseSolution(String courseName) {\n"
                                + "        this.courseName = courseName;\n"
                                + "    }\n\n"
                                + "    public String greet(String student) {\n"
                                + "        // TODO: Customize your greeting output\n"
                                + "        return \"Welcome to \" + courseName + \", \" + student + \"!\";\n"
                                + "    }\n\n"
                                + "    public static void main(String[] args) {\n"
                                + "        ExerciseSolution ex = new ExerciseSolution(\"" + title + "\");\n"
                                + "        System.out.println(ex.greet(\"Developer\"));\n"
                                + "    }\n"
                                + "}\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 2: Collections, Streams & Filtering" + tag,
                        "Collections & Streams", "CODE_EXERCISE", "MEDIUM",
                        "Step 2 of the Java roadmap: process dynamic lists with Java Collections and Stream API.",
                        "Explain List vs Set vs Map and run the filtering/sorting stream code.",
                        "Filtered & sorted Java list printed to stdout.",
                        "Stream API usage (60%) + collection theory (40%).",
                        "# Java Roadmap — Step 2: Collections & Streams\n\n"
                                + "- `List` allows duplicates & preserves order.\n"
                                + "- `Set` enforces unique values.\n"
                                + "- `Map` stores key-value pairs for O(1) lookups.",
                        List.of(
                                "1. When should you use a HashMap instead of an ArrayList?",
                                "2. What is the benefit of Java Stream API filter/map operations?"
                        ),
                        "import java.util.List;\n\n"
                                + "public class StreamExercise {\n"
                                + "    public static void main(String[] args) {\n"
                                + "        List<Integer> scores = List.of(45, 78, 92, 61, 88, 30);\n"
                                + "        // TODO: Filter scores >= 60 and sort them ascending\n"
                                + "        List<Integer> passed = scores.stream()\n"
                                + "                .filter(s -> s >= 60)\n"
                                + "                .sorted()\n"
                                + "                .toList();\n"
                                + "        System.out.println(\"Passed scores: \" + passed);\n"
                                + "    }\n"
                                + "}\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 3: Exception Handling & Validation Logic" + tag,
                        "Validation & Safety", "CONTENT_EXERCISE", "HIGH",
                        "Step 3 of the Java roadmap: build defensive validation logic with explicit exceptions.",
                        "Answer the exception handling questions and complete the validation method.",
                        "Valid and invalid test inputs handled safely without crashing.",
                        "Validation robustness (55%) + theory (45%).",
                        "# Java Roadmap — Step 3: Defensive Coding & Exceptions\n\n"
                                + "- Catch specific exceptions rather than generic `Exception` when possible.\n"
                                + "- Validate inputs early before executing business logic.",
                        List.of(
                                "1. What is the difference between checked and unchecked exceptions in Java?",
                                "2. Why is try-with-resources preferred for file/database connections?"
                        ),
                        "public class ValidationExercise {\n"
                                + "    public static void validateEmail(String email) {\n"
                                + "        if (email == null || !email.contains(\"@\")) {\n"
                                + "            throw new IllegalArgumentException(\"Invalid email format\");\n"
                                + "        }\n"
                                + "    }\n\n"
                                + "    public static void main(String[] args) {\n"
                                + "        // TODO: Test both a valid email and an invalid email\n"
                                + "        validateEmail(\"student@mavrista.com\");\n"
                                + "        System.out.println(\"Email validated cleanly!\");\n"
                                + "    }\n"
                                + "}\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 4: Layered Java Service Mini-Project (Codespace)" + tag,
                        "Java Mini Project", "CODESPACE_PROJECT", "HIGH",
                        "Step 4: Build a multi-class Java mini-project (`src/TaskItem.java`, `src/Main.java`, `README.md`) in the Codespace and run it live.",
                        "Separate model class from runner class, compile cleanly, and document usage in README.md.",
                        "Runnable multi-class Java project inside the Codespace.",
                        "OOP separation (40%), output correctness (40%), README (20%).",
                        "# Java Mini Project Brief\n\nOrganize classes neatly under `src/` and click **Run Project** to compile & execute with `javac`/`java`.",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("src/StudentModel.java", "file", "public class StudentModel {\n    public final String name;\n    public final int score;\n    public StudentModel(String name, int score) { this.name = name; this.score = score; }\n}\n"),
                                node("src/Main.java", "file", "public class Main {\n    public static void main(String[] args) {\n        StudentModel s = new StudentModel(\"Priya\", 92);\n        System.out.println(s.name + \" scored \" + s.score);\n    }\n}\n"),
                                node("README.md", "file", "# " + title + " — Java Mini Project\n\n## Overview\nExplain your classes and how to run `src/Main.java`.\n")
                        )
                ),
                new RoadmapTaskSpec(
                        "Task 5: Enterprise Java Capstone System (Codespace)" + tag,
                        "Java Capstone", "CODESPACE_PROJECT", "HIGH",
                        "Step 5: Build your complete Java capstone inside the Codespace with model, service, and main runner classes.",
                        "Clean multi-folder architecture, exception handling, and comprehensive README.md.",
                        "Verified Java capstone project ready for Trainer approval.",
                        "Architecture (35%), functionality (40%), docs (25%).",
                        "# Java Capstone Brief\n\nDemonstrate OOP, Collections, Validation, and clean layering.",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("src/service", "folder", ""),
                                node("src/service/CourseService.java", "file", "public class CourseService {\n    public String summary(String track) { return \"Capstone Track: \" + track; }\n}\n"),
                                node("src/Main.java", "file", "public class Main {\n    public static void main(String[] args) {\n        CourseService svc = new CourseService();\n        System.out.println(svc.summary(\"" + title + "\"));\n    }\n}\n"),
                                node("README.md", "file", "# " + title + " — Capstone Project\n\n## Design\nDocument architecture and sample output.\n")
                        )
                )
        );
    }

    private static List<RoadmapTaskSpec> pythonRoadmap(String title, int months) {
        String tag = " (" + months + "M Python Path)";
        return List.of(
                new RoadmapTaskSpec(
                        "Task 1: Python Functions & Data Structures" + tag,
                        "Python Foundations", "CONTENT_EXERCISE", "MEDIUM",
                        "Step 1 of the Python roadmap: lists, dictionaries, functions, and clean string formatting.",
                        "Answer the Python questions and run the starter exercise.",
                        "Formatted Python output printed cleanly.",
                        "Python basics (45%) + runnable code (55%).",
                        "# Python Roadmap — Step 1: Foundations\n\n- Master `list`, `dict`, `set`, `tuple`, and list comprehensions.\n- Write small, readable functions with clear names.",
                        List.of(
                                "1. What is the difference between a list and a tuple in Python?",
                                "2. When would you use a dictionary instead of a list?"
                        ),
                        "def summarize_topics(topics):\n"
                                + "    # TODO: Customize the formatted summary output\n"
                                + "    return [f'{i + 1}. {t}' for i, t in enumerate(topics)]\n\n"
                                + "for line in summarize_topics(['Syntax', 'Functions', 'OOP', 'APIs']):\n"
                                + "    print(line)\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 2: Python OOP & Error Handling" + tag,
                        "OOP & Exceptions", "CODE_EXERCISE", "MEDIUM",
                        "Step 2 of the Python roadmap: build clean classes and handle invalid inputs gracefully.",
                        "Complete the class method and verify exception handling.",
                        "Working OOP demo printed to stdout.",
                        "Class design (60%) + error handling (40%).",
                        "# Python Roadmap — Step 2: OOP & Safety\n\n- Use `try/except` for expected errors like `ValueError` or missing files.",
                        List.of("1. What is the purpose of `__init__` in a Python class?", "2. Why avoid bare `except:` blocks?"),
                        "class TaskTracker:\n"
                                + "    def __init__(self, title):\n"
                                + "        self.title = title\n"
                                + "        self.completed = 0\n\n"
                                + "    def mark_done(self):\n"
                                + "        # TODO: Track completed tasks safely\n"
                                + "        self.completed += 1\n\n"
                                + "tracker = TaskTracker('" + title + "')\n"
                                + "tracker.mark_done()\n"
                                + "print(tracker.title, 'completed:', tracker.completed)\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 3: Automation Logic & Unit Assertions" + tag,
                        "Testing & Automation", "CONTENT_EXERCISE", "HIGH",
                        "Step 3: write clean utility logic verified by Python `assert` statements.",
                        "Answer testing questions and run assertions cleanly.",
                        "All assertions pass and print confirmation.",
                        "Test assertions (55%) + theory (45%).",
                        "# Python Roadmap — Step 3: Automated Checks\n\n- Write automated assertions to guarantee edge cases keep passing.",
                        List.of("1. Why are unit assertions useful when refactoring code?", "2. Give one edge case for a string parser."),
                        "def slugify(text):\n"
                                + "    # TODO: Handle extra spaces safely\n"
                                + "    return text.strip().lower().replace(' ', '-')\n\n"
                                + "assert slugify('Python Course') == 'python-course'\n"
                                + "assert slugify('  Data Pipeline  ') == 'data-pipeline'\n"
                                + "print('All assertions passed!')\n",
                        null
                ),
                new RoadmapTaskSpec(
                        "Task 4: CLI Automation Mini-Project (Codespace)" + tag,
                        "Python Mini Project", "CODESPACE_PROJECT", "HIGH",
                        "Step 4: Build a multi-file Python utility (`src/utils.py`, `src/main.py`, `README.md`) in the Codespace.",
                        "Use modular imports, handle errors, and document execution steps.",
                        "Runnable multi-file Python tool.",
                        "Modularity (40%), output (40%), README (20%).",
                        "# Python Mini Project Brief\n\nOrganize reusable helpers in `src/utils.py` and run `src/main.py`!",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("src/utils.py", "file", "def format_banner(name):\n    return f'=== {name} ==='\n"),
                                node("src/main.py", "file", "from utils import format_banner\n\nprint(format_banner('" + title + " Tool'))\n"),
                                node("README.md", "file", "# " + title + " — Python Mini Project\n\n## Usage\nDescribe what your tool automates.\n")
                        )
                ),
                new RoadmapTaskSpec(
                        "Task 5: Python Backend / Automation Capstone (Codespace)" + tag,
                        "Python Capstone", "CODESPACE_PROJECT", "HIGH",
                        "Step 5: Build your complete Python capstone inside the Codespace and submit for trainer review.",
                        "Multi-folder structure with tests and README.",
                        "Verified Python capstone.",
                        "Architecture (35%), correctness (40%), docs (25%).",
                        "# Python Capstone Brief\n\nDeliver a complete modular Python application.",
                        null, null,
                        List.of(
                                node("src", "folder", ""),
                                node("tests", "folder", ""),
                                node("src/app.py", "file", "print('" + title + " Capstone Running')\n"),
                                node("tests/test_app.py", "file", "assert 1 + 1 == 2\nprint('Tests OK')\n"),
                                node("README.md", "file", "# " + title + " — Capstone Project\n\n## Architecture\nDescribe modules and tests.\n")
                        )
                )
        );
    }

    private static List<RoadmapTaskSpec> sqlBiRoadmap(String title, int months) {
        return dataScienceRoadmap(title + " (SQL & BI)", months);
    }

    private static List<RoadmapTaskSpec> securityCloudRoadmap(String title, int months) {
        return pythonRoadmap(title + " (Security & Cloud)", months);
    }

    private static List<RoadmapTaskSpec> qaTestingRoadmap(String title, int months) {
        return pythonRoadmap(title + " (QA & Testing)", months);
    }

    private static Map<String, String> node(String path, String type, String content) {
        return Map.of("id", UUID.randomUUID().toString(), "path", path, "type", type, "content", content);
    }
}
