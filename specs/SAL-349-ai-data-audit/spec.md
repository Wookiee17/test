# SAL-349 — AI Data Flow Audit & Plan

**Status**: Read-only audit complete (initial pass) — pending stakeholder triage
**Companion**: [SAL-348](https://saleslifejira.atlassian.net/browse/SAL-348) (compliance-area reference)
**Audit date**: 2026-05-14
**Auditor**: read-only Grep + Read sweep across 11 sibling repos in the SalesLife workspace
**Scope**: every code path that sends data to an external AI / ML service

---

## 0. Executive summary

The SalesLife workspace sends user-generated content (meeting transcripts, deal notes, CRM records, contact/company metadata, uploaded files) to **five distinct AI vendor surfaces** plus **one third-party prompt-management/observability platform**. Vendor isolation, tenant isolation, and audit trails are partially implemented. There is **no PII / PHI redaction layer** in any AI service path. **One critical credential exposure was found** (see §6.1).

| Severity | Count | Notes |
|---|---|---|
| **Critical** | 1 | Live Gemini API key + production DB credentials + admin auth tokens committed to `.claude/settings.local.json` in `v2.api.backend` |
| **High** | 6 | No redaction layer, API keys in URL query strings, prompt traces flowing to Langfuse Cloud, no per-call AI audit log, no documented data-retention opt-out, Anthropic client uses default region |
| **Medium** | 5 | Multi-tenancy via DI only (not enforced at AI-call site), no vendor-region pinning per tenant, prompt-injection surface unmitigated, retried calls not deduped at the audit layer, frontend has no AI calls (good) but backend-fronted endpoints have no per-call consent flag |
| **Low** | 3 | Model chain fallbacks defined but not version-pinned, Sentry DSN present in multiple repos, Langfuse trace sampling at 1.0 (full trace capture) |

---

## 1. AI vendor inventory (workspace-wide)

| Vendor | Surface | Repos | Auth | Region/residency | Used for |
|---|---|---|---|---|---|
| **Google Gemini (Vertex AI)** | `agno.models.google.Gemini` + `google.genai.Client(vertexai=True)` | `v2.api.vivi-agent` | Service-account JSON (`GOOGLE_APPLICATION_CREDENTIALS`) + `GCP_PROJECT` / `GCP_LOCATION` | Region pinned via `GCP_LOCATION` — but value is global, not per-tenant | CRM agent, outreach generation, post-mortem analysis |
| **Google Gemini (API key, generativelanguage.googleapis.com)** | Raw REST | `v2.api.rag-file-search` (`src/services/gemini_service.py`), `v2.api.backend` (`Services/Di/DiAiExtractor.cs`, `sidecar/main.py`, `sidecar/grpc/servicer.py`, `sidecar/db/embeddings.py`), `v2.meeting.rec.native` (`AudioTranscriber/Services/GeminiService.swift`) | `GEMINI_API_KEY` / `GOOGLE_API_KEY` env var; **key sent as URL query parameter** | Default global region (no pinning) | RAG Q&A, deal-intel extraction, embeddings, transcript-via-audio |
| **OpenAI** | `openai` SDK | `v2.api.saleslife-core` (`pkg/services/openai/openai.go`), `v2.api.backend/sidecar/agents/transcript_agent.py` (GPT-4o) | `OPENAI_API_KEY` | `api.openai.com` — no region routing | Transcript-signal extraction, deal-summary completion |
| **Azure OpenAI** | `openai` SDK pointed at Azure endpoint | `v2.api.saleslife-core` (`pkg/services/azureopenai/azureopenai.go`) | `AZURE_OPENAI_ENDPOINT` + `AZURE_OPENAI_API_KEY` | Region implicit in endpoint URL — **not per-tenant** | Backup / fallback LLM |
| **Anthropic** | `HttpClient` named `anthropic` | `v2.api.backend` (`Program.cs:299`) | API key (read elsewhere in DI options) | `api.anthropic.com` — global, no region pinning | Deal Intelligence (DI pipeline) |
| **Langfuse Cloud** ⚠️ | REST | `v2.api.saleslife-core`, `v2.api.company`, `v2.api.person`, `v2.api.rag-file-search` (test mode) | `LANGFUSE_BASE_URL` + `LANGFUSE_PUBLIC_KEY` + `LANGFUSE_SECRET_KEY` | `cloud.langfuse.com` by default per `.env.example` — **EU/US Langfuse Cloud, not self-hosted** | Prompt versioning + LLM trace capture (includes rendered prompt + LLM response in many configs) |

**Not using AI:**
- `v2.api.connect` — language resource JSON + jQuery only, no AI usage. Confirmed clean.
- `v2.extn.saleslife`, `v2.extn.analytics` — browser extensions; no AI vendor SDKs, no AI hostnames in client code. Use mediapipe (selfie segmentation) and ffmpeg locally. Confirmed clean.
- `v2.1.saleslife` — React frontend. No AI vendor SDKs. Only `BEDROCK*` enum strings inside auto-generated Salesforce metadata (`.sfdx/tools/254/StandardApexLibrary/`), which is unused at runtime. Confirmed clean. **Note**: all AI requests are correctly backend-proxied — no AI API keys live in `VITE_*` env vars.

---

## 2. Payload inventory — what goes to AI

| Surface | Payload composition | Source files |
|---|---|---|
| **Meeting transcript analysis** (`AnalyzeTranscriptAfterCall`) | Full attributed transcript + role + question list → Gemini via Langfuse-templated prompt | `v2.api.saleslife-core/pkg/services/gemini/meetings.go:39-108` |
| **Small-talk filter** | Full transcript → Gemini | `v2.api.saleslife-core/pkg/services/gemini/meetings.go:110` |
| **Cumulative deal summary** | Multi-meeting transcript aggregation → Gemini | `v2.api.saleslife-core/pkg/services/gemini/cumulative_summary.go` |
| **Highlights extraction** | Transcript chunks → Gemini | `v2.api.saleslife-core/pkg/usecase/highlights_usecase.go` + gemini service |
| **Deal Intelligence signal extraction** | Speaker-attributed transcript chunks (1500-token + 200-token overlap) + tenant_id + deal_id + snapshot_id → GPT-4o ("gemini-2.0-flash" fallback) for 5 category families (Firmographic, Technographic, Pain/Buying, Persona, Risk/Competitive) | `v2.api.backend/sidecar/agents/transcript_agent.py:115-160` |
| **DI AI extractor (deal solution-fit)** | Outbound email content + insight content → Gemini 2.0 Flash | `v2.api.backend/Services/Di/DiAiExtractor.cs:397-445` |
| **CRM enrichment** | Profile/profiling/email/drift/CRM/clustering agent prompts | `v2.api.backend/sidecar/agents/*.py` |
| **RAG file Q&A** | Top-K document chunks + user query → Gemini generateContent | `v2.api.rag-file-search/src/services/gemini_service.py:32-160` |
| **RAG embeddings** | Document text chunks → Gemini `gemini-embedding-001` | `v2.api.backend/sidecar/db/embeddings.py` |
| **Vivi agent (CRM Q&A)** | User natural-language query + CRM context (contacts/deals/companies) + last 20 turns × 8000 chars session history → Vertex AI Gemini via Agno | `v2.api.vivi-agent/src/agents/crm_agent.py:180-668` |
| **Outreach generation** | Contact + deal context → Vertex AI Gemini | `v2.api.vivi-agent/src/tools/outreach_generation.py:19-43` |
| **Post-mortem analysis** | Deal lifecycle events → Vertex AI Gemini | `v2.api.vivi-agent/src/services/scoring/post_mortem_analyzer.py:21-46` |
| **Person enrichment chat** | Contact graph + user prompt → Gemini | `v2.api.person/pkg/services/gemini/chat.go`, `emails.go`, `linkedin_dms.go` |
| **Company enrichment chat / org chart / research** | Company firmographics + user prompt → Gemini | `v2.api.company/pkg/services/gemini/company_chat.go`, `org_chart.go`, `company_research.go` |
| **Audio → text transcription** | Raw WAV audio (inline `inlineData`, `mimeType: audio/wav`) → Gemini 2.5 Flash via `generativelanguage.googleapis.com` | `v2.meeting.rec.native/AudioTranscriber/Services/GeminiService.swift:15,474` |

**Data classification per payload**:

| Payload | Classification | Contains PII | Contains PHI | Contains financial / trade secret |
|---|---|---|---|---|
| Meeting transcripts | **Restricted** | YES (names, emails, sometimes phone) | Possible (depends on customer vertical) | YES (deal terms, pricing, competitors) |
| Audio recordings | **Restricted** | YES (voice = biometric in some jurisdictions) | Possible | YES |
| Deal data + notes | **Confidential** | YES | No | YES |
| Contact / Company records | **Confidential** | YES | No | Limited |
| User chat prompts (Vivi) | **Confidential** | YES (free text user input) | Possible | YES |
| Uploaded RAG files | **Restricted** | Unknown — depends on what customer uploads | Possible | YES |
| Outreach drafts | **Confidential** | YES | No | YES |

---

## 3. Corner-case matrix (validation against the 15 cases in SAL-349)

| # | Corner case | Current behavior | Gap | Severity |
|---|---|---|---|---|
| 1 | Multi-tenant leak | Tenant DI scoping at the service layer (per-customer DbContext in `v2.api.backend`). `transcript_agent.py` receives `tenant_id` explicitly. **But**: prompt templates in Langfuse are global — no per-tenant prompt namespace. Vector store namespace in RAG not confirmed in audit. | Need: prompt-level tenant tag, vector namespace audit, system-prompt collision test | High |
| 2 | Non-attendee AI submission | `v2.api.saleslife-core` `AnalyzeTranscriptAfterCall(ctx, ..., authToken)` accepts `authToken` but the audit didn't see attendee-membership checks inside the AI call site itself — relies on upstream authorization | Need: assert attendee check at AI call boundary, not just upstream API | High |
| 3 | Cross-region residency | `GCP_LOCATION` is set workspace-wide. `api.openai.com` / `api.anthropic.com` / `cloud.langfuse.com` are global endpoints. No per-tenant region pinning across **EU / US / APAC / Canada**. | EU and Canadian tenant data flows to US-hosted endpoints. Likely GDPR + PIPEDA (and Quebec Law 25) violation. | High |
| 4 | Deleted / opted-out users | No opt-out flag observed in AI call paths. No purge of past prompt/response data from Langfuse Cloud on user deletion. | Need: AI-processing opt-out flag + Langfuse trace deletion job | High |
| 5 | Retried summarization | `meetingsCall` retries up to 3× (`v2.api.saleslife-core/pkg/services/gemini/meetings.go:25-36`). Each attempt is a fresh outbound call — no idempotency key, no dedup. Triple-charged inference + triple Langfuse trace on transient failure. | Need: idempotency key, dedup at audit + billing layer | Medium |
| 6 | Failed redaction | **No redaction code found** in any AI service path. PII/PHI/PCI flows raw. | Fail-open by default. Need fail-closed redaction gate. | **High** |
| 7 | Partial / mid-call transcripts | No upstream guard observed at the AI call site for transcript completeness flag. | Need: reject incomplete transcripts before AI submission | Medium |
| 8 | Vendor data-retention / training opt-out | No vendor-specific opt-out headers found in any HTTP call (`OpenAI-Beta`, `x-no-train`, `data-retention`, etc.). Vertex AI is opt-out by default for training but **not asserted in code**. OpenAI direct API is opt-in to retention by default. | Need: assert per-vendor opt-out at call site, not assume account-level config | **High** |
| 9 | API key scope | Single `GEMINI_API_KEY` / `OPENAI_API_KEY` shared across all tenants in each service. Vertex AI uses one service account. No per-tenant key rotation observed. | Workspace-wide shared keys. One compromise = all-tenant exposure. | High |
| 10 | Audit log completeness | Langfuse captures prompt + response traces — but this is **a 3rd-party logging surface**, not a SalesLife-controlled audit trail. No internal `ai_call_log` table observed across the workspace. UI-level `AuditLogPanel` (frontend `specs/001-audit-log-panel`) is for app-actions, not AI calls. | No internal AI audit trail. Reliance on Langfuse Cloud for record-keeping = vendor lock-in + GDPR processor concern. | **High** |
| 11 | Prompt injection | No guardrails observed. Transcripts are concatenated into prompts verbatim. Hostile speaker speech → prompt content. | Need: prompt-injection defense (delimiter wrapping, instruction-hierarchy enforcement, output validation) | Medium |
| 12 | Vector store re-use (RAG) | `v2.api.rag-file-search` uses Neo4j + S3/MinIO + Gemini embeddings. Tenant namespacing in vector DB not directly confirmed in this audit pass — recommended deeper inspection of `gemini_qa.py` and Neo4j MERGE queries. | Need: vector namespace test (tenant A query → tenant B chunks?) | High (until verified) |
| 13 | Frontend exposure | **None observed.** `v2.1.saleslife` has no AI SDK imports and no AI hostnames in client code. All AI calls go via backend-proxied endpoints with `authToken` header. | Clean. | Pass |
| 14 | Chained context bleed (Vivi) | `session_history_max_turns=20`, `session_history_max_chars=8000` (vivi-agent `settings.py:46-47`). History is per-session. Cross-user session reuse not directly tested in audit. | Need: cross-user session-key collision test | Medium |
| 15 | Test / staging key leakage | **Critical finding**: `v2.api.backend/.claude/settings.local.json` lines 110-111 contain live Gemini API key in plaintext command-allowlist entries. Same file lines 100-109, 112-113 contain prod DB password `vp5iuA4CheHk6zF17MgW` and admin auth tokens. See §6.1 for full details. | This file should be `.gitignore`'d and credentials must be rotated. | **CRITICAL** |

---

## 4. Compliance mapping (against SAL-348's nine areas)

| SAL-348 area | Status |
|---|---|
| **1. Data privacy laws (GDPR / CCPA / HIPAA / PDPA / PIPEDA + Quebec Law 25)** | At risk — no per-tenant region pinning (EU / US / APAC / Canada), no documented lawful basis at the AI call site, no PHI de-identification |
| **2. Data classification** | Implicit — payload classifications inferred but not documented anywhere in code |
| **3. Data residency** | Not enforced per-tenant. Workspace-wide Vertex region; OpenAI/Anthropic global |
| **4. Vendor / 3rd-party risk** | DPA status of OpenAI, Anthropic, Vertex AI, Langfuse Cloud **not documented in repo**. Recommended: link DPA URLs in CLAUDE.md per repo |
| **5. Access controls** | Shared API keys per service. Vertex AI service account is the strongest. Logging of who-triggered-what AI call is not present in code |
| **6. AI-specific regulations (EU AI Act / NIST AI RMF)** | Not assessed at the code level. SalesLife's Vivi agent likely qualifies as a "limited risk" AI system under EU AI Act — needs transparency notice to end users |
| **7. Data minimization / anonymization** | **None.** Full transcripts and full deal records flow to AI. No selective field redaction |
| **8. Audit & logging** | Partial — Langfuse traces present (but they're at a 3rd-party). No internal AI-call audit table |
| **9. Internal policies (AUP, training, legal review)** | Out of scope for code audit — recommend Security Engineer + Legal review per CLAUDE.md phase gate |

---

## 5. Recommendations (proposed work breakdown)

| # | Recommendation | Owner | Severity | Effort |
|---|---|---|---|---|
| R1 | **Immediate**: rotate the leaked Gemini API key (`AIzaSyCcgPEKVIuiGsFDNO2_nKs6_CiLGyyDCYw`); rotate prod DB password `vp5iuA4CheHk6zF17MgW`; revoke any auth tokens visible in the file; remove `.claude/settings.local.json` from the `v2.api.backend` repo and add to `.gitignore` (verify via `git log --all -- .claude/settings.local.json` whether it was ever pushed); audit GCP IAM logs and DB connection logs for the time window the key was exposed | Security Engineer + DevOps | **CRITICAL** | < 2 hrs |
| R2 | Add a `RedactionGate` middleware in front of every AI service call (`pkg/services/gemini/*.go`, `sidecar/agents/*.py`, `Services/Di/*.cs`). Fail-closed: if the redactor flags but cannot redact a high-confidence PII/PHI/PCI hit, drop the call and surface a feature-disabled state to the UI. | Security Engineer + backend leads per repo | High | M |
| R3 | Pin AI vendor region per tenant. Persist tenant residency (`EU` / `US` / `APAC`) on the customer record and route Gemini / Anthropic / OpenAI calls to region-matched endpoints. Reject mismatches at the AI call boundary. | Backend leads + DevOps | High | L |
| R4 | Build an internal `ai_call_log` table (per repo or central) capturing: tenant_id, user_id, surface, vendor, model, region, prompt-template id + version, payload SHA-256 hash (not raw payload), response SHA-256 hash, latency, status, retry_count. Replace reliance on Langfuse Cloud as the audit-of-record. | Backend leads | High | M |
| R5 | Replace API-key-in-URL pattern in `DiAiExtractor.cs:405` and `GeminiService.swift:15,474` with the `x-goog-api-key` header. URL params get logged by reverse proxies / browsers / CDNs. | v2.api.backend + v2.meeting.rec.native leads | High | S |
| R6 | Assert per-call vendor data-retention / training opt-out flags: `OpenAI-Beta: chat-store=0`, Anthropic `default-trial: 0`, Vertex AI explicit `disablePromptLogging` parameter where supported. Don't rely on account-level settings (one config drift → customer data trains a competitor's model). | Per-service leads | High | M |
| R7 | Confirm tenant-namespace isolation in the RAG vector store (`v2.api.rag-file-search`). Write an adversarial test: tenant A query must not return any chunks from tenant B's `Neo4j MERGE`'d nodes. | RAG team | High | S |
| R8 | Document each AI surface in a new `AI_FLOWS.md` file per repo, formatted as: surface name, payload fields, classification, vendor, region, lawful basis, opt-out flag location. Update on every change. | Per-repo leads + Security Engineer review | Medium | S |
| R9 | Add a tenant-level opt-out flag for AI processing. Honor it at every AI call site. Backfill: on opt-out, schedule Langfuse trace deletion job + internal `ai_call_log` redaction. | Backend leads + DevOps | High | L |
| R10 | Add per-attendee authorization check at the meeting-AI call boundary (mirror SAL-131 FR-016 frontend rule). Non-attendees must not be able to trigger summarization on a meeting they cannot read. | v2.api.saleslife-core lead | High | S |
| R11 | Sign-off: Security Engineer (OWASP / VPAT) + QA Manager review per CLAUDE.md phase gate before any of R1–R10 ships to production. Out-of-cycle review required for R1 (credentials). | Security Engineer + QA Manager | — | — |

---

## 6. Critical findings

### 6.1 🚨 Leaked production credentials in `v2.api.backend/.claude/settings.local.json`

**File**: `c:\Users\subir\Documents\v2.api.backend\.claude\settings.local.json` (committed Claude Code permission allowlist)

**What is exposed (visible in plaintext command-allowlist entries)**:
1. **Live Google Gemini API key**: `AIzaSyCcgPEKVIuiGsFDNO2_nKs6_CiLGyyDCYw` — lines 110 and 111. Used in shell commands like `curl -s "https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyCcgPEKVIuiGsFDNO2_nKs6_CiLGyyDCYw"`. This key has access to all Gemini APIs for the associated Google Cloud project. **Immediate rotation required.**
2. **Production database password**: `vp5iuA4CheHk6zF17MgW` for `avnadmin@postgresql-acd656ee-o7d33919e.database.cloud.ovh.net:20184` — appears across multiple `psql` allowlist entries against databases `developsaleslifedb`, `hubspottestdb`, `britebenefitsdb`. **Immediate rotation required.**
3. **Production admin auth tokens**: e.g. `4a8167e1-1d76-4b9b-9759-747d93dc1f4f` — visible in `curl -H "authToken: ..."` allowlist entries hitting `saleslifedevelop.azurewebsites.net`. **Revoke + rotate.**
4. **Internal admin user IDs** (`OrgId`, `Customers.Id`) and table-schema queries embedded in the allowlist.

**Why this matters**:
- `.claude/settings.local.json` is normally per-user local config, but if this file is tracked in git (verify with `git ls-files .claude/settings.local.json` in `v2.api.backend`), the keys are in the repo's history forever and accessible to anyone with read access (including former employees, leaked clones, AI-training crawls of mirror repos).
- Even if untracked, the file is on the developer's local disk in clear text and is read by Claude Code each session — making it a target for any process with file-read access.
- Command-allowlist entries with embedded secrets are a known anti-pattern: the secrets aren't actually needed in the allowlist (the allowlist just authorizes the *command shape*, not the literal secret value).

**Recommended action (R1 above)**:
1. **Rotate** the Gemini API key, DB password, and auth token **today**.
2. `git log --all --full-history -- .claude/settings.local.json` to determine if it was ever committed. If yes, treat as public.
3. Audit GCP IAM/usage logs for the key for unauthorized requests in the exposure window.
4. Audit OVH PostgreSQL connection logs for unauthorized connections in the exposure window.
5. Remove the file from disk (or rewrite it with placeholder values like `***REDACTED***` in the allowlist strings — Claude Code only matches the command shape, not literal values, when using prefix matching).
6. Add `.claude/settings.local.json` to `.gitignore` in every repo that doesn't already have it.

---

## 7. Open questions to resolve before implementation

1. **Vendor DPA status** — is there a signed Data Processing Agreement with OpenAI, Anthropic, Google (Vertex AI), and Langfuse Cloud on file with Legal? Required for GDPR Article 28 compliance.
2. **Langfuse hosting** — is the production Langfuse self-hosted, EU-region cloud, or US-region cloud? `.env.example` defaults to `cloud.langfuse.com`. Production config must be confirmed.
3. **AI-processing opt-out** — does SalesLife's product surface offer customers an opt-out toggle for AI processing? If not, this is a CCPA-readiness gap.
4. **EU AI Act classification** — does Legal classify Vivi agent / deal scoring as "limited risk" (transparency obligations only) or "high risk" (full conformity assessment)?
5. **R1 timing** — when can DevOps schedule the credential rotation and IAM audit?

---

## 8. Audit method

Read-only Grep + Read across:
- `c:\Users\subir\Documents\v2.1.saleslife`
- `c:\Users\subir\Documents\v2.api.backend`
- `c:\Users\subir\Documents\v2.api.company`
- `c:\Users\subir\Documents\v2.api.connect`
- `c:\Users\subir\Documents\v2.api.person`
- `c:\Users\subir\Documents\v2.api.rag-file-search`
- `c:\Users\subir\Documents\v2.api.saleslife-core`
- `c:\Users\subir\Documents\v2.api.vivi-agent`
- `c:\Users\subir\Documents\v2.extn.analytics`
- `c:\Users\subir\Documents\v2.extn.saleslife`
- `c:\Users\subir\Documents\v2.meeting.rec.native`

Patterns searched: AI vendor SDKs (`openai`, `anthropic`, `langchain`, `genai`, `vertexai`, `azureopenai`, `cohere`, `gemini`, `deepgram`, `assemblyai`, `bedrock`, `huggingface`, etc.); AI API hostnames; AI env-var key names; redaction/PII/anonymization patterns; tenant-id propagation in AI service paths; audit-log patterns. No source files were modified.

**Out of scope** (would require additional passes): runtime config in production (key values, region settings), Langfuse project hosting, actual vendor DPA documents, Legal/Compliance review.

---

## 9. Follow-up Jira sub-tasks (created under SAL-349)

Each umbrella sub-task has Business Context, JTBD, and Acceptance Criteria sections. Assigned to Subir.

Each umbrella was further split into atomic, single-action child sub-tasks (60 children across the 12 umbrellas: SAL-369 → SAL-428). See each umbrella's `Split into (…)` section in Jira for the child list, or scan by tag prefix (`C.*`, `R1.*` … `R11.*`).

| Key | Scope | Children | Severity |
|---|---|---|---|
| [SAL-357](https://saleslifejira.atlassian.net/browse/SAL-357) | Add Canada (PIPEDA + Quebec Law 25) to privacy-law list and Canada residency region across §3 / §4 / AI_FLOWS.md | C.1–C.4 (SAL-369..372) | High |
| [SAL-358](https://saleslifejira.atlassian.net/browse/SAL-358) | R1 — Rotate leaked Gemini key, DB password, and admin auth tokens; purge `.claude/settings.local.json`; audit IAM/DB logs | R1.1–R1.6 (SAL-373..378) | **CRITICAL** |
| [SAL-359](https://saleslifejira.atlassian.net/browse/SAL-359) | R2 — Fail-closed `RedactionGate` middleware on every AI call | R2.1–R2.5 (SAL-379..383) | High |
| [SAL-360](https://saleslifejira.atlassian.net/browse/SAL-360) | R3 — Per-tenant AI vendor region pinning (EU / US / APAC / Canada) | R3.1–R3.6 (SAL-384..389) | High |
| [SAL-361](https://saleslifejira.atlassian.net/browse/SAL-361) | R4 — Internal `ai_call_log` audit table replaces Langfuse as system of record | R4.1–R4.6 (SAL-390..395) | High |
| [SAL-362](https://saleslifejira.atlassian.net/browse/SAL-362) | R5 — Move Gemini API key from URL query param to `x-goog-api-key` header | R5.1–R5.5 (SAL-396..400) | High |
| [SAL-363](https://saleslifejira.atlassian.net/browse/SAL-363) | R6 — Per-call vendor data-retention / training opt-out flags | R6.1–R6.4 (SAL-401..404) | High |
| [SAL-364](https://saleslifejira.atlassian.net/browse/SAL-364) | R7 — Verify RAG vector store tenant namespacing (adversarial test) | R7.1–R7.4 (SAL-405..408) | High |
| [SAL-365](https://saleslifejira.atlassian.net/browse/SAL-365) | R8 — `AI_FLOWS.md` per repo (surface inventory + lawful basis + Canada column) | R8.1–R8.7 (SAL-409..415) | Medium |
| [SAL-366](https://saleslifejira.atlassian.net/browse/SAL-366) | R9 — Tenant-level AI opt-out flag + Langfuse trace deletion + `ai_call_log` redaction | R9.1–R9.6 (SAL-416..421) | High |
| [SAL-367](https://saleslifejira.atlassian.net/browse/SAL-367) | R10 — Per-attendee authorization check at meeting-AI call boundary | R10.1–R10.4 (SAL-422..425) | High |
| [SAL-368](https://saleslifejira.atlassian.net/browse/SAL-368) | R11 — Security + QA sign-off gate for R1–R10 (CLAUDE.md §6 phase gate) | R11.1–R11.3 (SAL-426..428) | — |

