# SentinelOps — Enterprise Incident Response Command Center

SentinelOps is a production-grade site reliability engineering (SRE) incident response and routing platform. It aggregates webhooks, alert triggers, on-call schedules, and escalation rules into a single glassmorphic dark-theme command dashboard.

---

## 📁 Folder Structure

```text
SentinelOps/
├── client/                 # React (Vite) Frontend Workspace
│   ├── src/
│   │   ├── components/     # Layout, common UI widgets, and dashboard segments
│   │   ├── pages/          # Routing entry pages (Dashboard, Incidents, Status, Docs)
│   │   ├── redux/          # Redux toolkit store configuration and slices
│   │   ├── services/       # Axios API interceptors and client hooks
│   │   └── sockets/        # Socket.IO client interface bindings
│   └── index.html          # Frontend page template
├── server/                 # Express Node.js Backend Workspace
│   ├── src/
│   │   ├── controllers/    # Route request handlers
│   │   ├── middleware/     # JWT authentication, role check, and rate limiting rules
│   │   ├── models/         # MongoDB schemas (User, Incident, Service, Notification)
│   │   ├── queues/         # BullMQ queue managers
│   │   ├── routes/         # Express endpoint maps
│   │   └── services/       # Core business logic handlers (Notification services)
│   └── seed_devansh.js     # DB administrator seeding script
└── docs/                   # Architectural details and assets
```

---

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js**: v18.x or higher
- **MongoDB**: Local cluster or Atlas URI
- **Redis**: Running instance for queues and caching

### 1. Database & Server Setup
Navigate into the server directory and install node packages:
```bash
cd server
npm install
```

Configure your environment variables inside a new `.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/Sentinelops
JWT_SECRET=super_secret_sentinel_ops_key_2026
REDIS_URL=redis://localhost:6379
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=username
EMAIL_PASS=password
```

Seed the default database administrator credentials:
```bash
node seed_devansh.js
```

Start the development cluster:
```bash
npm run dev
```

### 2. Client Frontend Setup
Navigate into the client directory and install dependencies:
```bash
cd client
npm install
```

Configure client settings inside `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

Start the dev environment:
```bash
npm run dev
```
Open `http://localhost:5173` to access the command center.

---

## 📡 API Documentation Reference

All administrator routes are protected by JWT Bearer tokens. Public pages (e.g. status panels) bypass authentication.

### Public Status Endpoints
- **GET `/api/status`**: Returns overall system state, availability tallies, and active/resolved metrics.
- **GET `/api/status/services`**: Service state mapping.
- **GET `/api/status/history`**: Incident history logs.
- **GET `/api/status/uptime`**: Dynamic daily uptime vectors.

### Global Search Endpoint
- **GET `/api/search?q={query}`**: Global query searching incidents, alerts, postmortems, services, teams, and runbooks.

---

## 🤝 Contribution Guidelines
1. Ensure all new layout files utilize the standardized variables inside `index.css`.
2. Wrap asynchronous calls inside React thunks or services handlers.
3. Validate backend endpoints using rate limiters and RBAC checks.
