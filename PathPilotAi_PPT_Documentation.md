# PathPilotAi — Detailed PPT Documentation

> **Project Name:** PathPilotAi — AI-Powered Career Roadmap Platform  
> **Date:** March 2026  
> **Prepared by:** Rohit Supekar  
> **Technology Stack:** React 19 · Node.js · Express · MySQL · Google Gemini AI

---

## 📋 Table of Contents

| Slide # | Topic |
|---------|-------|
| 1 | Title Slide |
| 2 | Problem Statement |
| 3 | Proposed Solution |
| 4 | Project Objectives |
| 5 | System Architecture |
| 6 | Technology Stack |
| 7 | Database Design (ER Diagram) |
| 8 | Module 1 — User Authentication |
| 9 | Module 2 — AI Career Recommendation Engine |
| 10 | Module 3 — AI Roadmap Generator |
| 11 | Module 4 — Learning Resources Library |
| 12 | Module 5 — AI-Powered Weekly Tests |
| 13 | Module 6 — AI Mentor Chat |
| 14 | Module 7 — Progress Tracking Dashboard |
| 15 | Module 8 — User Profile & Settings |
| 16 | Data Flow Diagram (DFD) |
| 17 | API Architecture |
| 18 | Security Implementation |
| 19 | UI/UX Design Philosophy |
| 20 | Screenshots & Demo |
| 21 | Future Enhancements |
| 22 | Conclusion |
| 23 | References |

---

## Slide 1 — Title Slide

```
PathPilotAi
AI-Powered Career Roadmap Platform

"Discover Your Path. Master Your Future."

Presented by: Rohit Supekar
Course: BCA
College: [Your College Name]
Year: 2026
```

---

## Slide 2 — Problem Statement

### The Challenge Students Face Today

- **Career Confusion:** Over 70% of students in India are unsure about which career path aligns with their skills and interests.
- **No Personalized Guidance:** Traditional career counseling is generic, expensive, and not available 24/7.
- **Scattered Resources:** Learning materials are spread across multiple platforms with no structured path.
- **No Progress Tracking:** Students lack tools to measure their growth and consistency in skill development.
- **Static Test Systems:** Existing assessment tools use fixed question banks with no adaptivity.

### Key Statistics
- 92% of Indian graduates feel career-confused at some point (NASSCOM 2025)
- Only 12% of students get access to professional career counseling
- Students spend 4+ hours searching for the right learning resources

---

## Slide 3 — Proposed Solution

### PathPilotAi — Your AI Career Co-pilot

PathPilotAi is a **full-stack web application** that leverages **Google Gemini AI (2.5 Flash)** to provide:

1. **AI-Driven Career Recommendations** — Analyzes student interests, skills, and academic background to suggest the best-fit career paths with match scores
2. **Personalized AI Roadmaps** — Generates detailed 3-month learning roadmaps with skills, tasks, and projects for each month
3. **Curated Learning Resources** — Filterable resource library with video courses categorized by difficulty and price
4. **Dynamic AI-Generated Tests** — Weekly assessments with AI-generated questions based on the student's course
5. **AI Mentor Chatbot** — 24/7 career advice powered by conversational AI with student context awareness
6. **Visual Progress Tracking** — Interactive charts and analytics to monitor learning journey

---

## Slide 4 — Project Objectives

### Primary Objectives

| # | Objective | Status |
|---|-----------|--------|
| 1 | Build a career recommendation engine using AI that analyzes student profiles | ✅ Completed |
| 2 | Generate personalized, detailed career roadmaps using Gemini AI | ✅ Completed |
| 3 | Implement a curated learning resource library with search and filter functionality | ✅ Completed |
| 4 | Create dynamic weekly assessments with AI-generated questions | ✅ Completed |
| 5 | Develop an AI-powered mentor chatbot for real-time career guidance | ✅ Completed |
| 6 | Build a progress tracking dashboard with visual analytics | ✅ Completed |
| 7 | Implement secure JWT-based authentication system | ✅ Completed |
| 8 | Design a premium, responsive UI with glassmorphism aesthetics | ✅ Completed |

### Secondary Objectives
- Enable PDF download of AI-generated roadmaps
- Build role-based access (Student/Admin)
- Ensure mobile-responsive design across all pages

---

## Slide 5 — System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Frontend)                     │
│          React 19 + Vite + TypeScript + TailwindCSS      │
│    ┌──────────┬──────────┬──────────┬──────────────┐     │
│    │ Landing  │ Dashboard│ Roadmap  │  AI Mentor   │     │
│    │  Page    │   Page   │  Page    │   Chat       │     │
│    ├──────────┼──────────┼──────────┼──────────────┤     │
│    │  Login/  │ Career   │Resources │  Weekly      │     │
│    │  Signup  │ Recommend│  Page    │   Test       │     │
│    └──────────┴──────────┴──────────┴──────────────┘     │
│                         │                                │
│                    Axios HTTP                             │
└─────────────────────────┼───────────────────────────────┘
                          │
                   REST API Calls
                          │
┌─────────────────────────┼───────────────────────────────┐
│                   SERVER (Backend)                        │
│            Node.js + Express.js (Port 5000)               │
│                                                          │
│  ┌──────────────────────────────────────────────────┐    │
│  │              Middleware Layer                      │    │
│  │    CORS │ Morgan │ Body-Parser │ JWT Auth         │    │
│  └──────────────────────────────────────────────────┘    │
│                                                          │
│  ┌──────────────┬──────────────┬──────────────────┐      │
│  │ Auth Routes  │  AI Routes   │  User Routes     │      │
│  │ /api/auth/*  │  /api/ai/*   │  /api/user/*     │      │
│  ├──────────────┼──────────────┼──────────────────┤      │
│  │Test Routes   │Profile Routes│ Resource Routes  │      │
│  │/api/tests/*  │/api/profile/*│ /api/resources/* │      │
│  └──────────────┴──────────────┴──────────────────┘      │
│                          │                               │
│  ┌──────────────────────────────────────────────────┐    │
│  │           Google Gemini AI 2.5 Flash              │    │
│  │   @google/generative-ai SDK                       │    │
│  │   • Career Recommendations                        │    │
│  │   • Roadmap Generation                            │    │
│  │   • Mentor Chat (Multi-turn conversation)         │    │
│  │   • Dynamic Test Question Generation              │    │
│  └──────────────────────────────────────────────────┘    │
└─────────────────────────┼───────────────────────────────┘
                          │
                    MySQL Queries
                          │
┌─────────────────────────┼───────────────────────────────┐
│                  DATABASE (MySQL)                         │
│              Database: career_ai                         │
│                                                          │
│  ┌─────────┬──────────────┬──────────┬───────────┐      │
│  │  users  │student_profs │ roadmaps │ resources │      │
│  ├─────────┼──────────────┼──────────┼───────────┤      │
│  │  tests  │ test_results │ progress │  careers  │      │
│  └─────────┴──────────────┴──────────┴───────────┘      │
└─────────────────────────────────────────────────────────┘
```

---

## Slide 6 — Technology Stack

### Frontend Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.2 | UI component library |
| **TypeScript** | 5.9 | Type-safe JavaScript |
| **Vite** | 8.0 | Build tool & dev server |
| **Tailwind CSS** | 4.2 | Utility-first CSS framework |
| **Framer Motion** | 12.36 | Animations & transitions |
| **Recharts** | 3.8 | Data visualization charts |
| **React Router** | 7.13 | Client-side routing |
| **Axios** | 1.13 | HTTP client for API calls |
| **Lucide React** | 0.577 | Icon library |

### Backend Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 22.x | JavaScript runtime |
| **Express.js** | 5.2 | Web framework |
| **MySQL2** | 3.19 | Database driver |
| **JSON Web Token** | 9.0 | Authentication tokens |
| **bcryptjs** | 3.0 | Password hashing |
| **Google Generative AI** | Latest | Gemini AI SDK |
| **dotenv** | 17.3 | Environment variables |
| **Morgan** | 1.10 | HTTP request logger |
| **CORS** | 2.8 | Cross-origin resource sharing |

### AI Engine

| Component | Detail |
|-----------|--------|
| **Provider** | Google AI (Gemini) |
| **Model** | gemini-2.5-flash |
| **Capabilities** | Text generation, JSON output, multi-turn chat |
| **Use Cases** | Career recommendations, roadmaps, tests, mentoring |

---

## Slide 7 — Database Design

### Entity-Relationship Overview

```
┌──────────────┐     1:1     ┌───────────────────┐
│    users      │────────────│  student_profiles  │
│──────────────│             │───────────────────│
│ id (PK)      │             │ id (PK)           │
│ name         │             │ user_id (FK)      │
│ email        │             │ marks_10          │
│ password     │             │ marks_12          │
│ college      │             │ skills            │
│ course       │             │ interests         │
│ year         │             │ financial_cond    │
│ role         │             │ daily_study_time  │
│ created_at   │             └───────────────────┘
└──────┬───────┘
       │
       │ 1:N
       ├──────────────────┐
       │                  │
┌──────┴───────┐   ┌──────┴───────┐
│   roadmaps    │   │ test_results  │
│──────────────│   │──────────────│
│ id (PK)      │   │ id (PK)      │
│ user_id (FK) │   │ user_id (FK) │
│ career       │   │ test_id (FK) │
│ duration     │   │ score        │
│ roadmap_json │   │ date         │
│ created_at   │   └──────────────┘
└──────────────┘
       │
       │ 1:N
       │
┌──────┴───────┐   ┌──────────────┐   ┌──────────────┐
│   progress    │   │   resources   │   │    tests      │
│──────────────│   │──────────────│   │──────────────│
│ id (PK)      │   │ id (PK)      │   │ id (PK)      │
│ user_id (FK) │   │ title        │   │ question     │
│ module       │   │ link         │   │ optionA-D    │
│ status       │   │ career_path  │   │ correct_opt  │
│ completion%  │   │ difficulty   │   │ career_path  │
│ last_updated │   │ platform     │   └──────────────┘
└──────────────┘   │ price_type   │
                   │ price        │
                   └──────────────┘
```

### Table Summary

| Table | Records | Purpose |
|-------|---------|---------|
| `users` | Dynamic | Stores registered student/admin accounts |
| `student_profiles` | Dynamic | Extended student profile with academic & financial data |
| `roadmaps` | Dynamic | AI-generated career roadmaps stored as JSON |
| `resources` | Static/Dynamic | Curated learning resources with metadata |
| `tests` | Static | Static question bank for career-specific tests |
| `test_results` | Dynamic | Student test scores & history |
| `progress` | Dynamic | Module-wise completion tracking |
| `careers` | Static | Career definitions with scoring formulas |

---

## Slide 8 — Module 1: User Authentication

### Features
- **Signup** with name, email, password, college, course, and year
- **Login** with email & password
- **JWT Token** generation on successful login
- **Password Hashing** using bcryptjs (10 salt rounds)
- **Role-based Access** — Student / Admin roles

### Technical Implementation
```
Signup Flow:
  User fills form → POST /api/auth/signup → Hash password → 
  Store in MySQL → Return JWT token

Login Flow:
  User enters credentials → POST /api/auth/login → 
  Verify password (bcrypt.compare) → Generate JWT → 
  Return token + user data (name, email, course, college)
```

### Security Measures
- Passwords are **never stored in plaintext** — bcryptjs with 10 salt rounds
- JWT tokens contain: `{ id, email, course, college }` — signed with secret key
- Token expiry: 30 days
- All protected routes validate token via `authMiddleware.js`

---

## Slide 9 — Module 2: AI Career Recommendation Engine

### How It Works

```
Step 1: Student answers 5 YES/NO questions
        Categories: Creative, Logic, Data, Psychology, Hardware

Step 2: Answers are mapped to interest categories
        e.g., "Yes" to Q1 (UI design) → "creative"
        e.g., "Yes" to Q2 (algorithms) → "logic"

Step 3: Interests sent to Gemini AI with student context
        POST /api/ai/career-recommendation
        Body: { interests, skills, year, course }

Step 4: Gemini 2.5 Flash generates 3 career recommendations
        with match scores and descriptions

Step 5: Results displayed as interactive cards
        with "Generate Roadmap" CTA buttons
```

### AI Prompt Engineering
```
"Based on the following student details, recommend 3 career paths 
with match scores and brief descriptions.
Interests: [creative, logic]
Skills: [Critical thinking]
Academic Year: [1st Year]
Course: [BCA]

Respond ONLY with a JSON array of objects like: 
[{"title": "Web Development", "score": 85, "description": "..."}]"
```

### Sample AI Output
| Career | Score | Description |
|--------|-------|-------------|
| Software Developer | 90% | Designing, developing, and deploying software applications |
| Data Analyst | 82% | Transforming raw data into meaningful business insights |
| Cloud Engineer | 78% | Building and managing cloud infrastructure solutions |

---

## Slide 10 — Module 3: AI Roadmap Generator

### Features
- **3-Month Structured Roadmap** — Month-wise skills, tasks, and projects
- **Career-Specific Content** — Custom roadmap based on chosen career path
- **PDF Download** — Print-ready roadmap via browser print function
- **Database Persistence** — Roadmaps saved in MySQL for future reference

### Roadmap Structure (AI-Generated)
```json
{
  "Month 1": {
    "title": "Foundation & Core Concepts",
    "skills": ["HTML5", "CSS3", "JavaScript ES6"],
    "tasks": ["Build 3 static pages", "Learn Git basics"],
    "projects": ["Personal Portfolio Website"]
  },
  "Month 2": {
    "title": "Frameworks & Advanced Concepts",
    "skills": ["React.js", "Node.js", "REST APIs"],
    "tasks": ["Build full-stack app", "Deploy to cloud"],
    "projects": ["E-commerce Dashboard"]
  },
  "Month 3": {
    "title": "Mastery & Job Preparation",
    "skills": ["System Design", "Testing", "CI/CD"],
    "tasks": ["Open source contribution", "Mock interviews"],
    "projects": ["Production-grade SaaS Application"]
  }
}
```

---

## Slide 11 — Module 4: Learning Resources Library

### Features
- **Search Functionality** — Real-time search by title and platform
- **Category Filtering** — Filter by: All, Frontend, Backend, AI/ML, Design
- **Direct Video Links** — "Watch Video" buttons open resources in new tabs
- **Price Tagging** — Free / Cheap / Paid indicators

### Resource Data Structure
| Field | Type | Example |
|-------|------|---------|
| Title | String | "React Crash Course 2024" |
| Platform | String | "YouTube" |
| Category | String | "frontend" |
| Link | URL | "https://youtube.com/watch?v=..." |
| Price | Enum | "Free" / "Cheap" / "Paid" |

---

## Slide 12 — Module 5: AI-Powered Weekly Tests

### Features
- **Dynamic Question Generation** — Questions generated by Gemini AI based on student's course
- **5-Minute Timer** — Countdown with visual urgency (turns red under 60s)
- **Real-time Score Calculation** — Instant results with percentage
- **Retry Capability** — Students can retake with fresh AI-generated questions
- **Progress Bar** — Visual question progression indicator

### Test Flow
```
1. Student clicks "Start Assessment"
2. Frontend sends POST /api/ai/generate-test with { topic: user.course }
3. Gemini AI generates 5 MCQ questions with correct answers
4. Questions displayed one-by-one with animated transitions
5. Timer counts down from 5:00
6. Score calculated and displayed with pass/fail status (80% passing)
7. Option to retry (generates new questions)
```

### AI Question Format
```json
[
  {
    "id": 1,
    "question": "What is the primary purpose of React's Virtual DOM?",
    "options": [
      "To directly manipulate the browser DOM",
      "To improve performance by minimizing DOM updates",
      "To replace HTML entirely",
      "To manage server-side rendering"
    ],
    "correct": 1
  }
]
```

---

## Slide 13 — Module 6: AI Mentor Chat

### Features
- **Conversational AI** — Multi-turn chat with conversation history
- **Student Context Awareness** — AI knows student's interests, skills, and financial condition
- **Real-time Responses** — Streaming-like experience with typing indicator
- **Quick Actions** — Pre-defined prompts: "Review Roadmap", "Generate Task", "Find Resources", "Explain Concept"
- **Chat History** — Previous messages maintained throughout the session

### How the AI Mentor Works
```
1. Student sends a message
2. Backend fetches student profile from DB (interests, skills, finances)
3. System prompt constructed with student context
4. Full conversation history sent to Gemini 2.5 Flash
5. AI generates personalized, encouraging career advice
6. Response displayed in chat bubble with typing animation
```

### System Prompt Template
```
"You are an AI Career Mentor. You are helping a student with:
 Interests: Web Development, AI
 Skills: Python, JavaScript
 Financial Condition: Middle Class
 
 Provide helpful, encouraging, and specific career advice.
 Keep responses concise."
```

---

## Slide 14 — Module 7: Progress Tracking Dashboard

### Features
- **Interactive Charts** — Area charts and bar charts using Recharts
- **Dynamic Stats Cards** — Lessons Done, Weekly Tests, Avg Score, Learning Hours
- **API-Driven Data** — Real data from `/api/user/dashboard` endpoint
- **Roadmap Snapshot** — Current month's tasks displayed with completion bars
- **Learning Activity Graph** — Weekly score trends visualization

### Dashboard API Response
```json
{
  "success": true,
  "dashboard": {
    "roadmap": { "career": "Software Engineer", "roadmapData": {...} },
    "activity": [
      { "name": "Test 1", "score": 80, "hours": 15 },
      { "name": "Test 2", "score": 60, "hours": 20 }
    ],
    "stats": {
      "lessonsDone": 10,
      "totalTests": 2,
      "avgScore": 70,
      "totalHours": 35
    }
  }
}
```

---

## Slide 15 — Module 8: User Profile & Settings

### Features
- **Profile View** — Display user's name, email, college, and course
- **Edit Capability** — Update personal information
- **Avatar Display** — User initials avatar with gradient background
- **Logout** — Clear JWT token and redirect to login page

---

## Slide 16 — Data Flow Diagram (DFD)

### Level 0 (Context Diagram)
```
                    ┌──────────────┐
  Student ─────────→│  PathPilotAi │─────────→ Student
  (Input:           │   System     │           (Output:
   Answers,         └──────┬───────┘            Recommendations,
   Messages,               │                    Roadmaps,
   Credentials)            │                    Test Results,
                    ┌──────┴───────┐            Chat Responses)
                    │  Google      │
                    │  Gemini AI   │
                    └──────────────┘
```

### Level 1 (Main Processes)
```
┌─────────┐   credentials    ┌──────────────┐   user data    ┌────────┐
│ Student │─────────────────→│ 1.0 Auth     │──────────────→│ Users  │
│         │                  │   System     │               │  DB    │
│         │   answers        ├──────────────┤               └────────┘
│         │─────────────────→│ 2.0 Career   │─── prompt ──→ Gemini AI
│         │                  │   Recommend  │←── results ──┘
│         │                  ├──────────────┤               ┌────────┐
│         │   career choice  │ 3.0 Roadmap  │──────────────→│Roadmaps│
│         │─────────────────→│   Generator  │               │  DB    │
│         │                  ├──────────────┤               └────────┘
│         │   message        │ 4.0 AI       │
│         │─────────────────→│   Mentor     │─── chat ────→ Gemini AI
│         │                  ├──────────────┤
│         │   test start     │ 5.0 Test     │               ┌────────┐
│         │─────────────────→│   Engine     │──────────────→│Results │
│         │                  ├──────────────┤               │  DB    │
│         │   view           │ 6.0 Progress │               └────────┘
│         │─────────────────→│   Tracker    │
└─────────┘                  └──────────────┘
```

---

## Slide 17 — API Architecture

### Complete API Endpoints

#### Authentication (`/api/auth`)
| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| POST | `/api/auth/signup` | Register new student | ❌ |
| POST | `/api/auth/login` | Login & get JWT token | ❌ |

#### AI Services (`/api/ai`)
| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| POST | `/api/ai/career-recommendation` | Get AI career suggestions | ✅ JWT |
| POST | `/api/ai/generate-roadmap` | Generate career roadmap | ✅ JWT |
| POST | `/api/ai/chat` | AI mentor conversation | ✅ JWT |
| POST | `/api/ai/generate-test` | Generate quiz questions | ✅ JWT |

#### User Data (`/api/user`)
| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/user/dashboard` | Fetch dashboard analytics | ✅ JWT |

#### Other Endpoints
| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| GET | `/api/resources` | Fetch learning resources | ✅ JWT |
| GET | `/api/tests` | Fetch static tests | ✅ JWT |
| POST | `/api/tests/submit` | Submit test result | ✅ JWT |
| GET/PUT | `/api/profile` | Student profile CRUD | ✅ JWT |
| GET | `/api/progress` | Fetch progress data | ✅ JWT |

---

## Slide 18 — Security Implementation

### Security Layers

| Layer | Implementation | Description |
|-------|---------------|-------------|
| **Password Security** | bcryptjs (10 rounds) | Passwords hashed before storing in DB |
| **Authentication** | JWT (JSON Web Tokens) | Stateless token-based auth with 30-day expiry |
| **Authorization** | authMiddleware.js | Every protected route validates JWT token |
| **CORS** | Express CORS middleware | Controls cross-origin requests |
| **Environment Vars** | dotenv | API keys & secrets never hardcoded |
| **Input Validation** | Server-side checks | Prevents SQL injection & XSS |
| **Error Handling** | Global error handler | Never exposes stack traces in production |

### JWT Token Flow
```
  ┌──────┐                    ┌──────────┐                 ┌────────┐
  │Client│                    │  Server  │                 │  MySQL │
  └──┬───┘                    └────┬─────┘                 └───┬────┘
     │   POST /login (email,pwd) │                            │
     │──────────────────────────→│                            │
     │                           │  SELECT user WHERE email   │
     │                           │───────────────────────────→│
     │                           │     user row returned      │
     │                           │←───────────────────────────│
     │                           │  bcrypt.compare(pwd,hash)  │
     │                           │                            │
     │   { token: "eyJ...",     │  jwt.sign({ id, email })   │
     │     user: {...} }        │                             │
     │←──────────────────────────│                            │
     │                           │                            │
     │  GET /api/user/dashboard  │                            │
     │  Header: Bearer eyJ...   │                            │
     │──────────────────────────→│                            │
     │                           │  jwt.verify(token,secret)  │
     │                           │  req.user = decoded        │
     │                           │  → proceed to controller   │
     │                           │                            │
```

---

## Slide 19 — UI/UX Design Philosophy

### Design Principles

| Principle | Implementation |
|-----------|---------------|
| **Dark Theme** | Rich dark background (#0B0B0F) with high contrast text |
| **Glassmorphism** | Semi-transparent cards with backdrop blur effects |
| **Gradient Accents** | Primary (#7F5AF0 purple) to Secondary (#2CB67D green) |
| **Micro-Animations** | Framer Motion — fade-in, scale, slide transitions |
| **Responsive Design** | Mobile-first approach with Tailwind breakpoints |
| **Typography** | Inter font family for clean readability |
| **Color System** | CSS custom properties for consistent theming |

### Color Palette
```
Primary:    #7F5AF0  (Purple)
Secondary:  #2CB67D  (Green)
Accent:     #E16BDC  (Pink)
Background: #0B0B0F  (Near Black)
Card:       #121218  (Dark Gray)
Muted:      #A1A1AA  (Light Gray)
Border:     rgba(255, 255, 255, 0.05)
```

### Key UI Components
- **Glass Cards** — `backdrop-filter: blur(20px)` with subtle borders
- **Gradient Buttons** — Primary and secondary gradient CTAs
- **Animated Transitions** — Page transitions, card hover effects, progress bars
- **Interactive Charts** — Recharts with custom dark theme styling
- **Responsive Sidebar** — Fixed sidebar navigation with active state indicators

---

## Slide 20 — Screenshots & Demo

### Key Screens

1. **Landing Page** — Hero section with animated dashboard preview, feature grid, CTAs
2. **Login / Signup** — Glassmorphic forms with validation feedback
3. **Student Dashboard** — Stats cards, learning activity chart, recommended resources, roadmap snapshot
4. **Career Recommendation** — Interactive YES/NO quiz, AI-generated career cards with match scores
5. **AI Roadmap** — 3-month timeline with expandable skills, tasks, and projects
6. **Learning Resources** — Filterable, searchable resource library with video links
7. **Weekly Test** — Timed MCQ quiz with animated question transitions, score summary
8. **AI Mentor Chat** — Real-time chat interface with typing indicators, quick actions sidebar
9. **Progress Tracker** — Area charts, bar charts, and performance statistics
10. **Profile Settings** — User info display and edit form

---

## Slide 21 — Future Enhancements

### Phase 2 Roadmap

| Feature | Description | Priority |
|---------|-------------|----------|
| **Resume Builder** | AI-generated resume based on student profile and skills | High |
| **Real-time Notifications** | Push notifications for test reminders and milestones | High |
| **Peer Community** | Forum for students to discuss career paths and share resources | Medium |
| **Admin Dashboard** | Analytics panel for admins to manage users, resources, and tests | Medium |
| **Mobile App** | React Native version for iOS and Android | Medium |
| **Interview Prep** | AI-powered mock interview simulator with feedback | High |
| **Certification Tracking** | Integration with online certification platforms | Low |
| **Multi-language Support** | Hindi, Marathi, and other regional languages | Medium |
| **Gamification** | Badges, streaks, and leaderboards for motivation | Low |
| **Company Partnerships** | Direct job/internship listings from partner companies | High |

---

## Slide 22 — Conclusion

### Summary

- **PathPilotAi** successfully addresses the critical gap in personalized career guidance for students
- Leverages cutting-edge **Google Gemini 2.5 Flash AI** for intelligent, context-aware recommendations
- Built with a modern, production-grade tech stack: **React 19 + Node.js + MySQL**
- Features an award-worthy **glassmorphic dark-theme UI** with smooth animations
- Provides a **complete career development ecosystem**: recommendation → roadmap → resources → tests → mentoring → tracking
- **Scalable architecture** ready for future enhancements and increased user load

### Key Takeaways
1. AI-driven personalization makes career guidance accessible to every student
2. Structured roadmaps convert career aspirations into actionable learning plans
3. Continuous assessment ensures students stay on track and validate their skills
4. 24/7 AI mentoring provides instant support without cost barriers

> *"PathPilotAi doesn't just guide careers — it builds confidence in the journey."*

---

## Slide 23 — References

| # | Reference |
|---|-----------|
| 1 | Google AI — Gemini API Documentation: https://ai.google.dev/docs |
| 2 | React Official Documentation: https://react.dev |
| 3 | Node.js Official Documentation: https://nodejs.org/docs |
| 4 | Express.js Guide: https://expressjs.com |
| 5 | MySQL Reference Manual: https://dev.mysql.com/doc |
| 6 | Tailwind CSS v4 Documentation: https://tailwindcss.com/docs |
| 7 | Framer Motion API: https://www.framer.com/motion |
| 8 | JWT Introduction: https://jwt.io/introduction |
| 9 | Recharts Documentation: https://recharts.org |
| 10 | Vite Build Tool: https://vite.dev |
| 11 | NASSCOM Future Skills Report 2025 |
| 12 | India Skills Report 2026 — Wheebox |

---

## 📂 Project Structure Reference

```
PathPilotAi/
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx       # Public landing page
│   │   │   ├── LoginPage.tsx         # Login form
│   │   │   ├── SignupPage.tsx        # Registration form
│   │   │   ├── StudentDashboard.tsx  # Main dashboard
│   │   │   ├── RecommendationPage.tsx# AI career quiz
│   │   │   ├── RoadmapPage.tsx       # AI roadmap viewer
│   │   │   ├── ResourcesPage.tsx     # Learning resources
│   │   │   ├── TestPage.tsx          # Weekly assessment
│   │   │   ├── ChatPage.tsx          # AI mentor chat
│   │   │   ├── ProgressPage.tsx      # Progress analytics
│   │   │   └── ProfilePage.tsx       # User settings
│   │   ├── components/
│   │   │   └── layouts/
│   │   │       ├── DashboardLayout.tsx
│   │   │       └── Sidebar.tsx
│   │   ├── lib/
│   │   │   └── utils.ts
│   │   ├── App.tsx                   # Router configuration
│   │   └── index.css                 # Global styles & theme
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                          # Node.js Backend
│   ├── controllers/
│   │   ├── authController.js         # Signup/Login logic
│   │   ├── aiController.js           # Gemini AI integration
│   │   ├── userController.js         # Dashboard data
│   │   ├── profileController.js      # Profile CRUD
│   │   ├── testController.js         # Test management
│   │   ├── resourceController.js     # Resources API
│   │   ├── progressController.js     # Progress tracking
│   │   └── adminController.js        # Admin operations
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── aiRoutes.js
│   │   ├── userRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── testRoutes.js
│   │   ├── resourceRoutes.js
│   │   ├── progressRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js         # JWT verification
│   ├── config/
│   │   └── db.js                     # MySQL connection
│   ├── app.js                        # Express server entry
│   ├── .env                          # Environment variables
│   └── package.json
│
├── schema.sql                        # Database schema
└── README.md                         # Project documentation
```

---

> **End of PPT Documentation**  
> *PathPilotAi — Design Your Dream Career.*
