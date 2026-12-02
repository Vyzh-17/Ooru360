# Ooru360 — Your world, in one place.

> *"Everyone deserves to know what's happening around them."*

**Ooru360** is a modern, responsive, bilingual (**English & தமிழ்**) full-stack news, civic awareness, verified recruitment/opportunity discovery, events, and competitive exam preparation platform built with **React (JavaScript ES6+ only)**, **Vite**, **Tailwind CSS**, **React Router**, and **Firebase**.

---

## Core Architecture

Ooru360 separates **live public news** from **user-owned personal data**:

1. **Live Web News Collector (`/api/live-news` — Zero Bulk DB Storage Required)**
   - Dynamically fetches and normalizes live RSS feeds from approved public sources (**The Hindu** Tamil Nadu/National/Business/Sci-Tech/Sport/Entertainment, **BBC** World/Technology, and **Google News RSS** tailored to the user's selected city/state, World region, and English/Tamil language).
   - **Previous Days' News:** Supports `Live & Latest`, `Today`, `Yesterday`, `Past 7 Days`, `Past 30 Days`, and a **Previous Date** calendar picker (`after:YYYY-MM-DD before:YYYY-MM-DD` query + `Asia/Kolkata` filtering).
   - **Multi-Layer Deduplication:** Removes repeated stories across publishers and homepage sections using URL matching, normalized headline keys, token-similarity checks, and section-level `usedIds` allocation.
   - Runs locally via Vite dev middleware (`vite.config.js`) and in production as a Vercel Serverless Function (`api/live-news.js`).

2. **Firebase Backend (User State, Moderation & Verification)**
   - **Firebase Authentication:** Email/password registration, login, email verification, and password reset.
   - **Cloud Firestore (NoSQL):** Stores user `profiles`, `user_preferences`, `saved_articles` (with compact `article_snapshot` so saved live stories stay accessible), `saved_opportunities`, `applications` tracker & personal notes, `saved_current_affairs`, `quiz_attempts`, `reports`, `notifications`, and admin-verified `opportunities` & `events`.
   - **Firebase Storage:** User avatars (`avatars/`), editorial media (`news-images/`, `event-images/`), and official notification PDFs (`official-docs/`).
   - **Firebase Cloud Functions (`functions/index.js`):** Pure JavaScript v2 functions for AI-assisted **"Explain This"** (`explainArticle`), bilingual translation (`translateContent`), RSS ingestion (`ingestContent` / `scheduledIngest`), and daily deadline reminders (`scheduledDeadlineAlerts`).

---

## Features

- **Editorial Homepage:** Breaking news ticker, personalized time-of-day greeting, Edition Date switcher (Today / Yesterday / Pick Date), Today's Briefing, Nearby News, Tamil Nadu News, India News, World News, Subject Explorer (Politics, Business, Economy, Tech, Science, Environment, Health, Education, Sports, Entertainment), Opportunities preview, Daily Current Affairs preview, and Upcoming Events preview.
- **Location-Prioritized Coverage:** Manual **Country → State → District → City** selector (plus optional GPS lookup) ranking stories by proximity (`City → Nearby Districts → State → India → World`).
- **World Awareness:** Regional explorer covering Asia, Europe, North America, South America, Africa, Middle East, and Oceania.
- **Explain This (AI-Assisted):** 7 perspectives (*Simple language, Why it matters, Ordinary citizens, India impact, State/City impact, Students, Exam aspirants*) with clear AI-generated disclaimers.
- **Opportunities & Recruitment Portal:** Filter by type (Government Jobs, Private Jobs, Internships, Apprenticeships, Scholarships, Fellowships, Hackathons, Training Programs, Competitions, Higher Education, Remote), sector, work mode, experience, location, qualification, organization, and separate **Expired Archive**, plus an **Application Tracker** with status, personal notes, and deadline reminders.
- **Government Exam Preparation Hub:** Daily Current Affairs across 12 subjects (`UPSC`, `TNPSC`, `SSC`, `Banking`, `Railway`, `State Govt`), Daily / Weekly / Monthly revision tabs, downloadable `.md` revision notes, interactive **Daily Quiz** with explanations & history, and optional Exam Dashboard.
- **Events & Global Search:** Filterable local/college/tech/public events, community submissions for moderation, and global search across News, Opportunities, Events, and Current Affairs.
- **User & Admin Dashboards:** Personal workspace (`/dashboard`) and role-protected Admin Console (`/admin`) with Firestore security rule enforcement (`isAdmin()`).

---

## Tech Stack

- **Frontend:** React 19, JavaScript ES6+ (`.js` / `.jsx` only — no TypeScript), Vite 8, Tailwind CSS v4, React Router v7, Lucide React
- **Live News Endpoint:** Node.js RSS aggregator (`server/liveNewsHandler.js`, `vite.config.js` middleware, `api/live-news.js` for Vercel)
- **Backend & Security:** Firebase SDK (`firebase`), Firestore Security Rules (`firestore.rules`), Storage Rules (`storage.rules`), Cloud Functions (`functions/index.js`)

---

## Project Structure

```text
Ooru360/
├── api/
│   └── live-news.js              # Vercel serverless endpoint for live & previous-day news
├── server/
│   └── liveNewsHandler.js        # Shared RSS collector, date-window filter & deduplicator
├── functions/
│   ├── index.js                  # Firebase Cloud Functions (AI Explain, Translate, Alerts)
│   └── package.json
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── events/               # EventCard
│   │   ├── layout/               # Header, MobileBottomNav, Footer
│   │   ├── news/                 # BreakingNewsTicker, NewsCard, ExplainThisPanel
│   │   ├── opportunities/        # OpportunityCard
│   │   └── ui/                   # VerificationBadge, StatusState, LocationModal, ReportModal
│   ├── context/
│   │   └── AppContext.jsx        # Auth, profile, location, EN/TA language, bookmarks & alerts
│   ├── layouts/
│   │   └── MainLayout.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── NewsBrowsePage.jsx    # /local, /india, /world, /news
│   │   ├── ArticlePage.jsx       # /news/:id + Explain This + Report
│   │   ├── OpportunitiesPage.jsx
│   │   ├── OpportunityDetailPage.jsx
│   │   ├── CurrentAffairsPage.jsx
│   │   ├── EventsPage.jsx
│   │   ├── SearchPage.jsx
│   │   ├── AuthPage.jsx
│   │   ├── DashboardPage.jsx
│   │   └── AdminPage.jsx
│   ├── services/                 # firebase.js, newsService.js, opportunitiesService.js, etc.
│   ├── utils/                    # i18n.js, formatters.js, locationHelpers.js, devFallbackData.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── vercel.json
└── vite.config.js
```

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Firebase Web App credentials (found in **Firebase Console → Project settings → Your apps → Web `</>`**):

```env
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
```

> Never put service-account keys or AI API keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `RESEND_API_KEY`) in frontend `.env`.

### 3. Run the App
```bash
npm run dev
```

---

## Firebase Configuration

1. **Enable Authentication:** In Firebase Console → **Authentication → Sign-in method**, enable **Email/Password**.
2. **Create Firestore Database:** Enable **Cloud Firestore**, then publish [`firestore.rules`](firestore.rules) (via Firebase Console → Firestore Database → Rules, or via CLI below).
3. **Enable Storage (optional):** Enable **Firebase Storage** and deploy [`storage.rules`](storage.rules).
4. **Deploy Rules & Indexes via CLI:**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
5. **Promote an Admin Account:**
   Register via `/auth`, then in **Firestore Database → `profiles` → `<your-uid>`**, change `role` from `"citizen"` to `"admin"`. You can then visit `/admin` and click **Seed Starter Content** to populate initial opportunities, events, current affairs, and quiz questions.
6. **Optional Cloud Functions (Blaze Plan):**
   ```bash
   firebase functions:secrets:set GEMINI_API_KEY
   cd functions && npm install && cd ..
   firebase deploy --only functions
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/) with Framework Preset **Vite**.
3. Add the 6 `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
4. `vercel.json` routes `/api/live-news` to [`api/live-news.js`](api/live-news.js) and all client routes to `index.html`.
