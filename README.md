# LeaveSense

**A Fault-Tolerant, AI-Powered Leave Management System**

LeaveSense is a full-stack MERN application where employees apply for leave and admins review the requests. Each request is automatically classified as **Urgent** or **Normal** using Google's Gemini AI, with an automatic keyword-based fallback so priority detection keeps working even when the AI service is unavailable.

**Live demo:** https://leavesense.vercel.app

> The backend runs on a free hosting plan and sleeps after 15 minutes of inactivity. The first request after a quiet period can take up to a minute while it wakes up.

---

## Features

### Employee
- Register and log in securely
- Apply for leave with a leave type, dates and reason
- Working days are calculated automatically (Sundays excluded)
- Leave balance is checked before a request is accepted
- View the status of every request, with the admin's remark

### Admin
- View all leave requests, with **urgent requests listed first**
- Filter requests by status and priority
- Approve or reject requests with an optional remark
- Dashboard with summary cards and charts for priority and status breakdown

### Hybrid priority detection
1. The reason for leave is sent to **Google Gemini** to classify as Urgent or Normal.
2. If the AI call fails (quota, network, regional restriction, etc.), the system **automatically falls back to keyword matching**.
3. The method used (`AI` or `Keyword`) is stored with every request.

This design means a failure of the external AI service never blocks an employee from applying for leave.

### Security
- Passwords hashed with bcrypt
- JWT authentication with protected routes
- Role-based access control (Employee / Admin) enforced by middleware on the API
- No public admin registration: admins are promoted manually in the database
- Secrets kept in environment variables, never committed

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router, Bootstrap, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose (MongoDB Atlas in production) |
| Auth | JSON Web Tokens, bcryptjs |
| AI | Google Gemini API (`@google/genai`) |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## How a leave request flows

1. An employee submits a leave request.
2. The server validates the dates, calculates the working days, and checks the leave balance.
3. The priority is detected (AI first, keyword fallback) and the request is saved as **Pending**.
4. An admin reviews the request and approves or rejects it.
5. On approval, the days are deducted from the employee's balance. Rejection deducts nothing.

---

## Project Structure

```
LeaveSense/
├── frontend/                 React app (Vite)
│   └── src/
│       ├── components/       Navbar, ProtectedRoute, badges
│       ├── context/          Auth context
│       ├── pages/            Login, Register, dashboards, leave pages
│       └── services/         API helper
└── my-project-backend/       Express API
    ├── config/               Database connection
    ├── controllers/          Auth and leave logic
    ├── middleware/           JWT and role checks
    ├── models/               User and Leave schemas
    ├── routes/               API routes
    └── utils/                Priority detection (AI, keyword, hybrid)
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create an employee account |
| POST | `/api/auth/login` | Public | Log in and receive a token |
| GET | `/api/auth/profile` | Logged in | Get the current user |
| POST | `/api/leaves` | Logged in | Apply for leave |
| GET | `/api/leaves/my` | Logged in | List my leave requests |
| GET | `/api/leaves` | Admin | List all requests (supports status and priority filters) |
| PUT | `/api/leaves/:id` | Admin | Approve or reject a request |

---

## Running Locally

**Requirements:** Node.js, and MongoDB running locally or a MongoDB Atlas connection string.

### 1. Clone the repository
```bash
git clone https://github.com/Isha1315/leavesense.git
cd leavesense
```

### 2. Backend
```bash
cd my-project-backend
npm install
```

Create a `.env` file in `my-project-backend`:
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the server:
```bash
npm run dev
```

### 3. Frontend
In a second terminal:
```bash
cd frontend
npm install
```

Create a `.env` file in `frontend`:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the app:
```bash
npm run dev
```

### 4. Create an admin
New accounts are always employees. To create an admin, register a user, then open the `users` collection in MongoDB and change that user's `role` to `admin`.

---

## Deployment Notes

- **Frontend:** Vercel, with a rewrite rule so React Router pages work on refresh.
- **Backend:** Render. CORS is restricted to the deployed frontend through the `CLIENT_URL` environment variable.
- **Database:** MongoDB Atlas free tier with a limited-privilege database user.
- The Gemini API checks the server's location, so the backend runs in a Render region that Google accepts. If the AI is ever unavailable, the keyword fallback takes over automatically.

---

## Future Improvements

- Email notifications when a request is approved or rejected
- Show each employee's remaining leave balance on their dashboard
- Pagination and search on the admin leave list
- Automated tests

---

Built by Pradisha K