package com.mavrista.service;

import java.security.SecureRandom;
import java.util.List;

/**
 * Domain-aligned project topic pools randomly assigned per student enrollment
 * for Task 4 (Mini-Project) and Task 5 (Capstone).
 */
public final class ProjectTopicCatalog {

    private static final SecureRandom RANDOM = new SecureRandom();

    // ── JAVA BACKEND (Exact 25 Mini-Projects & 25 Capstones) ────────────────
    private static final List<String> JAVA_TASK4_TOPICS = List.of(
            "Library & Book Lending Service",
            "Clinic Appointment Scheduler",
            "Personal Expense & Budget Tracker",
            "Inventory & Warehouse Stock API",
            "Issue / Bug Tracking System (Mini-Jira)",
            "Employee Leave Management Service",
            "Hotel Room Booking API",
            "Student Course Enrollment Service",
            "Gym Membership & Class Scheduler",
            "Restaurant Table Reservation API",
            "Car Rental Management Service",
            "Movie Ticket Booking API",
            "Pet Clinic & Vaccination Tracker",
            "Freelancer Time Tracking & Invoicing API",
            "Equipment Borrowing & Return Service",
            "Customer Support Ticket Desk",
            "Simple Banking Account & Transfer API",
            "Recipe & Meal Planning Service",
            "Task & To-Do List Manager with Tags",
            "Pharmacy Stock & Prescription Tracker",
            "Event RSVP & Guest List Service",
            "Coworking Space Desk Booking API",
            "Vehicle Maintenance & Service Log API",
            "Blood Bank Donor & Inventory Service",
            "Online Polling & Survey API"
    );

    private static final List<String> JAVA_TASK5_TOPICS = List.of(
            "Multi-Vendor E-Commerce & Order Fulfillment Platform",
            "Digital Banking & Wallet Transaction System",
            "Smart Hospital Management & Telemedicine Platform",
            "Real-Time Event Ticketing & Seat Reservation System",
            "Enterprise Supply Chain & Shipment Tracking Platform",
            "Airline Reservation & Loyalty Management System",
            "Insurance Policy & Claims Processing Platform",
            "Learning Management System (LMS) with Video Streaming & Quizzes",
            "Food Delivery & Live Order Dispatch Platform",
            "Ride-Hailing & Fleet Management System",
            "Enterprise HR, Payroll & Recruitment Platform",
            "Real Estate Listing, Mortgage & Virtual Tour Platform",
            "Automated Invoice & Accounts Payable Platform (FinTech)",
            "Multi-Tenant SaaS Project Management Suite",
            "Stock Trading & Portfolio Analytics Platform",
            "Cloud Kitchen Order Aggregator & Kitchen Display System",
            "Smart Parking & Automated Billing System",
            "Enterprise Identity & Access Management (IAM) Service",
            "Subscription Billing & Revenue Management Platform",
            "Crowdfunding & Campaign Milestone Platform",
            "Telecom Billing & Usage Metering System",
            "Waste Management & Route Optimization Platform",
            "Hotel Chain Property Management System (PMS)",
            "B2B Wholesale Marketplace & Credit Line Platform",
            "IoT Energy Grid Monitoring & Alerting Platform"
    );

    // ── WEB & FULL-STACK ────────────────────────────────────────────────────
    private static final List<String> WEB_TASK4_TOPICS = List.of(
            "Course Catalog & Filterable Landing Page",
            "Personal Expense & Budget Web Tracker",
            "Event RSVP & Countdown Micro-Site",
            "Responsive Restaurant Menu & Reservation UI",
            "Job Board Listing & Bookmark App",
            "Quiz & Flashcard Study App",
            "Portfolio & Project Showcase Website",
            "Habit & Daily Study Streak Tracker",
            "Recipe Finder & Meal Planner UI",
            "Clinic Appointment Booking Frontend",
            "Freelancer Time & Invoice Calculator",
            "Movie Watchlist & Rating Board",
            "Weather & Travel Checklist Dashboard",
            "Coworking Desk Availability Page",
            "Community Feedback & Polling Web App"
    );

    private static final List<String> WEB_TASK5_TOPICS = List.of(
            "Multi-Vendor E-Commerce Storefront & Cart Platform",
            "Learning Management System (LMS) Web Portal",
            "Hospital Appointment & Patient Portal",
            "Project Management & Kanban Suite",
            "Real Estate Listing & Search Platform",
            "Food Delivery & Order Tracking Web App",
            "Hotel Booking & Room Availability Platform",
            "Subscription SaaS Analytics Dashboard",
            "Event Ticketing & Seat Selection Web App",
            "Community Q&A & Knowledge Base Platform",
            "HR & Leave Management Web Portal",
            "Crowdfunding Campaign Showcase Platform",
            "Digital Library & Reading Tracker App",
            "B2B Inventory & Supplier Portal",
            "Smart Fitness & Coaching Web Platform"
    );

    // ── DATA SCIENCE & AI ───────────────────────────────────────────────────
    private static final List<String> DATA_AI_TASK4_TOPICS = List.of(
            "Retail Sales Trend & KPI Pipeline",
            "Student Attendance & Performance Analyzer",
            "Customer Churn Data Cleaning Script",
            "E-Commerce Product Rating Insights Pipeline",
            "Hospital Wait-Time Analytics Summary",
            "Flight Delay Aggregation & Report Script",
            "Personal Expense Category Analyzer",
            "Weather & Rainfall Anomaly Pipeline",
            "Movie Genre Box-Office Explorer",
            "HR Attrition Factor Summary Script",
            "Inventory Stock-Out Alert Analyzer",
            "Food Delivery ETA Summary Pipeline",
            "Energy Usage Daily Aggregation Script",
            "Support Ticket Resolution Time Analyzer",
            "Air Quality Index (AQI) Trend Summary"
    );

    private static final List<String> DATA_AI_TASK5_TOPICS = List.of(
            "Customer Churn Prediction & Evaluation System",
            "Credit Risk & Loan Default Scoring Pipeline",
            "Hospital Readmission Risk Analytics Capstone",
            "Demand Forecasting & Inventory Optimization System",
            "Fraud Detection & Imbalanced Classification Pipeline",
            "House Price Prediction & Feature Engineering Capstone",
            "Employee Attrition Prediction & Insights Report",
            "E-Commerce Recommendation Baseline Engine",
            "Energy Consumption Forecasting Capstone",
            "Sentiment Analysis & Review Classification Pipeline",
            "Spam & Phishing Detection Baseline System",
            "Student Dropout Risk Early-Warning System",
            "Insurance Claims Severity Analytics Pipeline",
            "Traffic Congestion Trend Forecasting System",
            "Telecom Usage Anomaly Detection Capstone"
    );

    // ── PYTHON & BACKEND ────────────────────────────────────────────────────
    private static final List<String> PYTHON_TASK4_TOPICS = List.of(
            "Library Lending CLI Manager",
            "Expense & Budget CSV Automation Tool",
            "Log File Analyzer & Error Summarizer",
            "Inventory Reorder Alert Script",
            "Employee Leave Tracker Utility",
            "Student Grade & GPA Report Generator",
            "Appointment Slot Validator CLI",
            "Support Ticket Priority Classifier",
            "Recipe Grocery List Generator",
            "Task & Tag Organizer CLI Tool",
            "Vehicle Maintenance Reminder Utility",
            "Contact Directory Validator & Exporter",
            "Invoice PDF Summary Script",
            "Batch File Renamer & Organizer",
            "Daily Habit Streak Tracker CLI"
    );

    private static final List<String> PYTHON_TASK5_TOPICS = List.of(
            "Automated Invoice & Billing Backend Service",
            "Multi-Tenant Task & Project API Capstone",
            "E-Commerce Order Processing Automation Suite",
            "Smart Hospital Appointment Backend Capstone",
            "Data Ingestion & Validation ETL Service",
            "Support Desk Workflow & SLA Engine",
            "Subscription Usage Metering Platform",
            "Document Verification & Audit Log Service",
            "Airline Booking Rules & Validation Engine",
            "Warehouse Stock Sync & Alert Platform",
            "Fleet Route & Maintenance Tracker Backend",
            "Crowdfunding Milestone Verification API",
            "Online Quiz & Auto-Grading Backend",
            "HR Attendance & Payroll Export System",
            "IoT Sensor Telemetry Validation Service"
    );

    // ── SQL & BI ANALYTICS ──────────────────────────────────────────────────
    private static final List<String> SQL_BI_TASK4_TOPICS = List.of(
            "Retail Revenue by Region KPI Pipeline",
            "Customer Retention & Cohort Summary Script",
            "E-Commerce Order Funnel Aggregation",
            "HR Headcount & Leave Analytics Report",
            "Hospital Department Utilization Summary",
            "Course Enrollment Completion KPI Report",
            "Inventory Turnover Analysis Pipeline",
            "Support Ticket SLA Compliance Summary",
            "Branch Sales Target Comparison Script",
            "Subscription Churn Monthly Summary"
    );

    private static final List<String> SQL_BI_TASK5_TOPICS = List.of(
            "Executive Sales & Margin Analytics Capstone",
            "Multi-Region Supply Chain KPI Platform",
            "Customer Lifetime Value (CLV) Analytics Report",
            "Healthcare Operations & Billing BI Capstone",
            "SaaS Subscription Revenue Analytics Capstone",
            "Banking Transaction & Fraud KPI Dashboard Report",
            "EdTech Student Progress Analytics Platform",
            "Hotel Occupancy & RevPAR Analytics Capstone",
            "Logistics Delay & Fleet Efficiency Report",
            "Telecom Churn & Usage BI Capstone"
    );

    // ── SECURITY & CLOUD ────────────────────────────────────────────────────
    private static final List<String> SEC_CLOUD_TASK4_TOPICS = List.of(
            "Password Policy & Strength Audit Tool",
            "Access Log Anomaly Checker Script",
            "API Input Sanitization Validator",
            "Environment Secret Leak Scanner CLI",
            "Cloud Cost Tag Compliance Checker",
            "HTTP Security Header Audit Utility",
            "File Integrity SHA-256 Verifier",
            "Rate-Limit Simulation & Log Tester",
            "Role Permission Matrix Validator",
            "Backup Checksum Verification Tool"
    );

    private static final List<String> SEC_CLOUD_TASK5_TOPICS = List.of(
            "Enterprise IAM Audit & Policy Verification Suite",
            "Zero-Trust Input Validation & Threat Checker",
            "Cloud Deployment Readiness & Security Scanner",
            "Automated Incident Log Triage Platform",
            "Multi-Service Secrets & Config Governance Tool",
            "Web Application Security Checklist Runner",
            "Container Baseline Hardening Audit Suite",
            "RBAC Access Drift Detection Capstone",
            "Disaster Recovery Backup Verification Platform",
            "API Rate-Limit & Abuse Detection Monitor"
    );

    // ── QA & SOFTWARE TESTING ───────────────────────────────────────────────
    private static final List<String> QA_TASK4_TOPICS = List.of(
            "Login & Auth Boundary Test Suite",
            "Checkout Cart Calculation Test Runner",
            "Form Validation Negative Test Harness",
            "REST API Status Code Verification Script",
            "User Registration Duplicate-Check Suite",
            "Date & Booking Overlap Test Utility",
            "CSV Import Edge-Case Validator Suite",
            "Search Filter Accuracy Test Harness",
            "Password Reset Flow Test Checklist Runner",
            "Discount Coupon Rules Assertion Suite"
    );

    private static final List<String> QA_TASK5_TOPICS = List.of(
            "E-Commerce End-to-End Regression Test Suite",
            "Banking Transfer Validation & SLA QA Capstone",
            "Hospital Booking Workflow Verification Suite",
            "LMS Enrollment & Grading Automated Test Plan",
            "Multi-Role RBAC Security Test Framework",
            "Food Delivery Order Lifecycle QA Capstone",
            "Subscription Billing Edge-Case Test Platform",
            "Airline Reservation Conflict QA Suite",
            "HR Payroll Calculation Verification Suite",
            "API Contract & Negative Testing Capstone"
    );

    private ProjectTopicCatalog() {}

    public static String pickTopic(String domainKey, int taskNumber) {
        List<String> pool = getPool(domainKey, taskNumber);
        return pool.get(RANDOM.nextInt(pool.size()));
    }

    public static List<String> getPool(String domainKey, int taskNumber) {
        boolean capstone = (taskNumber == 5);
        return switch (domainKey) {
            case "JAVA_BACKEND" -> capstone ? JAVA_TASK5_TOPICS : JAVA_TASK4_TOPICS;
            case "WEB_DEV" -> capstone ? WEB_TASK5_TOPICS : WEB_TASK4_TOPICS;
            case "DATA_AI" -> capstone ? DATA_AI_TASK5_TOPICS : DATA_AI_TASK4_TOPICS;
            case "PYTHON_BACKEND" -> capstone ? PYTHON_TASK5_TOPICS : PYTHON_TASK4_TOPICS;
            case "DATA_SQL_BI" -> capstone ? SQL_BI_TASK5_TOPICS : SQL_BI_TASK4_TOPICS;
            case "SECURITY_CLOUD" -> capstone ? SEC_CLOUD_TASK5_TOPICS : SEC_CLOUD_TASK4_TOPICS;
            case "QA_TESTING" -> capstone ? QA_TASK5_TOPICS : QA_TASK4_TOPICS;
            default -> capstone ? JAVA_TASK5_TOPICS : JAVA_TASK4_TOPICS;
        };
    }
}
