# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: the Activities, Teams, Leaderboard, and Workouts pages use `getJson` and a new `postJson` helper in `octofit-tracker/frontend/src/api/client.ts`. Errors are shown in a `role="alert"` element. The frontend does not compute points or rankings.
- Logic tier decision: routes in `octofit-tracker/backend/src/routes/api.ts` stay thin; validation and business logic live in `octofit-tracker/backend/src/services/octofitService.ts`. Malformed IDs return `400`; well-formed IDs that do not exist return `404`. Errors carrying a `status` are converted to JSON responses, never 500 for cast errors.
- Data tier decision: fields required by the tests are marked `required` in the models under `octofit-tracker/backend/src/models`. `occurredAt` is required with no model default; the service sets it on creation, because the data contract requires it to be missing on an empty `Activity`. No other schema changes except `User.email`, which is unique and stored lowercase and trimmed so the seed upsert and email lookups match one user.
- Activity tracking approach: `points` = `minutes` (1 point per minute), matching the seed data. The rule is a single constant in the service. POST validates `userId` and `teamId`, returning `400` if malformed and `404` if they do not exist.
- Team management approach: `POST /api/teams` requires `name` and `mascot` (otherwise `400`), and optionally accepts `members` as valid user IDs (malformed IDs return `400`, unknown users return `404`). The Teams page shows the list and includes a creation form.
- Leaderboard approach: sum points per team, sort descending, and assign `rank` starting at 1. All teams are included, including those with no activities (0 points).
- Workout suggestions approach: the first suggestion is chosen from the user's `fitnessGoal`; if absent, from recent activity type (`run` and `cycle` → `endurance`, `strength` → `strength`). The `reason` states the criterion used. Unknown emails return `404`.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
