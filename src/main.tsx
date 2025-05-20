import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './styles/markdown.css'
import { TagsProvider } from './contexts/TagsContext'

createRoot(document.getElementById("root")!).render(
  <TagsProvider>
    <App />
  </TagsProvider>
);
