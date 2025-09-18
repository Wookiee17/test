# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a React-based dashboard application built with Vite, TypeScript, and Tailwind CSS. It appears to be a CRM/sales management platform called "SalesLife" with multiple modules for managing companies, contacts, deals, meetings, integrations, and various business processes.

## Common Development Commands

### Development
```bash
# Start development server
npm run dev

# Start development server with specific environment
npm run dev:staging
npm run dev:prod
```

### Building
```bash
# Build for production
npm run build

# Build for specific environments
npm run build:dev
npm run build:staging
```

### Preview
```bash
# Preview production build
npm run preview

# Preview with specific environment
npm run preview:staging
npm run preview:prod
```

### Code Quality
```bash
# Run ESLint
npm run lint
```

### Version Management
```bash
# Update version (uses scripts/update-version.js)
npm run version:patch
npm run version:minor  
npm run version:major
```

## Architecture & Code Structure

### High-Level Architecture
The application follows a modern React architecture with:
- **Vite** as the build tool and development server
- **React Router** for client-side routing with a sophisticated nested route structure
- **TanStack Query** for server state management and API caching
- **Tailwind CSS** + **shadcn/ui** for styling and UI components
- **Context API** for application state (TagsContext, SoundbitesContext)
- **IndexedDB** for local data caching and offline capabilities

### Core Application Structure

#### Routing Architecture
The application uses a dual routing system:
- **Legacy routes**: `/dashboard/*` with query parameters
- **Modern routes**: Short URLs like `/a/{id}` (companies), `/c/{id}` (contacts), `/m/{id}` (meetings)

Route mapping:
- `/vivi` - AI assistant/dashboard home
- `/a` or `/a/{id}` - Companies module
- `/c` or `/c/{id}` - Contacts module  
- `/d` or `/d/{id}` - Deals module
- `/m` or `/m/{id}` - Meetings module
- `/s` or `/s/{id}` - Success stories module
- `/sb` or `/sb/{id}` - Soundbites module
- `/integrations` - Third-party integrations
- `/myintegrations` - User's installed integrations

#### State Management Patterns
1. **Authentication State**: Managed in `AuthWrapper` component with localStorage persistence
2. **Menu State**: Central menu system with dynamic loading based on selected module
3. **Entity State**: Each module (companies, contacts, deals) maintains its own pagination, search, and selection state
4. **API State**: Uses TanStack Query for server state with IndexedDB caching fallback

#### Data Flow Architecture
1. **API Layer**: Centralized in `src/utils/api.ts` and `src/config/env.ts`
2. **Environment Configuration**: Multi-environment setup (development/staging/production) with different API endpoints
3. **Local Caching**: IndexedDB for storing company data, contact data, stock information, and other API responses
4. **Real-time Updates**: PostHog for analytics, Sentry for error tracking

### Key Components Architecture

#### Dashboard Component (`src/pages/Dashboard.tsx`)
- **Main application orchestrator** (~2700+ lines)
- Manages all module states, routing, and cross-module interactions
- Handles URL parsing for both legacy and modern route structures
- Coordinates data fetching across all modules

#### Module-Specific Components
- **Companies**: `CompanyListSimple`, `CompanyDetailsPanel`, `CompanyTabWrapper`
- **Contacts**: `ContactListSimple`, `ContactDetailPanel`, `ContactTabularView` 
- **Meetings**: `MeetingList`, `MeetingDetail`, `MeetingPlaybookView`
- **Deals**: `DealList`, `DealView`, `DealTabWrapper`
- **Integrations**: `IntegrationList`, `MyIntegrationList` with OAuth/API key flows

#### Authentication Flow
Multi-step authentication with:
1. Login → OTP verification → Onboarding → Welcome → Dashboard
2. SAML/OAuth integrations for enterprise accounts
3. Extension bridge for browser extension integration

### Environment Configuration

#### Environment Variables Structure
The application uses a sophisticated environment variable system defined in `src/config/env.ts`:

**Required Variables:**
- `VITE_API_BASE_URL` - Main API endpoint
- `VITE_COMPANY_API_BASE_URL` - Company data service
- `VITE_PERSON_API_BASE_URL` - Person data service  
- `VITE_STOCK_DATA_API_BASE_URL` - Financial data service
- `VITE_GOLANG_API_BASE_URL` - Go-based API services
- `VITE_PERSON_ENRICHMENT_API_BASE_URL` - Person enrichment service
- `VITE_GOOGLE_AI_API_BASE_URL` - AI services
- `VITE_NEO4J_API_BASE_URL` - Graph database API
- `VITE_ROLEPLAY_API_BASE_URL` - Roleplay/simulation API

**API Endpoint IDs:**
The application uses unique IDs for API endpoints (e.g., `VITE_API_ENDPOINT_GET_COMPANIES=F06762A0`)

#### Environment Setup
1. Copy `.env.example` to `.env`
2. Update environment-specific variables
3. Use environment-specific scripts: `npm run dev:staging`, `npm run build:prod`

### Key Technologies & Patterns

#### UI/Styling
- **Tailwind CSS** with custom design system
- **Radix UI** primitives for accessibility
- **shadcn/ui** component library
- **Lucide React** for icons
- **Custom Teams theme** integration for Microsoft Teams appearance

#### State & Data Management
- **TanStack Query** for API state management
- **React Context** for app-level state
- **IndexedDB** for local persistence
- **Zod** for runtime type validation
- **React Hook Form** for form management

#### Analytics & Monitoring
- **PostHog** for user analytics
- **Sentry** for error tracking and performance monitoring
- **Microsoft Clarity** for user behavior insights

#### External Integrations
- **Google OAuth** for authentication
- **Various CRM integrations** (HubSpot, Salesforce, etc.)
- **LinkedIn** for contact enrichment
- **Financial data services** for company insights

## Development Guidelines

### Working with API Endpoints
- API endpoints are identified by unique IDs, not traditional REST paths
- Use the centralized `config/env.ts` for accessing environment variables
- Always include `authToken` header for authenticated requests
- Handle multiple API base URLs for different services (company data, person data, stock data, etc.)

### Component Development
- Follow the established pattern of List → Detail → Edit flows for data modules
- Use the provided toast system for user notifications
- Implement proper loading and error states for all API calls
- Follow the sidebar → main content → details panel layout pattern

### Route Handling
- Support both legacy (`/dashboard/*`) and modern (`/a/{id}`) route patterns
- Use the centralized route parameter parsing in Dashboard.tsx
- Handle deep linking and URL state synchronization properly
- Implement proper back/forward browser navigation

### Testing API Integration
- Use the development environment variables for safe testing
- Be aware that API endpoints use unique IDs rather than descriptive paths
- Test across different environments (development, staging, production)

### IndexedDB Usage
- The app uses IndexedDB for caching API responses
- Key functions are in `src/utils/indexedDB.ts`
- Cache company data, contact data, and stock information for offline usage
- Clear cache appropriately when data changes

## Important Notes for Development

### Authentication Context
- The app has a sophisticated auth flow with multiple steps
- Always check for `authToken` in localStorage before making API calls
- Handle authentication state changes properly across components

### Multi-Environment Support
- The application is designed to work across development, staging, and production
- Environment-specific API endpoints are configured via environment variables
- Use the appropriate build/dev commands for your target environment

### Performance Considerations
- The Dashboard component is large and manages significant state
- Use React.memo and useCallback appropriately for performance optimization
- IndexedDB caching is crucial for performance with large datasets

### Integration Patterns
- OAuth flows open in popup windows with postMessage communication
- API key integrations use dedicated forms with validation
- File upload integrations use FormData with specific endpoints

### Error Handling
- Use the toast system for user-facing errors
- Sentry integration captures and reports errors automatically
- Implement graceful fallbacks for API failures

## Testing Strategy

### Test Setup
- No testing framework is currently configured
- To add testing, consider adding Vitest for unit tests:
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

### Key Testing Areas
- API integration points (especially with unique endpoint IDs)
- Authentication flow components
- Form validation with React Hook Form + Zod
- Route navigation between legacy and modern URL patterns
- IndexedDB caching functionality

## Component Development Standards

### shadcn/ui Integration
- Uses shadcn/ui component library with custom theme
- Components configured in `components.json` with `@/` path aliases
- Custom Teams theme colors for Microsoft Teams integration
- Add new components using: `npx shadcn-ui@latest add [component-name]`

### TypeScript Configuration
- Relaxed TypeScript settings (`noImplicitAny: false`, `strictNullChecks: false`)
- Path aliases configured for `@/*` pointing to `src/*`
- Project uses project references for app and node configurations

### Styling Patterns
- Tailwind CSS with custom animations and Teams-specific color scheme
- CSS-in-JS pattern using Tailwind classes
- Custom scrollbar utilities (`.no-scrollbar`)
- Responsive design with container queries

## Code Quality & Development Workflow

### ESLint Configuration
- Uses new flat config format
- React Hooks and React Refresh plugins enabled
- TypeScript ESLint integration
- Notable rule: `@typescript-eslint/no-unused-vars` disabled

### Running Quality Checks
```bash
# Run linting
npm run lint

# Format code (if prettier is added)
npm run format
```

### Development Tools
- **Vite**: Fast build tool with React SWC for fast refresh
- **lovable-tagger**: Development-only component tagging (enabled only in dev mode)
- **PostCSS**: Advanced CSS processing with import and preset-env plugins
