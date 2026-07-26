# Demo Script — LogiPulse Analytics (15–20 min)

**Word-for-word narration** + exact clicks. Read the **SAY** lines out loud. Follow the **DO** lines on screen.

**URL:** https://logipulse-analytics.onrender.com  
**Tenant:** NorthLine Logistics  

---

## Before Record

1. Hard refresh (`Ctrl+Shift+R`).
2. Superadmin + NorthLine analyst passwords ready.
3. Government ID ready.
4. Light theme (sun icon, bottom of sidebar).
5. One test AI message already worked.

---

## 0:00 – 0:30 — ID and intro

**DO**
- Hold your ID to the camera for 5–10 seconds.
- Open https://logipulse-analytics.onrender.com (login page). Leave it on screen.

**SAY**
> Hi, my name is Jorge Salas. This is my MSSE Capstone presentation for Quantic School of Business and Technology. I’m presenting LogiPulse Analytics, a supply-chain operations and BI platform. LogiPulse is an AI system: a React SPA backed by Supabase multi-tenant security, with Google Gemini reached through an Edge Function, and a live operational snapshot injected into every chat. I’ll demo everything on the production deploy.

---

## 0:30 – 3:00 — Admin and multi-tenancy

**DO**
1. Email = superadmin → Password → click **Sign in**.
2. Click **Companies** (sidebar or top tab).
3. Point to **NorthLine Logistics**.
4. Click **Users**.
5. Point to the NorthLine analyst (optional: open the row; do not Save).
6. Click the red **Log out** icon at the bottom of the sidebar.

**SAY**
> I’m signing in as superadmin. Superadmin does not use the logistics modules; it manages the platform. Here under Companies you can see NorthLine Logistics, our demo tenant, with modules for freight, risk, pipeline, AI, and integrations. Under Users, the analyst account is assigned to that company with those modules. Admin create and update operations go through Supabase Edge Functions using the service role. The browser never holds that secret. Tenant isolation is enforced with Postgres Row Level Security on `empresa_id`. I’m logging out now so we can enter as the analyst.

---

## 3:00 – 7:00 — Control Tower and Freight Audit

**DO**
1. Sign in as **NorthLine analyst** → **Sign in**.
2. Point to the six sidebar items.
3. Click **Control Tower**.
4. Point to the KPI tiles, then scroll the at-risk table.
5. Click **Freight Audit**.
6. Point to the metric tiles, carrier table, then invoice table.

**SAY** *(after analyst login)*
> Now I’m logged in as a NorthLine logistics analyst. The sidebar shows six operational modules. Only this tenant’s data is visible because of RLS.

**SAY** *(on Control Tower)*
> This is Control Tower. These tiles show on-time delivery, cost per mile, active shipments, delayed and at-risk loads, average dwell, and active carriers. Below is the at-risk and delayed shipment table—reference, lane, carrier, and status. The UI is read-only; it queries Supabase over PostgREST.

**SAY** *(on Freight Audit)*
> Freight Audit is the carrier scorecard and invoice audit view. You can see carrier count, invoice count, and discrepancies. The carrier table shows on-time percent, cost index, and rating. The invoice table shows billed versus audited amounts and discrepancy flags. This is how operations audits freight spend.

---

## 7:00 – 10:00 — Risk and Data Pipeline

**DO**
1. Click **Risk & Compliance**.
2. Point to the alert tiles.
3. Click filter **Customs** → then **Weather** → then **All**.
4. Point to one or two alert rows.
5. Click **Data Pipeline**.
6. Point to health tiles and the EDI log table.

**SAY** *(on Risk)*
> Risk and Compliance shows route alerts—weather, customs, port, and labor disruptions. These tiles summarize active, critical, and high-severity alerts. I’m going to change the filter so you can see interactive input range for the presentation rubric. First Customs… then Weather… and back to All. Each row shows severity, type, region, and title.

**SAY** *(on Pipeline)*
> Data Pipeline shows EDI and feed health: records ingested, success rate, error rate, and latency. The table is the recent ingest run history—sources like EDI-214 or TMS API. This screen displays history; it does not trigger a live EDI pull. Integrations only store connection metadata. Demo data comes from the NorthLine SQL seed documented in DATA.md.

---

## 10:00 – 14:00 — LogiPulse AI (three prompts)

**DO**
1. Click **LogiPulse AI**.
2. Briefly scroll the left context panel (do not edit unless needed).
3. In the chat box, paste Prompt 1 → click the blue send button → wait.
4. Paste Prompt 2 → send → wait.
5. Paste Prompt 3 → send → wait.

**SAY** *(when the page opens)*
> This is LogiPulse AI. On the left is the tenant logistics profile—description, fleet, lanes, carriers, and compliance—stored as `contexto_ia`. On the right is the Gemini assistant. Every answer uses three prompt layers: a static logistics system role, this tenant profile, and a live operational snapshot built by `aiContextBuilder`—KPIs, at-risk shipments, and alerts. Gemini is called only through the `ai-gemini` Edge Function, so the API key never ships in the browser bundle. I’ll ask three different questions.

### Prompt 1

**DO:** paste and send  
`Summarize at-risk shipments and root causes`

**SAY** *(while it loads / after it answers)*
> First question: summarize at-risk shipments and root causes. You should see the model use live shipment and alert context, not a generic answer.

### Prompt 2

**DO:** paste and send  
`What is the customs impact on Laredo lanes this week?`

**SAY**
> Second question: customs impact on Laredo lanes. This is a different input, so graders can see range of prompts, not one canned question.

### Prompt 3

**DO:** paste and send  
`If OTD drops below 90%, what actions should operations take?`

**SAY**
> Third question: if OTD drops below ninety percent, what should operations do. That ties the assistant back to Control Tower KPIs and actionable ops guidance.

---

## 14:00 – 17:00 — Integrations and architecture

**DO**
1. Click **Integrations**.
2. Point to TMS, WMS, EDI, and ERP cards (Connected / Pending).
3. Optional: focus one field; prefer **not** to click Save.

**SAY**
> Integrations holds TMS, WMS, EDI, and ERP connection metadata per tenant—endpoints and keys for documentation. Saving here does not invent shipments by itself; a real ingest worker would write to the pipeline tables. Quick architecture wrap: React 19, Vite, Tailwind, Supabase Auth and Postgres, Edge Functions, and recharts. Quality gates are Vitest unit tests, Playwright end-to-end tests, and GitHub Actions CI. The production URL is this Render static site. The repository is github.com/JSalas2475/logipulse-analytics, with collaborator access for quantic-grader.

---

## 17:00 – 20:00 — Deliverables and close

**DO**
1. New tab → https://github.com/JSalas2475/logipulse-analytics  
2. New tab → https://github.com/users/JSalas2475/projects/1  
3. Optional: open `docs/DESIGN_AND_TESTING.md` on GitHub.  
4. Optional: flash back to the app once.

**SAY**
> For Capstone deliverables: the GitHub repository with documented code and design docs, the live Render deploy, and this GitHub Projects board with user stories across four sprints. The design and testing document covers architecture patterns, AI prompt layering, security, costs, and the test matrix. That completes the LogiPulse Analytics Capstone demo. Thank you—I’m happy to take questions.

---

## Emergency lines (if something breaks)

**Login fails**
> I’m reconnecting to the production session. Supabase Auth backs this login; I’ll retry once.

**Module empty**
> I’m refreshing the analyst session so RLS loads the NorthLine tenant data again.

**AI slow or error**
> While Gemini responds through the Edge proxy, remember the three-layer prompt design. I’ll continue with the next prompt.

**Need a beat**
> Let me return to Control Tower—this is the operational home screen—and continue from there.

---

## After recording

1. Upload YouTube Unlisted or Google Drive.  
2. Paste the URL into Quantic and `docs/SUBMISSION.md`.  
3. Mark US-25 Done on the project board.
