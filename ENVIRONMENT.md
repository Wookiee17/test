# Environment Configuration

This project uses environment variables to manage different configurations for development, staging, and production environments.

## Available Environments

1. **Development** (`.env.development`)
   - Used for local development
   - API points to local development server
   - Debugging enabled

2. **Staging** (`.env.staging`)
   - Used for testing and QA
   - API points to staging server
   - Debugging may be enabled

3. **Production** (`.env.production`)
   - Used for production deployment
   - API points to production server
   - Debugging disabled
   - Optimized for performance

## Setup Instructions

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update the environment variables in `.env` as needed for your local development.

## Running the Application

### Development
```bash
# Start development server with development environment
npm run dev

# Or explicitly specify the environment
npm run dev:staging
```

### Building for Production
```bash
# Build for production
npm run build

# Build for staging
npm run build:staging

# Build for development
npm run build:dev
```

### Preview Builds
```bash
# Preview production build
npm run preview:prod

# Preview staging build
npm run preview:staging

# Preview development build
npm run preview
```

## Environment Variables

### Required Variables
- `VITE_API_BASE_URL`: Base URL for API requests
- `VITE_APP_ENV`: Current environment (development, staging, production)
- `VITE_POSTHOG_KEY`: PostHog API key for analytics
- `VITE_POSTHOG_HOST`: PostHog host URL

### Adding New Variables
1. Add the variable to `.env.example`
2. Update the type definition in `src/config/env.ts`
3. Add the variable to the appropriate `.env` files

## Best Practices
- Never commit sensitive information in `.env` files
- Always update `.env.example` when adding new variables
- Use the `config` utility (`src/config/env.ts`) to access environment variables
- Use the `apiEndpoints` utility (`src/utils/api.ts`) for API URLs

## Troubleshooting
- If you get "Missing required environment variables" errors, make sure all required variables are set in your `.env` file
- If changes to `.env` files aren't being picked up, restart your development server
