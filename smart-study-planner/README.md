# Studyflow — Smart Study Planner

A full-stack MERN application that helps students plan study sessions, view in-app reminders, mark sessions as completed, and track daily learning progress.

## Features
- Register, log in and log out.
- Passwords hashed with bcrypt; JWT-protected study-session API.
- Each student can access only their own sessions.
- Create, read, update and delete study sessions.
- Required fields: subject, topic, study date, duration (minutes), reminder time and status.
- Dashboard shows today's sessions in time order.
- Reminder labels: **Due Now**, **Overdue**, **Upcoming** and **Completed**.
- Daily progress: completed vs total sessions and completed minutes.
- Protected dashboard and session forms.
- Responsive interface using the requested teal palette.

> Reminders are displayed inside the application only. No email, SMS or push notifications are implemented.

## Technology
- MongoDB Atlas, Mongoose
- Express, Node.js
- React, React Router, Vite
- Fetch API with async/await
- bcryptjs, JSON Web Token

## Folder structure
```text
smart-study-planner/
├── client/
│   ├── src/
│   │   ├── context/       # Authentication context
│   │   ├── pages/         # Login, register, dashboard, session form
│   │   ├── App.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── middleware/        # JWT authentication
│   ├── models/            # User and StudySession schemas
│   ├── routes/            # Authentication and session APIs
│   ├── .env.example
│   └── server.js
├── README.md
└── package.json
```

## Run locally
1. Install Node.js (LTS) and create a MongoDB Atlas database.
2. Open the project folder in VS Code.
3. In `server`, copy `.env.example` to `.env` and fill in your own values:
   - `PORT` — local server port (5000)
   - `MONGO_URI` — MongoDB Atlas connection string
   - `JWT_SECRET` — a long random secret
   - `CLIENT_URL` — frontend URL (http://localhost:5173)
4. In `client`, copy `.env.example` to `.env`. Set `VITE_API_URL=http://localhost:5000/api` for local development.
5. Install dependencies:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   npm install --save-dev concurrently
   ```
6. Start both applications from the root folder:
   ```bash
   npm run dev
   ```
   Or run `npm run dev` separately inside `server` and `client`.
7. Open `http://localhost:5173`, create an account and start planning.

Do not commit `.env` files, secrets or `node_modules`. Only commit `.env.example` files.

## Environment variables
### Server
| Variable | Purpose |
|---|---|
| `PORT` | Express server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `CLIENT_URL` | Allowed frontend origin for CORS |

### Client
| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL for the backend API |

## REST API endpoints
All session endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create a student account | No |
| POST | `/api/auth/login` | Log in | No |
| GET | `/api/health` | API health check | No |
| GET | `/api/sessions` | Get logged-in user's sessions | Yes |
| POST | `/api/sessions` | Create a session | Yes |
| PUT | `/api/sessions/:id` | Update own session/status | Yes |
| DELETE | `/api/sessions/:id` | Delete own session | Yes |

### Example session body
```json
{
  "subject": "Mathematics",
  "topic": "Quadratic equations",
  "studyDate": "2026-12-21",
  "duration": 45,
  "reminderTime": "17:30"
}
```

Status is `Pending` by default and can be changed to `Completed`.

## Postman testing checklist
1. Register a new user; verify a token is returned.
2. Log in with the registered email/password.
3. Call `GET /api/sessions` without a token and verify a 401 response.
4. Add a valid session with the token; verify it is returned.
5. Fetch sessions and verify the new session appears.
6. Update the session status to `Completed`.
7. Edit the topic or reminder time.
8. Delete the session.
9. Register a second user and verify that the second account cannot see or update the first user's sessions.
10. Try invalid data (missing fields, duration 0) and verify validation errors.

## AI-assisted development record
Use these prompts as a record of AI assistance, and retain the ones that accurately describe the work you personally completed. Check every generated change by reading the code, running the application and testing the API in Postman.

1. **Schema and API:** “Create Mongoose User and StudySession schemas with validation and Express register/login/CRUD routes. Hash passwords with bcrypt, issue JWTs, and restrict each session query to the authenticated user's ID.”
   - Verification/corrections: checked required fields and ownership filters; tested missing fields, invalid duration and cross-user access.
2. **Reminder logic:** “In a React study planner dashboard, classify today's pending sessions as Due Now when reminder time has arrived, future sessions as Upcoming, past pending sessions as Overdue, and completed sessions as Completed.”
   - Verification/corrections: checked dates and times against the local clock, including completed sessions and sessions on different dates.
3. **Frontend debugging and documentation:** “Review this React Fetch API integration for loading, error handling, form validation and protected pages; suggest a README with setup instructions and API endpoints.”
   - Verification/corrections: ran the client/server locally, checked browser console and network responses, and updated instructions to match the actual routes and environment variables.

## Submission checklist
- [ ] Push `client` and `server` folders to a GitHub repository.
- [ ] Deploy the backend and frontend; configure production environment variables.
- [ ] Use MongoDB Atlas for the database.
- [ ] Add a test login to this README after creating a dedicated demo account (do not publish a personal password).
- [ ] Capture 4–6 screenshots: Login, Dashboard, Add Session, Progress Summary and reminder labels.
- [ ] Test every endpoint in Postman.
- [ ] Do not upload `.env` or `node_modules`.
- [ ] If deployment is not possible, record a short video showing the application running locally.

## Design palette
- Deep teal: `#003135`
- Dark teal: `#024950`
- Bright turquoise: `#0FA4AF`
- Pale aqua: `#AFDDE5`
