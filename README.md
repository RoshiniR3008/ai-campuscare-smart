# AI CampusCare – Smart Campus Problem Solver

**AI CampusCare** is a modern, responsive, static SaaS web application built with **React.js + Vite**, **HTML5**, **CSS3**, **JavaScript**, and **Lucide React** icons. It helps college students, faculty members, and campus administrators report campus issues, receive real-time AI-powered troubleshooting and triage, track complaint lifecycles, and communicate in one centralized platform.

---

## Key Features

- **Role-Based SaaS Workspace (`Student`, `Faculty`, `Campus Admin`)**: Instant demo persona switcher in the top bar plus full account registration & sign-in persisted in `localStorage`.
- **Operations Overview Dashboard**: Gradient Navy/Blue command hero, live KPI cards, weekly intake vs. resolution charts, category breakdown, and priority ticket queue.
- **AI-Assisted Problem Intake**:
  - Real-time rule-based **AI Triage Co-Pilot** predicts category, confidence score, severity, department routing, and target SLA as you type.
  - **Duplicate Detection** scans active tickets in the same building/category and lets users upvote an existing ticket instead of creating duplicates.
  - **Instant Self-Help Deflection** provides step-by-step fixes before submitting a ticket.
- **Complaints & Resolution Tracker**: Filterable table and card-grid views, CSV export, upvoting (`I'm affected too`), 4-stage visual lifecycle timeline, and a **centralized threaded conversation** with AI reply drafting for management.
- **24/7 AI Problem Solver Chat**: Interactive conversational assistant that answers campus queries (library hours, shuttle schedules, emergency contacts), looks up ticket IDs (e.g. `CC-1048`), and pre-fills new complaint tickets directly from chat.
- **Knowledge Base & Analytics**: Searchable self-service playbooks, department SLA metrics, building hotspot insights, and JSON backup/restore for `localStorage`.
- **100% Static & Zero Backend**: No Node.js server after build, no paid APIs, and no secret keys.

---

## Local Development

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

---

## Deploying to GitHub Pages

`vite.config.js` is already configured with `base: './'`, so static assets work automatically whether hosted at `https://<username>.github.io/` or a project subpath like `https://<username>.github.io/ai-campuscare/`.

### Option A: Automatic Deployment with GitHub Actions (Recommended)

A ready-to-use workflow is included at `.github/workflows/deploy.yml`.

1. Create a new GitHub repository and push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: AI CampusCare"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, open your repository and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The **Deploy AI CampusCare to GitHub Pages** workflow runs automatically on every push to `main` and publishes the live URL.

### Option B: Manual Deployment via `gh-pages`

1. Build the static bundle:
   ```bash
   npm run build
   ```
2. Publish the `dist/` directory to the `gh-pages` branch:
   ```bash
   npx gh-pages -d dist
   ```
3. In **Settings → Pages**, set the source to **Deploy from a branch** → `gh-pages` (`/(root)`).
