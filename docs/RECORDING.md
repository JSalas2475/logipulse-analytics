# Demo Recording Guide — 15–20 min

Quantic Presentation Rubric: deployed app, range of inputs, operates correctly throughout, ID visible, solo presenter on camera.

**This delivery:** NorthLine Logistics on production Render. No Snowsight / Snowflake.

## Before recording

- [ ] Hard refresh [logipulse-analytics.onrender.com](https://logipulse-analytics.onrender.com) (`Ctrl+Shift+R`)
- [ ] Superadmin + **NorthLine analyst** credentials ready
- [ ] `GEMINI_API_KEY` set in Supabase Edge Functions
- [ ] Zoom: 1080p, share entire screen, mic tested
- [ ] Government ID ready for first 10 seconds

## Structure (use [DEMO_SCRIPT.md](./DEMO_SCRIPT.md))

| Time | Content |
|------|---------|
| 0:00–0:30 | ID to camera + intro LogiPulse as an **AI system** |
| 0:30–3:00 | Superadmin → Companies / Users (NorthLine, multi-tenant) |
| 3:00–7:00 | Analyst → Control Tower + Freight Audit |
| 7:00–10:00 | Risk (filter alert type) + Data Pipeline |
| 10:00–14:00 | LogiPulse AI — **3 prompts:** (1) at-risk summary (2) Laredo customs impact (3) actions if OTD &lt; 90% |
| 14:00–17:00 | Integraciones + stack + CI + design doc |
| 17:00–20:00 | GitHub Projects board, repo, wrap-up |

## Upload

- YouTube **Unlisted** or Google Drive stable link
- Paste URL in [SUBMISSION.md](./SUBMISSION.md) and Quantic dashboard

## Presentation rubric 5/5 tips

- Show **different inputs** in IA (not one canned question)
- Stay on **production URL** (not localhost)
- If Gemini fails once, use prepared second prompt; avoid redeploy mid-recording
