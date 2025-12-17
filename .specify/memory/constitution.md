<!--
Sync Impact Report:
- Version change: 1.1.0 → 1.1.1 (patch)
- Modified principles:
  - III. Maintainable API Integration
  - V. Scalable Architecture
  - VII. Theming Governance (Dark/Light)
- Added principles:
  - VI. Teams 3‑Pane Information Architecture
  - VII. Theming Governance (Dark/Light)
  - VIII. Analytics & Reporting Governance
- Added sections: None
- Removed sections: None
- Templates requiring updates:
  - .specify/templates/plan-template.md (Constitution Check) ⚠ pending
- Follow-up TODOs: None
-->
# SalesLife Application Constitution
<!-- SalesLife: A comprehensive sales lifecycle management platform -->

## Core Principles

### I. Modular Authentication
All authentication mechanisms, including email/password, Google OAuth, and SAML, MUST be implemented as reusable, modular components. Authentication state MUST be consistently managed across all application modules with secure token handling and proper session management. Rationale: Ensures security, maintainability, and support for enterprise SSO requirements.

### II. Responsive and Accessible UI
The user interface MUST adhere to Microsoft Teams design system guidelines, be fully responsive across desktop, tablet, and mobile devices, and comply with WCAG 2.1 accessibility standards. All components MUST use consistent styling and interaction patterns. Rationale: Provides consistent user experience and ensures accessibility for all users.

### III. Maintainable API Integration
API integration MUST follow consistent patterns with standardized error handling, loading states, and caching strategies. All async API functions MUST be wrapped in try/catch with user-safe error handling and deterministic cleanup of loading state in finally blocks. Data fetching MUST prefer cache-first reads (when safe) with background refresh; features MUST include a local fallback path to prevent blank screens when the network is unavailable or an endpoint fails. All API endpoints MUST be documented, versioned, and tested. Rationale: Ensures reliability, performance, and maintainability of data operations.

### IV. Separation of Concerns
Core application modules (Dashboard, Contacts, Accounts, Deals, Meetings) MUST be independently developed and maintained with clear interfaces, uniform data handling patterns, and consistent error management. Each module MUST be self-contained while sharing common utilities. Rationale: Enables scalability, maintainability, and parallel development of features.

### V. Scalable Architecture
The application architecture MUST prioritize performance through efficient data structures, optimized rendering, and intelligent caching. Caching logic MUST be resilient (“fool proof”): stale cache reads MUST be clearly bounded by expiry, cache writes MUST only occur on successful responses, and failure paths MUST preserve last-known-good UI state when available. Error handling MUST be consistent across all modules with user-friendly feedback. The system MUST support horizontal scaling and maintain performance under load. Rationale: Ensures the application can grow with user base and feature complexity.

### VI. Teams 3‑Pane Information Architecture
The application MUST use a persistent three‑pane layout (navigation, list, details) consistent with Microsoft Teams patterns. Modules such as Contacts, Companies, Meetings, Deals, Playbooks, and Battlecards MUST present primary navigation on the left, contextual lists in the middle, and rich details on the right. Panels MUST support progressive disclosure, keyboard navigation, and deep‑linkable routes. Rationale: Ensures consistent mental model and rapid task switching.

### VII. Theming Governance (Dark/Light)
All UI MUST support dark and light themes using the product’s design tokens only. Colors MUST come from the approved theme palette; no hard‑coded hex values. New feature UI MUST reuse existing patterns and tokens already proven in-product (e.g., DM Templates) so text, buttons, borders, and backgrounds stay visually consistent across themes. Contrast MUST meet WCAG 2.1 AA for text and interactive elements in both themes. Components MUST react to theme changes without layout shifts.

Icons MUST come from the existing approved icon set (e.g., lucide-react + existing iconMap patterns) and MUST match meaning and usage across the application (no ad-hoc or conflicting iconography per feature). Rationale: Preserves visual consistency, accessibility, and maintainability.

### VIII. Analytics & Reporting Governance
Reports and dashboards MUST follow recognized data‑viz best practices (e.g., minimal chartjunk, appropriate encodings, readable scales). Prefer bar/line/area for comparisons and trends; avoid misleading 3D and over‑segmented pies. Axes MUST be labeled; units and timezones MUST be explicit. Color usage MUST leverage theme tokens and semantic statuses. Charts MUST be responsive, keyboard accessible, and screen‑reader friendly with data summaries. Rationale: Delivers trustworthy insights and inclusive reporting.

## Security Requirements

All authentication tokens MUST be securely stored using platform-specific secure storage mechanisms. Data transmission MUST exclusively use HTTPS with certificate pinning where applicable. User data MUST be encrypted at rest and in transit. API endpoints MUST implement proper rate limiting and input validation. Security audits MUST be conducted regularly. Rationale: Protects user data and prevents security vulnerabilities.

## Development Standards

All code MUST be written in TypeScript with strict type checking enabled. Each feature MUST include comprehensive unit and integration tests. Code MUST follow consistent formatting and naming conventions. Pull requests MUST undergo peer review before merging. Documentation MUST be maintained for all APIs and components. Rationale: Ensures code quality, maintainability, and collaboration efficiency.

## Governance
Constitution amendments require consensus approval from the core development team. Changes MUST include migration plans for existing code. Version numbers follow semantic versioning: MAJOR for breaking changes, MINOR for new features, PATCH for fixes. Compliance with this constitution MUST be verified during code reviews and CI/CD pipelines. Rationale: Maintains consistency and prevents technical debt accumulation.

**Version**: 1.1.1 | **Ratified**: 2025-11-05 | **Last Amended**: 2025-12-16
