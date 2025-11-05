# SlotSwapper

SlotSwapper is a peer-to-peer time-slot swapping application built using **NestJS** (backend) and **React + Vite** (frontend).  
It allows users to mark calendar events as *swappable* and exchange them with other users in a marketplace-like interface.

Overview

### Concept
- Each user has a calendar with events (slots).
- Any event can be marked as **SWAPPABLE**.
- Other users can see swappable events in a *marketplace*.
- A user can request a swap: offering one of their swappable events for another user’s slot.
- The recipient can **Accept** or **Reject** the request.
- When accepted, both events’ ownerships are swapped atomically in the database.

### Stack
| Layer | Technology |
|-------|-------------|
| Frontend | React (Vite), Axios, React Router |
| Backend | NestJS, TypeORM, Passport-JWT |
| Database | PostgreSQL |
| Auth | JWT (JSON Web Tokens) |

local Setup

### 1. Prerequisites
- Node.js v16+ and npm
- PostgreSQL running locally

### 2. Clone & Install
```bash
git clone <your_repo_url>
cd slotswapper
```

### 3. Configure Environment Variables
Create a `.env` file inside `/backend` or copy `.env.example`.

```
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=slotswapper_db
JWT_SECRET=supersecret_jwt_key
JWT_EXPIRES_IN=3600s
```

### 4. Setup Backend
```bash
cd backend
npm install
npm run seed     # Populate demo users and events
npm run start:dev
```
Backend runs on: **http://localhost:3000**

### 5. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs on: **http://localhost:3001**

Features

- **Authentication** (Sign Up / Log In)
- **Calendar Management** (Create, Edit, Delete events)
- **Mark as Swappable**
- **Marketplace** (Browse other users’ swappable slots)
- **Swap Requests** (Offer one of your slots for another user’s slot)
- **Accept / Reject Flow** (Transactional ownership exchange)
- **Seed Script** (for demo data)

API Endpoints

| Method | Endpoint | Description | Auth |
|--------|-----------|--------------|------|
| POST | `/auth/signup` | Create account | ✅ |
| POST | `/auth/login` | Log in and get JWT | ✅ |
| GET | `/users/me` | Get logged-in user info | ✅ |
| GET | `/events` | Fetch user’s events | ✅ |
| POST | `/events` | Create event | ✅ |
| PATCH | `/events/:id` | Update event (e.g., make swappable) | ✅ |
| DELETE | `/events/:id` | Delete event | ✅ |
| GET | `/api/swappable-slots` | Get all available swappable events from other users | ✅ |
| POST | `/api/swap-request` | Create swap request | ✅ |
| GET | `/api/requests` | View incoming/outgoing requests | ✅ |
| POST | `/api/swap-response/:id` | Accept or reject a swap request | ✅ |

Design Choices

- **NestJS Modules**: clear separation of `auth`, `users`, `events`, and `swap` logic.
- **Transactional Swaps**: using TypeORM transactions ensures atomic ownership changes.
- **Stateless Auth**: JWT keeps sessions secure and simple.
- **Lightweight Frontend**: Pure React with Axios + Contextless state for simplicity.
- **Responsive UI**: Card-based design, dark theme, modal for swap interactions.



Assumptions & Notes

- Events can only be swapped if both are marked as **SWAPPABLE**.
- Once a swap request is created, both events are set to `SWAP_PENDING` to avoid race conditions.
- Accepting a swap performs a database transaction that updates both owners simultaneously.
- Rejecting a swap resets both events to `SWAPPABLE`.
- No real-time notifications — future improvement: integrate WebSocket or Firebase.
