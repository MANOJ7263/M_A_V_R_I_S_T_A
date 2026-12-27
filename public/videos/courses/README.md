# Course Video Lectures Folder

Drop generated or recorded `.mp4` lecture videos into the matching course slug and task filename below. Vite serves everything under `public/` directly at `/videos/courses/...`.

## Folder & Filename Convention

```text
public/videos/courses/
├── fullstack-mern/
│   ├── task-1.mp4   # Semantic HTML & Responsive UI Foundations
│   ├── task-2.mp4   # JavaScript DOM State & Interactive Logic
│   ├── task-3.mp4   # REST API Integration & Form Validation
│   ├── task-4.mp4   # Responsive Landing Page Mini-App (Codespace)
│   └── task-5.mp4   # Full Web Application Capstone (Codespace)
├── data-science/
│   ├── task-1.mp4   # Data Cleaning & EDA (Python)
│   ├── task-2.mp4   # Feature Scaling & Normalization
│   ├── task-3.mp4   # Model Evaluation & Confusion Matrix Metrics
│   ├── task-4.mp4   # Data Pipeline & Analytics Script (Codespace)
│   └── task-5.mp4   # End-to-End ML / Analytics Capstone (Codespace)
├── java/
│   ├── task-1.mp4
│   ├── task-2.mp4
│   ├── task-3.mp4
│   ├── task-4.mp4
│   └── task-5.mp4
└── python/
    ├── task-1.mp4
    ├── task-2.mp4
    ├── task-3.mp4
    ├── task-4.mp4
    └── task-5.mp4
```

## Video Generation Tracker (25 / 25 Dedicated Courses Complete — 125 MP4 Videos)

Every single course now has its own dedicated course-titled folder at `public/videos/courses/<course-slug>/task-1.mp4` .. `task-5.mp4`, routed directly in `src/data/courseVideoLectures.ts`:

- **Programming (4/4)**: `python`, `java`, `sql`, `c-programming` — **DONE**
- **AI (6/6)**: `data-science`, `machine-learning`, `data-analytics`, `generative-ai`, `agentic-ai`, `prompt-engineering` — **DONE**
- **Development (7/7)**: `fullstack-mern`, `fullstack-mean`, `vibe-coding`, `backend-java`, `fullstack-java`, `backend-python`, `fullstack-python` — **DONE**
- **Visualization (3/3)**: `power-bi`, `tableau`, `ui-ux` — **DONE**
- **Security (2/2)**: `cybersecurity`, `cloud-computing` — **DONE**
- **Testing (3/3)**: `manual-testing`, `automation-testing-java`, `automation-testing-python` — **DONE**

## Notes for Production
- For **local development / small demos**, `public/videos/courses/<slug>/task-<1-5>.mp4` works with zero extra plugins or backend code (`<video controls src="/videos/courses/<slug>/task-1.mp4" />`).
- For **production**, move `.mp4` files to **Cloudinary / AWS S3 / YouTube Unlisted** to keep your frontend repo and deployment bundle small, and store each video URL per task in MySQL.
