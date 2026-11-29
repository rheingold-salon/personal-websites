import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';
import { EntriesProvider } from '@monorepo/shared/components';
import { readEntries } from '@monorepo/shared/utils';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <EntriesProvider entries={readEntries(document)}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </EntriesProvider>
  </StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
