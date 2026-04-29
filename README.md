# Band Practice Scheduler

Full-stack rehearsal planner for music bands.

## Folder Structure

```text
band-practice-scheduler/
├── .gitignore
├── README.md
├── docker-compose.yml
├── package.json
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── availabilityController.js
│       │   ├── bandController.js
│       │   └── bookingController.js
│       ├── middleware/
│       │   ├── auth.js
│       │   └── errorHandler.js
│       ├── models/
│       │   ├── Availability.js
│       │   ├── Band.js
│       │   ├── Booking.js
│       │   └── User.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── availabilityRoutes.js
│       │   ├── bandRoutes.js
│       │   └── bookingRoutes.js
│       └── utils/
│           ├── asyncHandler.js
│           ├── cost.js
│           └── timeSlots.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AvailabilityPreview.jsx
        │   ├── BandSetupCard.jsx
        │   ├── BookingList.jsx
        │   ├── Button.jsx
        │   ├── Card.jsx
        │   ├── Input.jsx
        │   ├── Layout.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── SlotEditor.jsx
        │   └── Spinner.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── lib/
        │   ├── api.js
        │   └── schedule.js
        └── pages/
            ├── AuthPage.jsx
            ├── AvailabilityPage.jsx
            ├── BookingPage.jsx
            ├── CostSummaryPage.jsx
            └── DashboardPage.jsx
```

## What It Does

- JWT authentication with bcrypt password hashing
- Create or join a band using invite codes
- Store weekly availability for each user
- Compute overlapping availability for the full band
- Create bookings and show upcoming sessions
- Split studio costs evenly across members

## Run Locally

1. Start MongoDB.
   - With Docker: `docker compose up -d mongo`
   - Or point the app at an existing MongoDB server.
2. Copy the environment files.
   - `backend/.env.example` to `backend/.env`
   - `frontend/.env.example` to `frontend/.env` if you want to override the API URL
3. Install dependencies from the repo root.
   - `npm install`
4. Start both apps.
   - `npm run dev`

## Useful Scripts

- `npm run dev:backend` starts only the Express API.
- `npm run dev:frontend` starts only the React app.
- `npm run build` runs the backend no-op build plus the Vite production build.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/bands`
- `POST /api/bands/join`
- `GET /api/bands/me`
- `GET /api/bands/:bandId/common-availability`
- `GET /api/bands/:bandId/cost-split`
- `GET /api/availability/me`
- `PUT /api/availability/me`
- `GET /api/bookings/upcoming`
- `POST /api/bookings`