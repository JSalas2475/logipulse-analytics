# Capstone Submission Checklist — LogiPulse Analytics

MSSE Capstone — Quantic School of Business and Technology

## Required links (paste in Quantic dashboard)

| Deliverable | Status | Link |
|-------------|--------|------|
| GitHub repository | Done | https://github.com/JSalas2475/logipulse-analytics |
| Deployed app | Done | https://logipulse-analytics.onrender.com |
| Agile task board (Trello) | **Action required** | _Paste your Trello board URL in README after creating it_ |
| Design & Testing doc | Done | [docs/DESIGN_AND_TESTING.md](./DESIGN_AND_TESTING.md) |
| Demo recording (15–20 min) | **Action required** | _Paste YouTube unlisted / Drive link below when ready_ |

**Recording URL:** `_PENDING_`

---

## 1. Invite `quantic-grader` (required)

GitHub → **logipulse-analytics** → Settings → Collaborators → Add people:

- Username: **`quantic-grader`**
- Role: **Read** (or Write if course requires)

Or via CLI (run locally):

```powershell
gh api repos/JSalas2475/logipulse-analytics/collaborators/quantic-grader -X PUT -f permission=pull
```

---

## 2. Trello task board (required)

See [TRELLO_SETUP.md](./TRELLO_SETUP.md) for step-by-step board creation.

After creating the board, update:

- [README.md](../README.md) — Task board row
- [docs/TRELLO.md](./TRELLO.md) — Board URL at top

---

## 3. Demo recording (required)

Follow [RECORDING.md](./RECORDING.md):

- Solo delivery: you on camera + government ID at start
- 15–20 minutes
- Snowsight (personal Snowflake) ~2 min + LogiPulse on Render ~13 min
- 3 distinct AI prompts on `/ia`

---

## 4. GitHub Actions secrets (recommended for CI credibility)

See [GITHUB_SECRETS.md](./GITHUB_SECRETS.md).

---

## 5. Snowflake data pipeline (initiative / beyond)

See [SNOWFLAKE_PIPELINE.md](./SNOWFLAKE_PIPELINE.md).

Run before recording if using Redwood real data:

```powershell
npm run snowflake:etl
npm run snowflake:sync
```
