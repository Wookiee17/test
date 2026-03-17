# Research: Dynamic Email Prompt

## R1: Dropdown Pattern for API-Fetched Options

**Decision**: Follow the `EmailPersonalizationCard.tsx` pattern — fetch on mount, normalize response to `{ id, name }[]`, render via shadcn/ui `<Select>`.

**Rationale**: This exact pattern already exists in the codebase (`EmailPersonalizationCard.tsx` lines 46-71) using `useContactCardData` hook for caching and `API_BASE_URL/B681F284` for email types. Reusing the same approach ensures consistency and reduces risk.

**Alternatives considered**:
- TanStack Query: More powerful but would introduce a new pattern for this card; overkill for a single dropdown.
- Raw `useEffect` + `useState`: Simpler but misses caching benefits. `EmailPersonalizationCard` already uses `useContactCardData` for this purpose.

## R2: API Base URL Selection

**Decision**: Use `API_BASE_URL` from `@/lib/utils` (maps to `config.apis.main` / `VITE_API_BASE_URL`).

**Rationale**: User explicitly specified "don't use golang one, use other one." `API_BASE_URL` is the main non-golang base URL, and is already used for similar dropdown data fetching (e.g., email types at `B681F284`).

**Alternatives considered**:
- `Person_enrichment_GoLang_API_BASE_URL`: Currently used by DynamicEmailCard for generation, but user explicitly excluded golang URLs for the new prompt-fetching endpoint.
- `CORE_API_BASE_URL`: Another non-golang option, but `API_BASE_URL` is the standard for dropdown metadata.

## R3: Response Parsing Strategy

**Decision**: Parse response with defensive extraction — check for multiple possible key names (PascalCase and camelCase) following the `EmailPersonalizationCard` pattern.

**Rationale**: The codebase consistently handles API responses by checking both `PascalCase` and `camelCase` keys (e.g., `model.EmailTypes || model.emailTypes`). The prompt endpoint response should be parsed the same way, checking for keys like `Prompts`, `prompts`, `EmailPrompts`, `emailPrompts`.

**Alternatives considered**:
- Strict single-key parsing: Brittle if backend changes casing conventions.
- Zod validation: Adds dependency overhead for a simple shape; not used elsewhere in card components.

## R4: Value Sent to Generate Endpoint

**Decision**: Send the prompt option's `name` (display text) as the `prompt` parameter to the generate endpoint.

**Rationale**: The existing generate endpoint at `359E695A` accepts `{ person_id, prompt }` where `prompt` is the free-form text the user typed. Replacing with the prompt option's `name` maintains the same contract — the backend receives a descriptive prompt string, not an opaque ID.

**Alternatives considered**:
- Send `id`: Would require backend changes to resolve the ID to prompt text; unnecessary coupling.
- Send both `id` and `name`: Over-engineering; the generate endpoint only expects a `prompt` string.
