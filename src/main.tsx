import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './styles/markdown.css'
import { TagsProvider } from './contexts/TagsContext'
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://86e6c9e1af9d1d036e954dc23d8a21f3@o4509881998245888.ingest.us.sentry.io/4509882001588224",
  sendDefaultPii: true,
  environment: process.env.NODE_ENV,
  tracesSampler: (samplingContext) => {
    return 1.0;
  }
});

createRoot(document.getElementById("root")!).render(
  <TagsProvider>
    <App />
  </TagsProvider>
);
