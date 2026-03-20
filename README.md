# SAFERIDE(GIGSHIELD) — AI-Powered Insurance Platform for Gig Workers

A modern, responsive web application built with a dark-tech aesthetic that demonstrates an AI-driven insurance solution.

## 🗂️ Project Structure

```
gigshield/
├── index.html      # Main HTML — all pages/sections
├── style.css       # Full design system + responsive styles
├── app.js          # Application logic, calculator, fraud AI, charts
├── vercel.json     # Vercel deployment config
└── README.md
```

## 🚀 Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel` inside the `gigshield/` folder
3. Follow prompts — it auto-detects as a static site

Or drag-and-drop the folder at **vercel.com/new**

## 📄 Pages & Features

| Section | Description |
|---|---|
| **Landing / Hero** | Animated hero, stats, live dashboard preview |
| **Problem** | Why gig workers need specialized insurance |
| **Features** | AI suggestions, fraud detection, instant claims |
| **Plans** | Basic / Standard / Premium plan cards |
| **Calculator** | Interactive sliders → real-time AI premium calc |
| **Fraud Detection** | Click scenarios to run rule-based AI analysis |
| **About** | Tech stack, ML pipeline diagram |
| **Auth Page** | Login + Signup UI with mock JWT |
| **Dashboard** | Metrics, Chart.js graphs, activity feed |
| **Chatbot** | Keyword-based AI assistant (bottom right) |

## ⚙️ Premium Calculation Logic

```
Premium = Base (₹150) + Risk Factor (risk × 1.8) + AI Score (risk × 1.2)

Risk Score inputs:
  - Distance driven per week (km)
  - Working hours per week
  - Shift type: Day / Night (+20pts) / Mixed (+10pts)
  - Weekly earnings (reduces risk)
```

## 🔍 Fraud Detection Rules

- Speed impossibility check (distance/time ratio)
- Duplicate GPS coordinate detection
- Pattern deviation from historical baseline
- Multi-account same-device fingerprint
- Claim timing anomalies

## 🎨 Tech Stack (Frontend)

- **HTML5 / CSS3 / Vanilla JS** — zero build-step required
- **Chart.js** (CDN) — dashboard analytics charts
- **Google Fonts** — Syne (display) + DM Sans (body)
- **CSS Variables** — full design token system
- **IntersectionObserver** — scroll-triggered animations

## 🔮 Backend Integration Points (When Ready)

```
POST /api/auth/login     → JWT token
POST /api/auth/signup    → Create account
GET  /api/dashboard      → User metrics
POST /api/calculator     → Server-side premium calc (scikit-learn)
POST /api/claims         → Submit claim
GET  /api/fraud/check    → ML fraud analysis
```

## 📱 Responsive

- ✅ Mobile (< 768px)
- ✅ Tablet (768–1024px)  
- ✅ Desktop (> 1024px)
