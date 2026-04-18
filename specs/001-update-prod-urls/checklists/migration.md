# Configuration Migration Checklist: Update Production API URLs

**Purpose**: Validate requirements quality, completeness, and clarity for the production URL migration from Azure domains to custom saleslife.ai domains
**Created**: 2026-04-18
**Feature**: [spec.md](../spec.md)
**Focus**: Configuration migration requirements quality
**Depth**: Standard
**Audience**: Reviewer (PR review)

## Requirement Completeness

- [ ] CHK001 - Are all 13 URL mappings individually and explicitly enumerated in requirements? [Completeness, Spec §FR-001–FR-013]
- [ ] CHK002 - Are requirements defined for URLs that exist in multiple files (e.g., `saleslife-company-data` appears in both `VITE_COMPANY_API_BASE_URL` and `VITE_GOLANG_API_BASE_URL`)? [Completeness, Spec §FR-012]
- [ ] CHK003 - Are requirements defined for every file type that may contain old URLs (env files, source code, documentation)? [Completeness, Spec §US1–US4]
- [ ] CHK004 - Is the handling of URLs not found in the codebase explicitly documented (health-check, embedding-service)? [Completeness, Spec §FR-006, FR-009]
- [ ] CHK005 - Are requirements specified for both active and commented-out URL references? [Completeness, Spec §FR-016]

## Requirement Clarity

- [ ] CHK006 - Is the scope boundary for `saleslife-roleplay-api.azurewebsites.net` (out of scope) unambiguously stated? [Clarity, Spec §Assumptions]
- [ ] CHK007 - Is "all files" in FR-001–FR-013 clarified to mean specific file categories, or does it literally mean every file in the repository? [Clarity, Spec §FR-001]
- [ ] CHK008 - Is the path suffix preservation requirement (FR-014) specific about which suffixes exist and must be preserved (e.g., `/api/v1`, `/api/v2`, `/api/SAML/saml/login`)? [Clarity, Spec §FR-014]
- [ ] CHK009 - Is "build successfully" (FR-017) quantified — does it mean zero new errors, zero new warnings, or identical build output? [Clarity, Spec §FR-017]

## Requirement Consistency

- [ ] CHK010 - Are the 13 URL mappings consistent between spec.md (FR-001–FR-013), plan.md (URL Mapping Reference table), and tasks.md (task descriptions)? [Consistency]
- [ ] CHK011 - Is the neo4j URL treatment consistent — spec says "all files" but dev/staging share the production neo4j instance; is this intentional cross-environment sharing documented? [Consistency, Spec §FR-004]
- [ ] CHK012 - Are user story priorities consistent between spec.md (P1/P1/P2/P3) and tasks.md phase ordering? [Consistency]

## Acceptance Criteria Quality

- [ ] CHK013 - Is SC-001 ("zero occurrences") measurable — does it define the exact grep/search method and expected exclusions (e.g., roleplay-api, spec docs)? [Measurability, Spec §SC-001]
- [ ] CHK014 - Is SC-005 ("no unrelated code modified") objectively verifiable — what constitutes "unrelated"? [Measurability, Spec §SC-005]
- [ ] CHK015 - Are per-phase verification steps defined with specific expected outputs (e.g., exact grep match counts)? [Measurability, Tasks §Phase 3–6 Checkpoints]

## Scenario Coverage

- [ ] CHK016 - Are requirements defined for URLs that appear with varying path suffixes across different env variables (e.g., `saleslife-person-data` with no suffix vs. `/api/v2`)? [Coverage, Spec §FR-014]
- [ ] CHK017 - Are requirements defined for the case where a URL appears in a multi-line comment block vs. a single-line comment? [Coverage, Edge Case]
- [ ] CHK018 - Are requirements specified for URLs that appear as substrings within longer strings (partial match prevention)? [Coverage, Spec §Edge Cases]

## Edge Case Coverage

- [ ] CHK019 - Is the behavior specified for URLs that might appear in build artifacts (dist/), node_modules, or lock files? [Edge Case, Gap]
- [ ] CHK020 - Are requirements defined for what happens if a new file is added between spec creation and implementation that contains an old URL? [Edge Case, Gap]
- [ ] CHK021 - Is the rollback strategy documented if the migration needs to be reverted? [Recovery Flow, Gap]

## Dependencies & Assumptions

- [ ] CHK022 - Is the assumption that new custom domains are DNS-configured and operational validated or marked as a prerequisite gate? [Assumption, Spec §Assumptions]
- [ ] CHK023 - Is the assumption that backend services are identical behind old and new domains documented with a validation method? [Assumption, Spec §Assumptions]
- [ ] CHK024 - Are requirements defined for coordinating this URL change with any deployment pipeline or CI/CD configuration? [Dependency, Gap]

## Notes

- Check items off as completed: `[x]`
- Items referencing `[Gap]` indicate requirements that may be missing entirely
- Items referencing `[Spec §X]` trace to specific spec sections
- This checklist validates the *quality of the requirements*, not the implementation
- 24 total items across 7 categories
