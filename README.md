# COMP 229 Portfolio

Nihad Idelah's full-stack portfolio uses React, Express, and MongoDB. The Assignment 4 release adds component unit tests, Cypress browser tests, a production performance comparison, and GitHub Actions verification for Render deployment.

## Run locally

Use Node.js 22 and a local MongoDB instance or an Atlas connection string. Install dependencies with `npm ci`, `npm ci --prefix client`, and `npm ci --prefix server`. Copy `server/.env.example` to `server/.env`, set the database URI and development credentials, and run `npm run seed:admin`. Start the development servers with `npm run dev -- --port 7100` and open `http://localhost:7100`.

To run the production build locally, run `npm run build` and then `npm start`. The Express server serves the SPA and API on port 3000 by default. Register a standard user to view portfolio records, or sign in as the seeded admin to create, edit, and delete records.

## Verify

| Command | Coverage |
| --- | --- |
| `npm run test:unit` | PageHeader heading, record count, and role-based controls |
| `npm test` | Authentication and authorization, validation, and API CRUD |
| `npm run test:cypress` | Production frontend, Express API, and isolated MongoDB end to end |
| `npm run test:performance` | Same-condition comparison of the initial Home build |

The Cypress spec is in [cypress/e2e/portfolio.cy.js](cypress/e2e/portfolio.cy.js). Install its browser binary with `npx cypress install` if npm skipped the postinstall. Cypress writes the recording and screenshots to `cypress/videos` and `cypress/screenshots`. GitHub Actions attaches those files to the workflow run.

See the [performance measurements](performance/README.md) and [Render and Atlas setup](docs/DEPLOYMENT.md).
