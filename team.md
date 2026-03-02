# Project Team

## Team Roster

| Role | Focus |
|------|-------|
| DevOps | Docker setup for both .NET and Python services, Redis and pgvector provisioning, CDN for widget, CI/CD pipelines, monitoring/alerting |
| QA Manager | End-to-end test suite ownership, bug triage and tracking, phase sign-off authority, cross-team QA coordination, release gate decisions |
| QA Tester | End-to-end conversation testing, multi-language validation, widget cross-browser testing, regression test execution, bug reproduction and verification |
| Security Engineer (VPAT / OWASP) | OWASP Top 10 audit on every build, VPAT (Voluntary Product Accessibility Template) certification for widget accessibility (WCAG 2.1 AA), penetration testing, CSP/CORS/XSS/injection hardening review, security sign-off required before any production deployment |

## Workflow Responsibilities

### DevOps
- Maintain Docker Compose and production container configurations for .NET backend and Python AI services
- Provision and manage Redis (caching/sessions) and pgvector (vector embeddings) infrastructure
- Operate CDN for widget distribution (JS bundle, assets)
- Own CI/CD pipeline configuration — build, test, and deploy gates
- Set up monitoring, alerting, and log aggregation

### QA Manager
- Own the end-to-end test suite: define test coverage strategy, prioritize scenarios
- Triage and track all bugs reported during phase testing
- Hold phase sign-off authority — no phase is complete until QA Manager approves
- Coordinate QA activities across the full team
- Make release gate decisions before any code reaches production

### QA Tester
- Execute end-to-end test scenarios for each implemented feature
- Validate multi-language and cross-browser behavior for the widget
- Run regression suites after every fix to confirm no regressions
- Reproduce and document reported bugs with clear reproduction steps
- Verify bug fixes and close confirmed issues

### Security Engineer (VPAT / OWASP)
- Perform OWASP Top 10 audit on every build cycle
- Certify widget accessibility to WCAG 2.1 AA standard (VPAT documentation)
- Conduct penetration testing on authentication flows, API endpoints, and data inputs
- Review and harden CSP, CORS, XSS mitigation, and injection prevention
- Provide security sign-off before any production deployment — deployment is blocked without this sign-off

## Phase Gate Checklist

Before any phase is considered complete:

1. [ ] All feature functionality implemented and passing developer tests
2. [ ] QA Tester has executed the full test suite for the phase
3. [ ] All bugs reported by QA Tester are fixed by the dev team
4. [ ] QA Tester has verified all fixes and closed the bugs
5. [ ] QA Manager has reviewed results and granted phase sign-off
6. [ ] Security Engineer has reviewed for OWASP/VPAT concerns (required before production)
