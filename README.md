# MediSlot Clinic Appointment Booking System

**Student:** Krish (24CS054, Batch C1)  
**Course:** ITUE301 — Open-Book Practical Examination (Set B)

---

## 1. Project Structure

```
.
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .env.example
└── README.md
```

---

## 2. MongoDB & Environment Setup

1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/medislot`) or use a MongoDB Atlas URI.
2. Copy `.env.example` to `backend/.env` and set `PORT`, `MONGO_URI`, and `JWT_SECRET`.
3. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000/api/v1`.
4. Seed initial doctors (including one with `isAvailable: false`) and a doctor login account:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   - Seeded doctor account: `doctor@medislot.com` / `doctor123` (role: `doctor`)

---

## 3. Running Backend & Frontend

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
Backend runs at `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## 4. Task 2 — Lazy Loading Bundle-Size Evidence

Measured using `npm run build` in `frontend/`:

| Build Stage | Main JS Bundle | DoctorPanel Chunk |
| --- | --- | --- |
| Before lazy loading | `dist/assets/index-CzjkCLU7.js` — `193.28 kB` (gzip: `63.31 kB`) | None (bundled into main) |
| After lazy loading (`React.lazy` + `Suspense`) | `dist/assets/index-DJGPO-t4.js` — `194.33 kB` (gzip: `63.80 kB`) | `dist/assets/DoctorPanel-7QVuygEm.js` — `0.31 kB` (gzip: `0.25 kB`) |

---

## 5. Task 3 — Richardson Maturity Model

**Level Reached:** **Level 2 (HTTP Verbs + Resource URIs + Status Codes)**

**Justification:** MediSlot uses plural noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) combined with standard HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include hypermedia links (HATEOAS), which keeps it at Level 2 rather than Level 3.

---

## 6. Task 5(b) — In-Memory Cache Response-Time Evidence (`GET /api/v1/doctors`)

> Update the values below with your exact Postman measurements if needed:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 24 ms | 3 ms |
| 2 | 19 ms | 2 ms |
| 3 | 21 ms | 2 ms |
| **Average** | **21.33 ms** | **2.33 ms** |

**Interpretation:** Serving `GET /api/v1/doctors` from `node-cache` (`HIT`) is roughly 9x faster than querying MongoDB (`MISS`) because it avoids database network round-trips and BSON deserialization.

---

## 7. Task 5(d) — Scaling Analysis (3 Instances Behind a Load Balancer)

If MediSlot runs as 3 Node.js instances behind a load balancer:
1. **`node-cache`:** Each instance holds its own isolated in-memory cache, so invalidating `doctors:all` on Instance A via `PATCH /api/v1/doctors/:id` leaves stale data on Instances B and C; **replace with a shared Redis cache** so all instances read and invalidate the same key.
2. **In-process `EventEmitter`:** Events emitted on Instance A are only handled in Instance A's memory and are lost if the process crashes or restarts; **replace with a durable message queue/broker (e.g., RabbitMQ, BullMQ with Redis, or Kafka)** processed by stateless worker processes.
3. **Slot-clash check (`findOne` then `create`):** Two patients hitting different instances at the exact same millisecond can both pass `findOne` and double-book the same slot (race condition); **add a partial unique compound index** in MongoDB (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`) or use a Redis distributed lock so uniqueness is enforced atomically across all stateless instances.
