# ResolveHub — Smart Complaint Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) Smart Complaint Management System built for the **Frigga Cloud Labs** Software Developer Intern technical assessment.

## Project Overview & Problem Statement
Organizations often struggle with fragmented complaint tracking across emails and spreadsheets, leading to delayed resolutions and zero visibility for users. **ResolveHub** centralizes complaint submission, real-time status tracking, role-based administration, notifications, and analytics in a modern dark-themed SaaS platform.

## Key Features
- **Role-Based Access Control (RBAC)**: Separate `user` and `admin` workflows with JWT authentication and ownership checks.
- **Complaint Lifecycle Management**: Create, view, search, filter, paginate, edit/delete (when `Pending`), and track full status history.
- **Admin Analytics & Management**: System-wide metrics, Recharts visualizations, status/priority updates, resolution notes, and user account activation/deactivation.
- **Real-Time Notifications**: Automatic in-app notifications on complaint submission and status changes.
- **Premium SaaS UI**: Dark navy & purple theme (`#0B1020`, `#111827`, `#172033`, `#8B5CF6`) with optional light mode toggle and responsive sidebar.

## Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, Recharts
- **Backend**: Node.js, Express.js, JWT, bcryptjs, express-validator, Helmet, CORS, express-rate-limit
- **Database**: MongoDB Atlas, Mongoose
- **Testing**: Vitest, React Testing Library, Supertest

## Folder Structure
```text
ResolveHub/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vercel.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── docs/
└── screenshots/
```

## Database Schema
- **User**: `name`, `email` (unique), `password` (hashed), `role` (`user` | `admin`), `isActive`, `timestamps`
- **Complaint**: `title`, `description`, `category`, `priority`, `status`, `location`, `user` (ref `User`), `assignedTo` (ref `User`), `resolutionNotes`, `statusHistory[]`, `timestamps`
- **Notification**: `recipient` (ref `User`), `title`, `message`, `isRead`, `relatedComplaint` (ref `Complaint`), `createdAt`

## API Endpoints
### Authentication
- `POST /api/auth/register` — Register a new user (`user` role enforced)
- `POST /api/auth/login` — Authenticate user & return JWT
- `GET /api/auth/me` — Get current user profile
- `PUT /api/auth/profile` — Update name or password

### Complaints
- `POST /api/complaints` — Create complaint
- `GET /api/complaints` — List complaints (with `search`, `status`, `priority`, `page`, `limit`)
- `GET /api/complaints/stats` — User dashboard statistics
- `GET /api/complaints/:id` — Get complaint details
- `PUT /api/complaints/:id` — Update complaint (owner when `Pending`, or admin)
- `DELETE /api/complaints/:id` — Delete complaint (owner when `Pending`, or admin)
- `PATCH /api/complaints/:id/status` — Admin status/priority/notes update

### Admin
- `GET /api/admin/dashboard` — System-wide analytics
- `GET /api/admin/users` — List all users
- `PATCH /api/admin/users/:id/status` — Activate/deactivate user

### Notifications
- `GET /api/notifications` — Get user notifications
- `PATCH /api/notifications/:id/read` — Mark notification as read
- `PATCH /api/notifications/read-all` — Mark all notifications as read

### Health
- `GET /api/health` — Service health check

## Installation & Run Commands
1. **Backend**:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run seed   # Seeds initial admin account
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```

## Testing
- **Backend**: `cd server && npm test` (Vitest + Supertest)
- **Frontend**: `cd client && npx vitest run` (Vitest + React Testing Library)

## Deployment
- **Frontend (Vercel)**: Deploy `client/` with `VITE_API_URL` set to your Render backend URL. SPA routing is configured via `client/vercel.json`.
- **Backend (Render)**: Deploy `server/` with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`. Health check: `/api/health`.
- **Database**: MongoDB Atlas cluster with network access configured.

## Code0 Experience
See [docs/CODE0_WORKFLOW.md](docs/CODE0_WORKFLOW.md) for the Code0 VS Code extension activity log.

## Known Limitations & Future Enhancements
- File/image attachments for complaints can be added using cloud storage (e.g., S3/Cloudinary).
- Email notifications (e.g., via Nodemailer/Resend) can be added alongside in-app notifications.
