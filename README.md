# JobTrack – Job Application Tracker

JobTrack is a MERN stack web application that helps users manage and track their job applications in one place. Users can add, view, update, search, filter, and delete job application records.

## Features

- Add new job applications.
- View all saved applications.
- Edit existing application details.
- Delete applications with confirmation.
- Search by company, role, and location.
- Filter applications by status.
- Track application statistics through a dashboard.
- Validate user input on the backend.
- Display loading, success, and error messages.

## Technology Stack

**Frontend:** React.js, Vite, JavaScript, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB Atlas, Mongoose

**Testing:** Node.js Test Runner, Supertest, MongoDB Memory Server

**Tools:** Git, GitHub, Postman, VS Code

## Project Structure

```text
jobtrack-mern/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test/
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── services/
│   │   └── ...
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/maddurumesh/jobtrack-mern.git
cd jobtrack-mern
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | Get all applications |
| GET | /api/applications/:id | Get application by ID |
| POST | /api/applications | Create an application |
| PUT | /api/applications/:id | Update an application |
| DELETE | /api/applications/:id | Delete an application |

## Testing

Backend tests are implemented using Node.js Test Runner, Supertest, and MongoDB Memory Server.

Run backend tests:

```bash
cd backend
npm test
```

The project backend test suite currently passes 12 tests.

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## Validation and Error Handling

- Required field validation.
- Application status validation.
- Date format and calendar date validation.
- Invalid MongoDB ID handling.
- Centralized API error handling.
- Appropriate HTTP error responses.

## Current Limitations

- Authentication and user-specific access are not implemented.
- Pagination is not implemented.
- The application is currently designed as a single-user prototype.
- Production deployment has not yet been configured.

## Author

**Umesh Maddur**

GitHub: https://github.com/maddurumesh

LinkedIn: https://www.linkedin.com/in/umesh-maddur/
## AI-Assisted Development Experience

### Activity 1: Project Architecture and Code Quality Review – CodeZero

- Used CodeZero to analyze the JobTrack MERN application's frontend, backend, API architecture, database model, and error handling.
- Identified issues involving environment configuration, API response parsing, validation, error handling, security, and scalability.
- Independently reviewed the suggestions and improved API configuration, validation middleware, centralized error handling, date validation, and response parsing.
- Verified the improvements through backend API testing, with 12 automated tests passing.
- CodeZero performed analysis only and did not modify project files.
