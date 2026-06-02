import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { setupFetchInterceptor } from './utils/authUtils'
import './index.css'
import './styles/markdown.css'
import { TagsProvider } from './contexts/TagsContext'
import * as Sentry from "@sentry/react";
import config from './config/env';

setupFetchInterceptor();

Sentry.init({
  dsn: "https://0c8b2aca400530b68310ed8c376602c5@o4510140665823232.ingest.de.sentry.io/4510146274132049",
  sendDefaultPii: false,
  environment: config.app.env,
  tracesSampler: (samplingContext) => {
    return 1.0;
  }
});

createRoot(document.getElementById("root")!).render(
  <TagsProvider>
    <App />
  </TagsProvider>
);
