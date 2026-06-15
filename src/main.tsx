import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { setupFetchInterceptor } from './utils/authUtils'
import './index.css'
import './styles/markdown.css'
import { TagsProvider } from './contexts/TagsContext'
import * as Sentry from "@sentry/react";
import config from './config/env';
import { restoreSentryUser } from './utils/errorTracking';

setupFetchInterceptor();

// Skip Sentry entirely in development — only report from staging/production.
if (!config.app.isDev) {
  Sentry.init({
    dsn: "https://0c8b2aca400530b68310ed8c376602c5@o4510140665823232.ingest.de.sentry.io/4510146274132049",
    sendDefaultPii: false,
    environment: config.app.env,
    tracesSampler: (samplingContext) => {
      return 1.0;
    }
  });

  // Restore Sentry user context from the persisted session on page load, so
  // errors after a reload / new tab are attributed to the logged-in user.
  restoreSentryUser();
}

createRoot(document.getElementById("root")!).render(
  <TagsProvider>
    <App />
  </TagsProvider>
);
