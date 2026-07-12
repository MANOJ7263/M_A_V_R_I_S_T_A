export interface FaqItem {
  question: string;
  answer: string;
  category?: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  // ── Enrollment ────────────────────────────────────────────
  {
    question: "Is the internship really free?",
    answer:
      "Yes. Enrollment, task access, mentor Q&A sessions, and all learning materials are completely free. You only pay if you choose to download a completion certificate at the end of your chosen program. Certificate pricing is disclosed after completing the program — not on the public website.",
    category: "Enrollment",
  },
  {
    question: "Who can apply for the internship?",
    answer:
      "Any undergraduate student — from any year and any stream — can apply. We welcome students from engineering, science, commerce, and arts backgrounds as long as they have a genuine interest in the chosen domain. All UG streams are welcome.",
    category: "Enrollment",
  },
  {
    question: "How long does it take to receive my offer letter after applying?",
    answer:
      "We aim to send your offer letter within 24 hours of receiving your application on business days (Monday–Friday). If you apply over a weekend or public holiday, expect a response within the next business day. Check your spam/promotions folder if you don't see it.",
    category: "Enrollment",
  },
  {
    question: "What streams and courses are available?",
    answer:
      "We offer internship programs across six streams: Programming Languages (Python, Java, C/C++, SQL), AI ML & Data (Machine Learning, Deep Learning, AI Fundamentals, Generative AI, Prompt Engineering, Data Science, Data Analytics), Development & Engineering (Full Stack Python, Backend Python, Web Development), BI & Visualization (Power BI), and more. Visit our Courses page for the full list and real-time availability status.",
    category: "Enrollment",
  },
  {
    question: "Can I do more than one internship track?",
    answer:
      "Yes. You can enroll in up to 2 active internship tracks simultaneously. Each domain has its own program (1, 2, or 3 months) and its own certificate. We recommend not exceeding 2 active tracks at once to maintain task submission quality.",
    category: "Enrollment",
  },

  // ── Program Structure ─────────────────────────────────────
  {
    question: "How does the internship program work?",
    answer:
      "For the 1-month program, the flow consists of Week 1: fundamentals / foundational concepts through study material and a quiz, followed by Week 2: Task 1, Week 3: Task 2, and Week 4: Task 3. For 2-month internships, students complete a total of 6 tasks. For 3-month internships, students complete 6 tasks during the first 2 months and a capstone project during the 3rd month. All tasks are submitted via our submission Google Form or email.",
    category: "Program Structure",
  },
  {
    question: "What if I miss a weekly task deadline?",
    answer:
      "Weekly tasks for all weeks must be submitted within their designated window. A late submission without a valid reason may result in that task not being evaluated, which can affect your overall completion grade. Please contact your mentor if you face an unavoidable emergency — we evaluate these case by case.",
    category: "Program Structure",
  },
  {
    question: "What is the grace period policy?",
    answer:
      "A 5-day grace window is available for project submissions. If you need up to 5 additional days after the program deadline, you may use this window without any grade penalty. All other weekly tasks must be submitted within their designated window.",
    category: "Program Structure",
  },
  {
    question: "Who reviews my tasks and how long does feedback take?",
    answer:
      "Task reviews are done by domain mentors — professionals with active experience in the relevant field. Mentor feedback is provided within 48 hours of your task submission.",
    category: "Program Structure",
  },
  {
    question: "Is there a mobile app for task submissions?",
    answer:
      "Currently, task submissions are made through the submission Google Form or via our official email support. You can easily access and fill out the forms from any mobile browser.",
    category: "Program Structure",
  },

  // ── Certificate ───────────────────────────────────────────
  {
    question: "What certification seals appear on the certificate?",
    answer:
      "Certificates are issued by an MSME Registered & Startup India (DPIIT) Recognized organization. The certificate displays the Mavrrix name along with our MSME Udyam registration reference and DPIIT recognition status.",
    category: "Certificate",
  },
  {
    question: "How do I download my certificate after completing the program?",
    answer:
      "Once you pay the fee of your requirements, that certificate will be shared with you via email. Please check your email inbox regularly, including the spam/junk folder.",
    category: "Certificate",
  },
  {
    question: "Can employers verify my certificate?",
    answer:
      "Yes. Every certificate includes a unique Certificate ID. Authenticity can be verified at our certificate verification portal (/verify) by entering the certificate ID. The verification page displays the intern name, domain completed, completion date, and issuing organisation.",
    category: "Certificate",
  },

  // ── Payments ──────────────────────────────────────────────
  {
    question: "What is the refund policy for certificate payments?",
    answer:
      "Certificate processing fees are non-refundable once the certificate has been issued to you (i.e. sent via email). If the certificate has not yet been issued and you request a refund within 7 days of payment, a full refund will be processed. See our full Refund Policy page for details.",
    category: "Payments",
  },
  {
    question: "How is the organisation verified?",
    answer:
      "Mavrrix is registered under the MSME Act via the Udyam Registration portal and is recognised by DPIIT under the Startup India initiative. Both registrations are verifiable on their respective government portals (udyamregistration.gov.in and startupindia.gov.in). Registration numbers will be displayed on the About page once active.",
    category: "Payments",
  },
];
