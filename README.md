# 🌾 AI-Powered Agriculture Crop Advisory Assistant

A production-ready full-stack web application designed for farmers, agricultural advisors, and extension workers. The platform converts structured agricultural inputs—crop category, growth stage, soil metrics, weather parameters, and symptom observations—into clear, priority-ranked, evidence-based AI recommendations powered by Google Gemini.

---

## 🌟 Key Features

* **Authentication & Identity Isolation**: Email/password authentication powered by Supabase Auth. Complete data isolation using Row Level Security (RLS) policies where `auth.uid() = user_id`.
* **Structured Crop Advisory Form**: Comprehensive 6-section input form covering Crop Details, Location, Soil Parameters (pH, N-P-K), Weather/Environment, Farming Context, and Symptom Descriptions.
* **Dual Zod Validation**: Strict validation on both frontend form input and server-side AI output JSON before database persistence.
* **AI Safety & Evidence-Oriented Guidance**: Gemini API model instructions enforce evidence-oriented language, disclaim definitive disease diagnoses, and recommend certified local agronomists for chemical or high-risk decisions.
* **Priority Action Planning**: Advisory outputs feature priority-coded cards (`IMMEDIATE`, `HIGH`, `MEDIUM`, `LOW`), irrigation guidance, nutrient recommendations, disease risk ratings, crop-care timelines, and follow-up farmer questions.
* **Advisory History & Search**: Full history view with search by crop or problem keywords, category filtering, and user-scoped deletion capabilities.
* **Responsive Agricultural UI**: Styled with Tailwind CSS in natural greens and earth neutrals with full mobile support and accessible semantic HTML.

---

## 🏗️ Technology Stack

* **Frontend**: React.js (Vite), React Router v6, Tailwind CSS, Lucide Icons, Zod, React Hook Form, `@supabase/supabase-js`
* **Backend**: Node.js, Express.js, `@google/genai` (Google Gemini SDK), Zod, Cors, Dotenv, Express Rate Limit
* **Database & Auth**: Supabase PostgreSQL with RLS, UUID primary keys, and auto-updated triggers

---

## 🚀 Quick Start Guide

### 1. Prerequisite Setup

Ensure you have Node.js (v18+) and npm installed.

### 2. Environment Configuration

Copy `.env.example` to create local `.env` files for server and client:

```bash
# Server .env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-api-key
PORT=5000
CLIENT_URL=http://localhost:3000

# Client .env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Database Migration

Execute the migration runner to apply `supabase/migrations/001_initial_schema.sql` directly to your Supabase Cloud PostgreSQL database:

```bash
# Run Node.js database migration script
npm run db:migrate
```

Alternatively, copy the contents of [supabase/migrations/001_initial_schema.sql](file:///c:/Users/Swapna%20Boddu/Downloads/BuildToShip/supabase/migrations/001_initial_schema.sql) into your Supabase Dashboard SQL Editor and click **Run**. This sets up the `profiles` and `advisories` tables, indexes, triggers, Row Level Security (RLS) policies, and sample seed data.

### 4. Installation

Run the following command to install dependencies for both client and server:

```bash
npm run install:all
```

### 5. Running the Application

Start the Express backend server and Vite React client:

```bash
# Start backend server (Port 5000)
npm run dev:server

# In a separate terminal, start frontend client (Port 3000)
npm run dev:client
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Repository Structure

```text
BuildToShip/
├── supabase/
│   └── migrations/
│       └── 20260827_initial_schema.sql   # PostgreSQL SQL Schema & RLS
├── server/
│   ├── index.js                          # Express app entrypoint
│   ├── config/supabase.js                # Server Supabase client
│   ├── middleware/
│   │   ├── auth.js                       # JWT authorization middleware
│   │   └── validate.js                   # Zod payload validation middleware
│   ├── schemas/                          # Zod schemas (input, output, profile)
│   ├── services/gemini.js                # @google/genai Gemini service
│   └── routes/                           # Health, Profile, and Advisory routes
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── context/AuthContext.jsx       # Supabase Auth context provider
│       ├── components/                   # Navbar, Footer, Badges, Modals
│       ├── pages/                        # Landing, Login, Register, Dashboard,
│       │                                 # New Advisory, History, Detail, Profile
│       └── utils/                        # Constants and API fetcher
├── .env.example
└── README.md
```

---

## 🔐 Security & Safety Architecture

1. **No Exposed Secrets**: `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` exist strictly on the backend.
2. **Untrusted Identity Protection**: User identity is derived exclusively from verified Supabase Auth JWT tokens (`req.user.id`). Client-provided `user_id` fields are ignored.
3. **Database Isolation**: PostgreSQL Row Level Security policies prevent users from accessing or modifying another user's advisory or profile data.
