# SalesLife v2.1 — Team Roster & Skillset

## Team Overview

This document defines the team roles, responsibilities, and skillsets for the SalesLife v2.1 project. All E2E testing, security reviews, and phase gates follow this structure.

---

## Team Roster

| Role | Focus Area | Phase Gate Authority |
|------|------------|----------------------|
| **DevOps** | Infrastructure, CI/CD, Docker, Redis, CDN | Pipeline gates |
| **QA Manager** | Test strategy, bug triage, phase sign-off | Phase sign-off authority |
| **QA Tester** | E2E execution, cross-browser, regression | Bug verification & closure |
| **Security Engineer (VPAT/OWASP)** | Security audits, WCAG 2.1 AA, pen testing | Production sign-off (blocking) |

---

## Role Definitions

### DevOps
**Responsibilities:**
- Docker Compose + production containers
- Redis + pgvector infrastructure provisioning
- CDN setup for widget JS/assets
- CI/CD pipeline gates (build, test, deploy)
- Monitoring, alerting, and log aggregation

**Skillset:**
- Docker, Kubernetes, Azure App Services
- Redis, PostgreSQL with pgvector
- GitHub Actions / Azure DevOps pipelines
- Prometheus, Grafana, Application Insights
- Bash/PowerShell scripting

---

### QA Manager
**Responsibilities:**
- Define test coverage strategy per feature/phase
- Triage and track phase bugs (severity, priority)
- Hold phase sign-off authority — no phase completes without QA Manager approval
- Coordinate QA across the team
- Make final release gate decisions

**Skillset:**
- Test strategy & planning (E2E, integration, regression)
- Bug management (JIRA, Linear, GitHub Issues)
- Risk-based testing prioritization
- Playwright, Cypress, or Selenium test framework oversight
- Release management

---

### QA Tester
**Responsibilities:**
- Execute E2E test scenarios per feature spec
- Validate multi-language and cross-browser behavior
- Run regression suites after every dev fix
- Reproduce and document bugs with screenshots/videos
- Verify fixes and close verified bugs

**Skillset:**
- Playwright E2E automation (TypeScript)
- Chrome DevTools & network inspection
- Cross-browser testing (Chrome, Firefox, Edge, Safari)
- Screenshot/video capture workflows
- Bug report writing (steps, expected, actual, severity)

---

### Security Engineer (VPAT/OWASP)
**Responsibilities:**
- OWASP Top 10 audit per build (injection, XSS, CSRF, broken auth, etc.)
- WCAG 2.1 AA / VPAT certification
- Pen test auth flows, API endpoints, and data input surfaces
- Harden CSP/CORS/XSS/injection vectors
- Provide security sign-off — **blocks production without it**

**Skillset:**
- OWASP Top 10 vulnerability analysis
- WCAG 2.1 AA accessibility standards
- Penetration testing (Burp Suite, OWASP ZAP)
- CSP, CORS, XSS, SQL/NoSQL injection hardening
- Security code review (TypeScript, .NET, Python)
- SAML/OAuth/OTP flow security assessment

---

## Phase Gate Checklist

Before any phase is considered complete, **all** of the following must be satisfied:

- [ ] All feature functionality implemented and passing developer tests
- [ ] QA Tester has executed the full test suite for the phase
- [ ] All bugs reported by QA Tester are fixed by the dev team
- [ ] QA Tester has verified all fixes and closed the bugs
- [ ] QA Manager has reviewed results and granted phase sign-off
- [ ] Security Engineer has reviewed for OWASP/VPAT concerns (**required before production**)

---

## Bug Lifecycle

```
QA Tester discovers bug
        ↓
Record in tests/bugs/bugs_<YYYY-MM-DD_HH-MM>.md
        ↓
Dev Team fixes bug
        ↓
Record fix in tests/resolutions/resolution_<YYYY-MM-DD_HH-MM>.md
        ↓
QA Tester verifies fix
        ↓
If pass → mark CLOSED in bugs file
If fail → re-open → repeat cycle
        ↓
All bugs CLOSED → QA Manager signs off → Security Engineer signs off
        ↓
Phase COMPLETE
```

---

## Test Environments

| Environment | URL | Credentials Source |
|-------------|-----|-------------------|
| Staging | https://staging.saleslife.ai | `.env.local` |
| Production | https://saleslife.ai | Secure vault only |

---

---

## Jira Automation (SAL-180)

Playwright E2E test failures are automatically reported to Jira. No manual ticket creation required.

### How It Works

1. Run `npm run test:e2e` — tests execute as normal
2. On completion, a global teardown hook fires automatically
3. Failed tests → Jira Bug tickets created in the SAL project (label: `automated-test`)
4. Duplicate detection: if a ticket already exists for a failing test, a comment is added instead
5. When a previously-failing test passes → ticket transitions to **Done** automatically

### Required Environment Variables

Set in `.env.local` (local) or as pipeline secrets (CI):

| Variable | Description |
|----------|-------------|
| `JIRA_BASE_URL` | e.g., `https://yourorg.atlassian.net` |
| `JIRA_EMAIL` | Your Atlassian account email |
| `JIRA_API_TOKEN` | Atlassian API token (Settings → Security → API tokens) |
| `JIRA_ENABLED` | Set to `"false"` to skip ticket creation (dry-run) |

### Useful Commands

```bash
npm run test:e2e          # Run tests + auto-create Jira tickets on failure
npm run test:e2e:dry      # Run tests without Jira API calls (dry-run)
cat tests/e2e/reports/jira-tickets.log  # View created/resolved ticket log
```

### Epic Linking

Set `epic_key` in `jira-config.yml` to link all bug tickets to a feature Epic:
```yaml
epic_key: "SAL-180"
```
If not set, the key is auto-derived from the current git branch name (e.g., `feature/SAL-180-...` → `SAL-180`).

---

*Last updated: 2026-04-23*
