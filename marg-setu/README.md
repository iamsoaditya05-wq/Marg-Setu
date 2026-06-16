# 🛣️ Marg Setu — Smart Bhopal Infrastructure Monitor

> **"Marg Setu"** (मार्ग सेतु) means **Road Bridge** in Hindi — connecting citizens, authorities, and contractors for a better Bhopal.

---

## 🌟 Overview

Marg Setu is a production-ready full-stack smart city platform that helps citizens, municipal officers, contractors, and traffic departments collaboratively manage:

- 🕳️ Road damage & potholes
- 🚧 Construction blockages  
- 💧 Waterlogging & broken drainage
- 💨 Pollution hotspots (AQI, PM2.5, PM10)
- 🚦 Traffic diversions & closures
- 📊 Infrastructure project tracking

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React 18, TypeScript, Tailwind CSS, ShadCN UI |
| **Animations** | Framer Motion |
| **Maps** | Leaflet / React Leaflet |
| **State** | Redux Toolkit |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | PostgreSQL 15 via Prisma ORM |
| **Auth** | JWT (access + refresh tokens), RBAC |
| **Real-time** | Socket.IO |
| **Media** | Cloudinary |
| **Cache** | Redis |
| **Charts** | Recharts |
| **Containers** | Docker + Docker Compose |

---

## 👤 User Roles

| Role | Capabilities |
|---|---|
| **Citizen** | Report issues, upload photos, track status, earn rewards |
| **Municipal Officer** | Verify complaints, assign teams, update statuses |
| **Contractor** | Receive tasks, update progress, upload completion photos |
| **Admin** | Manage all users, departments, full analytics access |

---

## 📁 Project Structure

```
marg-setu/
├── frontend/                  # Next.js 15 App Router
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/       # Login, Register
│   │   │   ├── (dashboard)/  # Dashboard, Map, Report, etc.
│   │   │   └── page.tsx      # Landing page
│   │   ├── components/
│   │   │   ├── layout/       # Sidebar, Header, DashboardLayout
│   │   │   ├── map/          # Leaflet MapView
│   │   │   └── ui/           # ShadCN components
│   │   ├── store/            # Redux slices
│   │   └── lib/              # API client, utils, socket
│   └── Dockerfile
│
├── backend/                   # Express.js API
│   ├── src/
│   │   ├── controllers/      # Auth, Complaints, Analytics, etc.
│   │   ├── routes/           # Express routers
│   │   ├── middleware/       # Auth, Error, Upload
│   │   ├── services/         # Upload (Cloudinary), Notifications
│   │   ├── utils/            # Logger, JWT, AI Engine, API Response
│   │   ├── socket/           # Socket.IO setup
│   │   └── config/           # Prisma, Cloudinary
│   ├── prisma/
│   │   ├── schema.prisma     # Full database schema
│   │   └── seed/             # Seed data for Bhopal
│   └── Dockerfile
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15
- Redis (optional — for caching)
- Docker & Docker Compose (recommended)

### 1. Clone
```bash
git clone https://github.com/your-org/marg-setu.git
cd marg-setu
```

### 2. Environment Setup
```bash
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, CLOUDINARY credentials, etc.
```

### 3. Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Database Setup
```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed/index.ts
```

### 5. Start Development
```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health: http://localhost:5000/health

---

## 🐳 Docker Deployment

```bash
# Start everything
docker-compose up -d --build

# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Seed data
docker-compose exec backend npx ts-node prisma/seed/index.ts

# View logs
docker-compose logs -f backend
```

---

## 🔑 Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@margsetu.in | Password123! |
| Municipal Officer | officer@margsetu.in | Password123! |
| Contractor | contractor@margsetu.in | Password123! |
| Citizen | citizen@margsetu.in | Password123! |

---

## 📡 API Endpoints

**Base URL:** `http://localhost:5000/api`

### Auth
```
POST   /auth/register        Register new user
POST   /auth/login           Login
POST   /auth/refresh         Refresh access token
POST   /auth/logout          Logout
GET    /auth/me              Get current user
```

### Complaints
```
GET    /complaints           List complaints (paginated, filtered)
POST   /complaints           Submit new complaint (multipart/form-data)
GET    /complaints/map       All active complaints for map
GET    /complaints/:id       Get complaint details
PATCH  /complaints/:id/status  Update status (officer/admin)
POST   /complaints/:id/upvote  Upvote complaint
POST   /complaints/:id/comments  Add comment
```

### Projects
```
GET    /projects             List all projects
GET    /projects/:id         Project details with milestones
POST   /projects             Create project (admin/officer)
PATCH  /projects/:id         Update progress/status
```

### Pollution
```
GET    /pollution            List pollution reports
POST   /pollution            Submit pollution report
GET    /pollution/heatmap    Heatmap data
```

### Traffic
```
GET    /traffic              Active traffic alerts
POST   /traffic              Create alert (admin/officer)
PATCH  /traffic/:id          Update alert
```

### Analytics
```
GET    /analytics/dashboard  Full dashboard stats
GET    /analytics/pollution  Pollution trends
```

### Admin
```
GET    /admin/users          All users
POST   /admin/users          Create user
PATCH  /admin/users/:id      Update user
GET    /admin/departments    All departments
GET    /admin/leaderboard    Citizen leaderboard
```

### Notifications
```
GET    /notifications        User notifications
PATCH  /notifications/:id/read  Mark as read (use 'all' for all)
```

---

## 🤖 AI Features

- **Auto-categorization** of complaints from title/description text
- **AI Priority Engine** scores complaints based on:
  - Severity level
  - Community upvotes (citizen impact)
  - Category risk (road closure > pothole)
  - Proximity to hospitals/high-traffic zones in Bhopal
- Priority levels: `EMERGENCY`, `HIGH`, `MEDIUM`, `LOW`

---

## 📊 Database Schema

Key models:
- **User** — Citizens, Officers, Contractors, Admins with reward points
- **Complaint** — Full issue with GPS, images, AI score, status tracking
- **ComplaintUpdate** — Audit trail for status changes
- **Project** — Infrastructure projects with milestones
- **PollutionReport** — AQI, PM2.5, PM10, CO2 readings
- **TrafficAlert** — Live traffic closures and diversions
- **Notification** — Real-time user notifications

---

## 🔔 Real-time Events (Socket.IO)

| Event | Direction | Description |
|---|---|---|
| `notification` | Server → Client | Push notification to user |
| `newComplaint` | Server → Officers | New complaint submitted |
| `complaintUpdated` | Server → User | Status change on their complaint |
| `subscribeArea` | Client → Server | Subscribe to ward-level updates |

---

## 🎮 Gamification

Citizens earn reward points:
- +10 points per complaint submitted
- Leaderboard ranks top citizen reporters
- Ward-level engagement tracking

---

## 📱 Pages

| Page | Path |
|---|---|
| Landing | `/` |
| Login | `/login` |
| Register | `/register` |
| Dashboard | `/dashboard` |
| Report Issue | `/dashboard/report` |
| Live Map | `/dashboard/map` |
| Traffic | `/dashboard/traffic` |
| Pollution | `/dashboard/pollution` |
| Projects | `/dashboard/projects` |
| Analytics | `/dashboard/analytics` |
| Notifications | `/dashboard/notifications` |
| Admin Panel | `/dashboard/admin` |
| Complaints List | `/dashboard/complaints` |

---

## ☁️ Deployment

### Frontend (Vercel)
```bash
vercel --prod
```

### Backend (Railway / Render)
1. Connect GitHub repo
2. Set environment variables from `.env.example`
3. Build command: `npm run build`
4. Start command: `npm start`
5. Run migrations: `npx prisma migrate deploy`

---

## 📄 License

MIT License — Built with ❤️ for Bhopal Smart City Initiative
