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
      "Yes. Enrollment, task access, mentor Q&A sessions, and all learning materials are completely free. You only pay if you choose to download a completion certificate at the end of your chosen program. Certificate pricing is disclosed inside your student dashboard after completing the program — not on the public website.",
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
      "The program runs over 4 weeks (for 1-month tracks) or proportionally longer for 2 and 3-month tracks. Week 1 covers foundational concepts through reading material and a quiz. The middle weeks are hands-on task weeks with domain-specific projects. The final week is your capstone project submission with peer review. All tasks are submitted through your student dashboard — not via email.",
    category: "Program Structure",
  },
  {
    question: "What if I miss a weekly task deadline?",
    answer:
      "Weekly tasks for all non-final weeks must be submitted within their 7-day window (Monday to Sunday 11:59 PM). A late submission without a valid reason may result in that task not being evaluated, which can affect your overall completion grade. Please contact your mentor if you face an unavoidable emergency — we evaluate these case by case.",
    category: "Program Structure",
  },
  {
    question: "What is the grace period policy?",
    answer:
      "A 5-day grace window is available for the final project submission only. This is a stated policy — not a special exception — and is available to all enrolled students. If you need up to 5 additional days after the final day of your program to submit your final project, you may use this window without any grade penalty. All other weekly tasks (non-final weeks) must be submitted within their 7-day window.",
    category: "Program Structure",
  },
  {
    question: "Who reviews my tasks and how long does feedback take?",
    answer:
      // TODO: Confirm 48-hour mentor review SLA operationally before publishing
      "Task reviews are done by domain mentors — professionals with active experience in the relevant field. Mentor feedback is provided within 48 hours of your task submission. Final projects additionally go through peer review within your cohort batch before mentor finalisation.",
    category: "Program Structure",
  },
  {
    question: "Is there a mobile app for task submissions?",
    answer:
      "Currently, task submissions are made through the web-based student dashboard, which is mobile-responsive. A dedicated mobile app is on our roadmap but has not launched yet. You can submit tasks from any smartphone browser.",
    category: "Program Structure",
  },

  // ── Certificate ───────────────────────────────────────────
  {
    question: "What certification seals appear on the certificate?",
    answer:
      "Certificates are issued by an MSME Registered & Startup India (DPIIT) Recognized organization. The certificate displays the Mavrrix name along with our MSME Udyam registration reference and DPIIT recognition status. We do not claim AICTE recognition — AICTE only certifies academic institutions, not private internship programs.",
    category: "Certificate",
  },
  {
    question: "How do I download my certificate after completing the program?",
    answer:
      "After all program tasks (and your final project) are graded and approved by your mentor, you will receive a completion notification via email and inside your student dashboard. You can then choose a certificate tier and complete the certificate processing payment. Your digital certificate will be available for download within 48–72 hours of payment confirmation.",
    category: "Certificate",
  },
  {
    question: "Can employers verify my certificate?",
    answer:
      "Yes. Every certificate includes a unique Certificate ID. Employers can verify authenticity at our certificate verification portal (/verify) by entering the certificate ID. The verification page displays the intern name, domain completed, completion date, and issuing organisation. The underlying registration (MSME and DPIIT) can also be verified independently on government portals.",
    category: "Certificate",
  },

  // ── Payments ──────────────────────────────────────────────
  {
    question: "What is the refund policy for certificate payments?",
    answer:
      "Certificate processing fees are non-refundable once the certificate has been issued to you (i.e., the download link has been sent). If the certificate has not yet been issued and you request a refund within 7 days of payment, a full refund will be processed. The assessment fee is refundable only if a technical error on our side prevented you from sitting the assessment. See our full Refund Policy page for details.",
    category: "Payments",
  },
  {
    question: "How is the organisation verified?",
    answer:
      "Mavrrix is registered under the MSME Act via the Udyam Registration portal and is recognised by DPIIT under the Startup India initiative. Both registrations are verifiable on their respective government portals (udyamregistration.gov.in and startupindia.gov.in). Registration numbers will be displayed on the About page once active.",
    category: "Payments",
  },
];
