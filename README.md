# 🏥 MedVault – Centralized Digital Medical Records

A production-quality web application that stores a person's essential medical information
in one secure place and provides **QR-based emergency access** for first responders.


**🚀 Live Demo:** [MedVault – Healthcare Management Platform](https://medvault-ashok.netlify.app)

**💻 Backend API:** https://medvault-backend-sax5.onrender.com




![Tech Stack](https://img.shields.io/badge/React-18-blue)
![Tech Stack](https://img.shields.io/badge/TypeScript-5-blue)
![Tech Stack](https://img.shields.io/badge/Node.js-20-green)
![Tech Stack](https://img.shields.io/badge/Express-4-green)
![Tech Stack](https://img.shields.io/badge/PostgreSQL-16-blue)
![Tech Stack](https://img.shields.io/badge/Tailwind-3-teal)

---

## 📋 Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Prerequisites](#-prerequisites)
4. [Quick Start (Docker)](#-quick-start-docker)
5. [Manual Setup (Step by Step)](#-manual-setup)
6. [Demo Credentials](#-demo-credentials)
7. [Testing the QR Flow End-to-End](#-testing-the-qr-flow)
8. [API Reference](#-api-reference)
9. [Project Structure](#-project-structure)
10. [Running Tests](#-running-tests)
11. [Troubleshooting](#-troubleshooting)
12. [Security](#-security)

---

## ✨ Features

### Core
- **Medical Profile**: Blood group, allergies, conditions, medications (AES-256-GCM encrypted at rest)
- **Medical Reports**: Upload PDF/JPG/PNG (10MB max, magic-number validated), search, filter, download
- **Emergency Contacts**: CRUD with primary contact, click-to-call from emergency view
- **QR Emergency Access**: Unique QR per user → public endpoint returns ONLY life-saving data (no login)
- **Two-Tier Access**: Tier 1 (public emergency) vs Tier 2 (authenticated full profile)
- **Doctor Sharing**: Patients grant/revoke doctor access with optional expiry
- **Access Logs**: Full audit trail of who accessed what and when
- **Admin Panel**: User management, system stats (no access to medical data content)

### AI-Powered (optional, requires API key)
- **Report Summarizer**: Upload PDF/image → AI plain-language summary
- **Auto-Fill Profile**: Extract medications/conditions from prescriptions
- **Drug-Allergy Checker**: AI + local rules fallback for interaction warnings
- **Multilingual Emergency Card**: English/Hindi toggle on emergency page
- **Health Chatbot**: Grounded on user's own records, with safety disclaimers

### Security
- bcrypt (cost 12) password hashing
- JWT access (15min) + refresh (7d, httpOnly cookie) token rotation
- AES-256-GCM encryption for sensitive medical fields
- Rate limiting (login: 5/15min, emergency: 10/min)
- IDOR protection on all endpoints
- File upload: MIME + extension + magic-number validation
- Helmet, CORS whitelist, input validation (Zod)
- Generic 404 on invalid QR tokens (no info leakage)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript, Vite, React Router, Axios, Tailwind CSS, React Hook Form + Zod |
| Backend | Node.js 20 + Express + TypeScript |
| Database | PostgreSQL 16 (plain `pg` driver, SQL migrations) |
| Auth | JWT (access + refresh), bcrypt |
| File Storage | Local `/uploads` with Multer |
| QR | `qrcode` (generation), `html5-qrcode` (scanning) |
| AI | OpenAI / Anthropic API (configurable, graceful fallback) |
| DevOps | Docker + docker-compose |

---

## 📦 Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| **Node.js** | ≥ 18 | [nodejs.org](https://nodejs.org) |
| **npm** | ≥ 9 | Comes with Node.js |
| **PostgreSQL** | ≥ 14 | [postgresql.org](https://www.postgresql.org/download/) |
| **Docker** (optional) | ≥ 20 | [docker.com](https://www.docker.com/get-started) |

---

## 🚀 Quick Start (Docker)

If you have Docker installed, this is the fastest way:

```bash
# 1. Go to the project folder
cd medvault

# 2. Create env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Generate lock files (needed by the Dockerfiles' `npm ci`)
(cd backend && npm install) && (cd frontend && npm install)

# 4. Start everything
docker-compose up --build

# 5. Access the app
# Frontend: http://localhost:3000
# Backend:  http://localhost:4000
# API Docs: http://localhost:4000/api/v1/docs
```

> **Note:** Run migrations and seed demo data with:
> `docker-compose exec backend node dist/db/migrations/runner.js` and
> `docker-compose exec backend node dist/db/seed.js`

---

## 🔧 Manual Setup

### Step 1: Database

```bash
# Start PostgreSQL and create the database
psql -U postgres

CREATE DATABASE medvault;
CREATE USER medvault WITH PASSWORD 'medvault_secret_2024';
GRANT ALL PRIVILEGES ON DATABASE medvault TO medvault;
\c medvault
GRANT ALL ON SCHEMA public TO medvault;
\q
```

### Step 2: Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env if your PostgreSQL credentials differ

# Run migrations
npm run migrate

# Seed demo data
npm run seed

# Start development server
npm run dev
```

You should see:

```
🚀 MedVault API server running on port 4000
📋 Environment: development
```

### Step 3: Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

You should see:

```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

### Step 4: Open the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/v1
- API Docs: http://localhost:4000/api/v1/docs
- Health Check: http://localhost:4000/health

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@medvault.app | Patient123! |
| Doctor | doctor@medvault.app | Doctor123! |
| Admin | admin@medvault.app | Admin123! |

The patient account comes pre-loaded with:
- Blood group: B+
- Allergies: Penicillin, Peanuts, Latex
- Conditions: Type 2 Diabetes, Hypertension, Asthma
- Medications: Metformin 500mg, Amlodipine 5mg, Salbutamol Inhaler
- 2 emergency contacts
- Active QR code
- Doctor access granted to Dr. Priya Sharma

---

## 📱 Testing the QR Flow

### On the Same Computer (Quick Test)

1. Login as patient at http://localhost:5173/login
2. Go to **My QR Code** page
3. Copy the **Emergency URL** shown on the page
4. Open that URL in a new browser tab (or incognito window)
5. You should see the emergency medical information page

### On Your Phone (Real-World Test)

#### Option A: Same Wi-Fi Network

1. Find your computer's local IP:
   - **Windows**: `ipconfig` → look for IPv4 (e.g., `192.168.1.100`)
   - **Mac/Linux**: `ifconfig` or `ip addr` → look for inet (e.g., `192.168.1.100`)

2. Update `backend/.env`:
   ```
   FRONTEND_URL=http://192.168.1.100:5173
   APP_URL=http://192.168.1.100:4000
   ```

3. Update `frontend/.env`:
   ```
   VITE_API_URL=http://192.168.1.100:4000/api/v1
   ```

4. Restart both servers

5. On your phone browser, go to `http://192.168.1.100:5173`

6. Login, go to **My QR Code**, and note the emergency URL

7. Open the emergency URL on your phone — you'll see the mobile-optimized emergency page

#### Option B: Using ngrok (Best for Testing Anywhere)

1. Install ngrok: https://ngrok.com/download

2. Start your backend and frontend normally

3. Expose the frontend:
   ```bash
   ngrok http 5173
   ```

4. Copy the ngrok URL (e.g., `https://abc123.ngrok.io`)

5. Update `backend/.env`:
   ```
   FRONTEND_URL=https://abc123.ngrok.io
   ```

6. Restart the backend

7. Login on your phone using the ngrok URL, download the QR, and scan it with your phone camera

### Scanning the QR

- **On iPhone**: Open Camera app → point at QR → tap the notification
- **On Android**: Open Camera or Google Lens → point at QR
- The emergency page loads instantly with blood group, allergies, conditions, medications, and big "CALL" buttons

---

## 📡 API Reference

Base URL: `/api/v1`

### Authentication

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | ❌ | Register (auto-creates profile + QR) |
| POST | `/auth/login` | ❌ | Login (rate-limited: 5/15min) |
| POST | `/auth/logout` | ❌ | Clear refresh cookie |
| POST | `/auth/refresh` | 🍪 | Rotate tokens |
| GET | `/auth/me` | ✅ | Current user |
| POST | `/auth/change-password` | ✅ | Change password |
| POST | `/auth/forgot-password` | ❌ | Request reset link |
| POST | `/auth/reset-password` | ❌ | Reset with token |

### Profile

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/profile` | ✅ | Get medical profile (decrypted) |
| PUT | `/profile` | ✅ | Update medical profile |
| PUT | `/profile/user` | ✅ | Update user info |
| GET | `/profile/completeness` | ✅ | Profile completeness % |

### Reports

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/reports` | ✅ | List (filter by type, search, paginate) |
| POST | `/reports` | ✅ | Upload (multipart, 10MB max) |
| GET | `/reports/:id` | ✅ | Get report metadata |
| GET | `/reports/:id/download` | ✅ | Stream file |
| PUT | `/reports/:id` | ✅ | Update metadata |
| DELETE | `/reports/:id` | ✅ | Delete report + file |

### Emergency Contacts

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/contacts` | ✅ | List contacts |
| POST | `/contacts` | ✅ | Create contact |
| PUT | `/contacts/:id` | ✅ | Update contact |
| DELETE | `/contacts/:id` | ✅ | Delete contact |

### QR Code

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/qr` | ✅ | Get QR image (base64) + URL |
| GET | `/qr/download` | ✅ | Download PNG |
| POST | `/qr/regenerate` | ✅ | New token (invalidates old) |
| PATCH | `/qr/toggle` | ✅ | Activate/deactivate |

### Emergency (PUBLIC)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/emergency/:token` | ❌ | Life-saving data only (rate-limited: 10/min) |

### Sharing

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| POST | `/sharing/grant` | ✅ | patient | Grant doctor access |
| DELETE | `/sharing/revoke/:id` | ✅ | patient | Revoke access |
| GET | `/sharing/granted` | ✅ | patient | List granted access |
| GET | `/sharing/patients` | ✅ | doctor | List shared patients |
| GET | `/sharing/patients/:userId` | ✅ | doctor | View patient full profile |

### Access Logs

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/access-logs` | ✅ | Who accessed my data |

### Admin

| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| GET | `/admin/stats` | ✅ | admin | System statistics |
| GET | `/admin/users` | ✅ | admin | List all users |
| PATCH | `/admin/users/:id/toggle` | ✅ | admin | Activate/deactivate |
| GET | `/admin/activity` | ✅ | admin | Recent activity |

### AI (requires consent + API key)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/ai/summarize` | ✅ | Summarize uploaded report |
| POST | `/ai/autofill` | ✅ | Auto-fill from document |
| POST | `/ai/drug-check` | ✅ | Drug-allergy conflict check |
| POST | `/ai/translate` | ✅ | Translate emergency card |
| POST | `/ai/chat` | ✅ | Health assistant chat |
| PATCH | `/ai/consent` | ✅ | Toggle AI consent |

### Documentation

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/docs` | ❌ | OpenAPI/Swagger spec |

---

## 📁 Project Structure

```
medvault/
├── docker-compose.yml
├── README.md
├── SECURITY.md
├── .gitignore
│
├── backend/
│   ├── package.json, tsconfig.json, jest.config.js, .env.example, Dockerfile
│   ├── uploads/                # Uploaded files (gitignored)
│   └── src/
│       ├── index.ts, app.ts
│       ├── config/             # Database, CORS, env config
│       ├── db/                 # migrations (8 files + runner) and seed.ts
│       ├── middleware/         # Auth, authorize, rate-limit, upload, validate, error handler
│       ├── routes/             # 10 route files + index
│       ├── controllers/        # 10 controller files
│       ├── services/           # 11 service files (business logic)
│       ├── validators/         # Zod schemas
│       ├── utils/              # Encryption, JWT, hashing, QR, file utils
│       ├── types/
│       └── tests/              # Jest + Supertest (auth, emergency, IDOR)
│
└── frontend/
    ├── package.json, vite.config.ts, vitest.config.ts, tailwind.config.js
    ├── .env.example, Dockerfile, nginx.conf
    └── src/
        ├── main.tsx, App.tsx, index.css
        ├── components/         # ui (12), layout (5), guards (2)
        ├── pages/              # 19 pages
        ├── context/            # Auth, Theme, Toast
        ├── hooks/
        ├── services/           # Axios API layer
        ├── utils/
        ├── routes/             # AppRouter (lazy-loaded, role-guarded)
        └── tests/              # Vitest + RTL
```

---

## 🧪 Running Tests

### Backend Tests

```bash
cd backend

# Make sure the database is running and seeded
npm run migrate
npm run seed

# Run tests
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

---

## 🔧 Troubleshooting

**"Connection refused" on port 5432** — PostgreSQL is not running. Start the service
(Mac: `brew services start postgresql`, Linux: `sudo systemctl start postgresql`, Windows: Services → PostgreSQL).

**"password authentication failed for user medvault"** — Re-run the database creation commands in Step 1.

**"relation 'users' does not exist"** — Run `cd backend && npm run migrate`.

**Empty database** — Run `cd backend && npm run seed`.

**Frontend shows "Network Error"** — Make sure the backend is running and `frontend/.env` has
`VITE_API_URL=http://localhost:4000/api/v1`. Restart the frontend dev server after changing `.env`.

**QR code shows localhost URL but testing on phone** — Use your local IP or ngrok (see "Testing the QR Flow").

**AI features show mock responses** — No API key configured. Add `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` to `backend/.env`.

**"File too large" on upload** — Limit is 10MB per file.

**Port already in use** — Backend (4000): `lsof -i :4000` then `kill -9 <PID>`; Frontend (5173): `lsof -i :5173` then `kill -9 <PID>`.

---

## 🌍 Deployment

See [DEPLOY.md](DEPLOY.md) for step-by-step deployment (GitHub → Neon database → Render backend → Vercel frontend).

---

## 🔒 Security

See [SECURITY.md](SECURITY.md) for details on what is implemented, what is out of scope,
and recommendations for production deployment.

## 📄 License

MIT
