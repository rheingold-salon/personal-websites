import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';
import { CookieConsentProvider, EntriesProvider } from '@monorepo/shared/components';
import { readEntries } from '@monorepo/shared/utils';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <CookieConsentProvider>
      <EntriesProvider entries={readEntries(document)}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </EntriesProvider>
    </CookieConsentProvider>
  </StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
