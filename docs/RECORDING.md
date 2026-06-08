# Demo Recording Guide — 15–20 min

Quantic Presentation Rubric requirements: deployed app, range of inputs, operates correctly throughout, ID visible, solo presenter on camera.

## Before recording

- [ ] Hard refresh [logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com) (`Ctrl+Shift+R`)
- [ ] Superadmin + analyst credentials ready (NorthLine or Redwood after Snowflake sync)
- [ ] `GEMINI_API_KEY` set in Supabase Edge Functions
- [ ] Optional: run `npm run snowflake:sync` for Redwood real data
- [ ] Zoom: 1080p, share entire screen, mic tested
- [ ] Government ID ready for first 10 seconds

## Structure (use [DEMO_SCRIPT.md](./DEMO_SCRIPT.md))

| Time | Content |
|------|---------|
| 0:00–0:30 | ID to camera + intro LogiPulse AI system |
| 0:30–2:30 | Optional Snowsight — personal Snowflake `LOGIPULSE_CAPSTONE` schema |
| 2:30–5:00 | Superadmin → Companies / Users (multi-tenant) |
| 5:00–8:00 | Analyst → Control Tower + Freight |
| 8:00–10:00 | Risk (filter alert type) + Data Pipeline |
| 10:00–13:00 | LogiPulse AI — **3 prompts:** (1) at-risk summary (2) Laredo customs impact (3) actions if OTD &lt; 90% |
| 13:00–15:00 | Integraciones + stack + CI |
| 15:00–18:00 | Design doc, data lineage, Trello, repo |
| 18:00–20:00 | Q&A style wrap-up |

## Upload

- YouTube **Unlisted** or Google Drive stable link (not WeTransfer)
- Paste URL in [SUBMISSION.md](./SUBMISSION.md) and Quantic dashboard

## Presentation rubric 5/5 tips

- Show **different inputs** in IA (not one canned question)
- Stay on **production URL** (not localhost)
- If Gemini fails once, use prepared second prompt; avoid redeploy mid-recording
