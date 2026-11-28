# Assignment 4 deployment and CI/CD

## Publish the baseline

Publish this repository to your own GitHub repository with `main` as the default branch. The workflow runs unit, API integration, and Cypress tests on pushes to `main` and pull requests. Cypress images and video are available from the verification run's artifacts.

Create a MongoDB Atlas database and a database user scoped to the portfolio database. Allow network access from the Render service and copy the Atlas connection string with the database name included. Import `render.yaml` as a Blueprint from your connected GitHub account and enter that connection string as `MONGO_URI`. Render generates the signing secret. It serves the application and API from the same public origin and checks `/api/health`.

Seed the administrator using the production Atlas URI and signing secret in a private shell. Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before running `npm run seed:admin`. Allow the shell's source IP in Atlas temporarily if needed. Use your own administrator email and password, and add only portfolio records intended for registered viewers.

If Render was configured with the public repository URL, copy the service's deploy hook from Render's **Settings ? Deploy ? Deploy Hook**. Store it as the repository Actions secret `RENDER_DEPLOY_HOOK_URL`. GitHub Actions sends a deployment request after the tests pass on `main`. For a Render service connected directly through the GitHub App, leave the hook unset and use Render's **After CI Checks Pass** option.

Open the Render URL, check that `/api/health` returns a success response, and verify registration, sign-in, and direct navigation to `/projects`. Try the administrator workflow with a disposable record and delete it after verification. Capture the deployed Home page before the content update at the same viewport size planned for the after image.

## Demonstrate continuous deployment

1. Create a branch from the deployed baseline, for example `lab4/home-release-note`.
2. Add a visible release paragraph to the Home page, commit and push the branch, then open a pull request into `main`.
3. Wait for the verification checks and merge. The configured deploy hook or Render auto-deploy starts the deployment after checks pass on `main`.
4. Compare the Render deploy commit SHA with the GitHub merge commit. Refresh the public URL, verify that the new paragraph appears, and take the after screenshot.
5. Update the Word report with the GitHub, pull request, and deployed application URLs and both hosted images.

Provider documentation: [Render Blueprint](https://render.com/docs/blueprint-spec), [Render deploys](https://render.com/docs/deploys), [Atlas connection](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).
