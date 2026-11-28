# Portfolio performance

The benchmark compares the initial JavaScript required by the anonymous Home page across two production builds. It follows the professor's practice of comparing local production builds under repeatable conditions and disclosing the limits of local measurements.

1. Build the original Lab 3 client into `performance/baseline`. From this Git repository, use `git worktree add --detach ../portfolio-baseline lab3-baseline`. Run `npm ci --prefix ../portfolio-baseline/client` and `npm run build --prefix ../portfolio-baseline/client`, then copy its `client/dist` contents into `performance/baseline`.
2. Run `npm run build` in the Lab 4 repository.
3. Install the Playwright browser with `npm exec --prefix server -- playwright install chromium`.
4. Run `npm run test:performance`. The JSON report includes all runs and medians.

The Home page loads eagerly. Authentication and resource pages load when visited. Bundled dependencies are assigned to chunks by Vite so Home no longer preloads the form and resource code. Fingerprinted assets are cached for one year in the Express production server. The HTML shell revalidates so a deployment can deliver updated asset URLs.

The benchmark isolates first-visit loading of the Home page. Local timing varies by run and excludes hosted network conditions, Atlas latency, and Render cold starts. The gzip columns measure compressed body bytes under the same benchmark server for both builds.

## Measured results

| Home metric (median of five fresh contexts) | Lab 3 | Lab 4 |
| --- | ---: | ---: |
| JavaScript requests | 4 | 1 |
| Uncompressed JavaScript bytes | 584,557 | 405,621 |
| Gzip JavaScript bytes | 191,275 | 135,794 |
| DOMContentLoaded (ms) | 125 | 124 |

Initial compressed JavaScript fell by 29.0%. Local DOMContentLoaded remained effectively unchanged in these samples. The Lab 3 reference excludes the student number from the portfolio pages.
