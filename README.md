# Event Venue and Registration Management System

An event operations portal for managing **venues, events, speakers, sessions and attendee registrations**.
Organisers can schedule sessions, assign speakers and venues, register attendees and monitor capacity.

| Layer | Technology |
|---|---|
| Frontend | Angular (standalone components, Router, reactive forms, HttpClient services), Bootstrap 5 |
| Backend | Spring Boot 3.5 REST API (controller -> service -> repository), Spring Data JPA, Bean Validation |
| Database | MySQL (InnoDB) |
| Testing | Postman, browser developer tools, MySQL Workbench |

Out of scope (as specified): ticket payment, QR scanning, email campaigns, authentication/security.

## Features
- Dashboard with event counts, upcoming events and registration totals
- Full CRUD for venues, events, speakers, sessions and registrations
- Searchable lists and detail pages
- Session timetable view
- Venue and speaker clash detection, with capacity validation
- Registration cancellation (status change, record is kept)
- Field-level form validation and JSON error responses

## Project structure
```
event-portal/
  backend/     Spring Boot REST API (pom.xml, src/main/java/..., application.properties)
  frontend/    Angular application (package.json, src/app/...)
  database/    schema.sql (tables, keys, constraints) and sample-data.sql
  postman/     EventPortal.postman_collection.json (API requests and tests)
  docs/        er-diagram.png and screenshots/ (step-by-step evidence)
```

## Prerequisites
- JDK 17 or newer (JDK 21 recommended)
- Maven 3.9+ (or open `backend` in IntelliJ IDEA / VS Code, which can run Maven)
- MySQL 8+ and MySQL Workbench
- Node.js 24 LTS and npm (Angular CLI is installed locally by `npm install`)

## 1. Database
1. Start the MySQL server.
2. In MySQL Workbench open `database/schema.sql` and run it (creates database `event_portal` and the 5 tables).
3. Run `database/sample-data.sql` to load sample records (dummy data only).

Alternatively, import the full dump in one step:
```
mysql -u root -p < database/event_portal.sql
```
(Use this only if `event_portal.sql` exists in the `database/` folder and was exported with "Include Create Schema".)

## 2. Backend (port 8080)
1. Copy `backend/src/main/resources/application-local.properties.example` to
   `backend/src/main/resources/application-local.properties` and enter **your** MySQL username/password.
   This file is git-ignored, so your password is never committed.
2. Run:
```
cd backend
mvn spring-boot:run
```
The API is available at `http://localhost:8080/api`.

If the backend fails with `Access denied for user 'root'@'localhost'`, the password in
`application-local.properties` is missing or wrong.

## 3. Frontend (port 4200)
```
cd frontend
npm install
npm start
```
Open `http://localhost:4200`. The API address is set in `frontend/src/app/core/api.config.ts`.

## REST API summary
| Resource | Endpoints |
|---|---|
| Venues | `GET/POST /api/venues`, `GET/PUT/DELETE /api/venues/{id}` |
| Events | `GET/POST /api/events`, `GET/PUT/DELETE /api/events/{id}`, `GET /api/events/{id}/summary` |
| Speakers | `GET/POST /api/speakers`, `GET/PUT/DELETE /api/speakers/{id}` |
| Sessions | `GET/POST /api/sessions` (`?eventId=`), `GET/PUT/DELETE /api/sessions/{id}` |
| Registrations | `GET/POST /api/registrations` (`?eventId=`), `GET/PUT/DELETE /api/registrations/{id}`, `PATCH /api/registrations/{id}/cancel` |
| Dashboard | `GET /api/dashboard` |

Status codes: 200 OK, 201 Created, 204 No Content, 400 Bad Request (validation), 404 Not Found,
409 Conflict (business rule). Errors are JSON: `{ timestamp, status, error, message, fieldErrors }`.

### Sample request (create a venue)
`POST http://localhost:8080/api/venues` with header `Content-Type: application/json`:
```json
{
  "venueCode": "V-POST01",
  "venueName": "Postman Test Hall",
  "address": "12 MG Road",
  "city": "Bengaluru",
  "capacity": 200,
  "facilities": "Projector, WiFi"
}
```

## Business rules enforced by the backend
- A **venue** cannot host two sessions with overlapping times.
- A **speaker** cannot present two sessions with overlapping times.
- A session must lie within its event's dates, end after it starts, and not exceed the venue capacity.
- Changing event dates is rejected if an existing session would fall outside the new dates.
- **Capacity policy:** an event's capacity is the sum of the capacities of its sessions. An ACTIVE registration is rejected when the number of ACTIVE registrations has reached that capacity.
- **Cancelled** registrations do not count toward capacity (cancel = status change, the row is kept).
- The same email cannot hold two ACTIVE registrations for one event; registration is closed for CANCELLED/COMPLETED events.
- A venue, speaker or event that is still referenced by sessions/registrations cannot be deleted.
- Venue code, event code and speaker email are unique.

## Testing
Import `postman/EventPortal.postman_collection.json` into Postman (Import -> select the file).
Start the backend first; the requests use `http://localhost:8080`.

Scenarios verified:
| Scenario | Expected result |
|---|---|
| Create event, venue, speaker and schedule a session | 201 Created, record visible in UI |
| Venue or speaker overlap | 409 Conflict, session not saved |
| Register attendees until capacity | Registration rejected when full |
| Cancel a registration (`PATCH /api/registrations/{id}/cancel`) | Status becomes CANCELLED, active count decreases |
| Update event dates so a session falls outside | Rejected with a clear message |
| Invalid input (missing or malformed fields) | 400 Bad Request with field errors |

## Screenshots and ER diagram
See the `docs/` folder: `docs/er-diagram.png` and `docs/screenshots/`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `Access denied for user` | Check username/password in `application-local.properties` |
| `Unknown database 'event_portal'` | Run `database/schema.sql` first |
| Angular loads but shows no data | Backend is not running on port 8080 |
| CORS error in the browser console | Open the app at `http://localhost:4200` (the only allowed origin) |
| Port 8080 already in use | Stop the other process, or change `server.port` |

## Known limitations
No login/security, no payments, single-user lab project; CORS allows only `http://localhost:4200`.
No passwords, tokens or personal data are stored in this repository.

## Team
- **Course / Lab:** Skill Lab, Semester 3

| Member | USN / Register No. |
|---|---|
| Pallavi T V | *add USN* |
| Shraddha H | 1BM25CD100 |
| Swathi Satish Bhat | 1BM25CD112 |
| Thrisha | 1BM25CD116 |