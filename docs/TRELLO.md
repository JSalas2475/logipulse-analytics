# Agile Task Board — LogiPulse Analytics

Create a Trello board (or equivalent) and link it in the README.

## Board Structure

### Columns

1. **Product Backlog**
2. **Sprint Backlog**
3. **In Progress**
4. **Review**
5. **Done**

## Sprint 1 — Rebrand & Foundation (Current)

| User Story | Tasks | Status |
|------------|-------|--------|
| US-01: Rebrand UI to LogiPulse | tokens.css, logos, Login, AppLayout | Done |
| US-02: Clean consulting metadata | README, ONBOARDING, seeds, package name | Done |
| US-03: Module catalog logistics | modules.js labels, hide MKT/DO | Done |
| US-04: Arch scaffold Fase 2 | tower/freight/compliance/pipeline folders | Done |
| US-05: CI pipeline | GitHub Actions lint + build | Done |
| US-06: Fresh git repo | init, first commit, quantic-grader access | In Progress |

## Sprint 2 — Logistics Modules (Planned)

| User Story | Tasks |
|------------|-------|
| US-10: Control Tower KPIs | shipments table, OTD/Cost per Mile widgets |
| US-11: Freight Audit | carriers table, invoice discrepancy views |
| US-12: Risk & Compliance | route_alerts, weather/customs panels |
| US-13: Data Pipeline Monitor | EDI ingest simulation, error logs |
| US-14: Supabase migration | logistics_modules.sql |
| US-15: Vitest + Playwright | auth + navigation tests |

## Sprint 3 — AI & Delivery (Planned)

| User Story | Tasks |
|------------|-------|
| US-20: Logistics AI prompts | RAG on empresa contexto_ia |
| US-21: Deploy Render/Railway | production URL in README |
| US-22: Demo recording | 15–20 min screen capture |
| US-23: Final rubric gap check | all deliverables verified |

## Template Card Format

```
Title: [US-XX] Short description
Description: As a <role>, I want <feature> so that <benefit>
Acceptance Criteria:
- [ ] Criterion 1
- [ ] Criterion 2
Labels: sprint-1, frontend, backend, ai, docs
```
