# Nihad Idelah — Full-Stack Portfolio

**Course:** COMP 229 — Web Application Development  
**Assignment:** 3

A complete MERN portfolio with JWT authentication, MongoDB persistence, controlled React forms, and role-based CRUD for contacts, education/qualifications, and projects.

## Features

- Signup, signin, and signout using JSON Web Tokens
- Password hashing with bcrypt
- Public registration always creates a read-only `user`
- Seeded `admin` account with full CRUD permissions
- Protected Express/MongoDB API routes
- React Hook Form + Material UI controlled forms
- Central authentication state with React Context
- Responsive portfolio pages and confirmation dialogs
- API integration tests and automated browser verification

## Project structure

```text
client/                 React + Vite + Material UI frontend
server/
  src/
    controllers/        Authentication and reusable CRUD handlers
    middleware/         JWT protection, roles, validation, errors
    models/             User, Contact, Education, Project schemas
    routes/             Auth and resource API routes
    validation/         express-validator rules
    seedAdmin.js        Creates the administrator in MongoDB
  tests/                API integration tests
scripts/dev.mjs         Starts frontend and backend together
```

## Prerequisites

- Node.js 20 or newer
- A local MongoDB instance or a MongoDB Atlas connection string

## Local setup

1. Install dependencies:

   ```bash
   npm install --prefix client
   npm install --prefix server
   ```

2. Create `server/.env` from `server/.env.example` and set your values:

   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/nihad_portfolio
   JWT_SECRET=use-a-long-random-secret-here
   JWT_EXPIRES_IN=1d
   CLIENT_ORIGIN=http://localhost:7100,http://127.0.0.1:7100
   ADMIN_NAME=Nihad Idelah
   ADMIN_EMAIL=admin@nihadportfolio.com
   ADMIN_PASSWORD=Admin123!
   ```

3. Create the administrator in MongoDB:

   ```bash
   npm run seed:admin
   ```

4. Start both applications:

   ```bash
   npm run dev -- --port 7100
   ```

5. Open `http://localhost:7100`.

The Vite development server proxies `/auth` and `/api` requests to port 3000. All records are saved in MongoDB; there is no frontend mock database.

## Demo roles

### Administrator

- **Email:** `admin@nihadportfolio.com`
- **Password:** `Admin123!`
- Can view, create, edit, and delete contacts, qualifications, and projects.

### Standard user

Select **Create account** and register with any unused email. The server forces the `user` role regardless of client input. Users can view records but cannot create, update, or delete them.

> Change the administrator password and JWT secret before a public deployment.

## API routes

| Method | URL | Access | Action |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a standard user |
| POST | `/auth/signin` | Public | Sign in and receive a JWT |
| GET | `/auth/signout` | Public | Sign out; client discards JWT |
| GET | `/api/contacts` | Authenticated | List contacts |
| GET | `/api/contacts/:id` | Authenticated | Read one contact |
| POST | `/api/contacts` | Admin | Create contact |
| PUT | `/api/contacts/:id` | Admin | Update contact |
| DELETE | `/api/contacts/:id` | Admin | Delete contact |

`/api/education` and `/api/projects` expose the same five resource routes and permissions. Send the JWT as `Authorization: Bearer <token>`.

## Verification

```bash
# Production frontend build
npm run build

# 12 API tests using an isolated in-memory MongoDB database
npm test

# Full browser workflow and screenshots (requires Playwright Chromium)
npx playwright install chromium
npm run test:e2e
```

The browser test verifies admin signin, create/edit/delete, contacts, education, user signup, read-only controls, and uncaught browser errors. Screenshots are written to `snapshots/`.

## Deployment

### Backend (Render or similar Node host)

- Build command: `npm install --prefix server`
- Start command: `node server/src/server.js`
- Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_*`, and `CLIENT_ORIGIN` to the deployed frontend URL.
- Run `npm run seed:admin` once against the production database.

### Frontend (Netlify or similar static host)

- Build command: `npm run build --prefix client`
- Publish directory: `client/dist`
- Set `VITE_API_URL` to the deployed backend origin, for example `https://your-api.onrender.com`.
- The included SPA redirect file supports direct navigation to React routes.

After deployment, replace the demo credentials, verify both roles on the hosted site, and add the live URL to the course submission.
