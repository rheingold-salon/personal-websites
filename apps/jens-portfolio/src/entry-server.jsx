import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { StaticRouter } from 'react-router-dom';
import { CookieConsentProvider, EntriesProvider, HttpStatusProvider } from '@monorepo/shared/components';

export function render(url, entries) {
  const response = { status: 200 };
  const html = renderToString(
    <StrictMode>
      <HttpStatusProvider value={response}>
        <CookieConsentProvider>
          <EntriesProvider entries={entries}>
            <StaticRouter location={url}>
              <App />
            </StaticRouter>
          </EntriesProvider>
        </CookieConsentProvider>
      </HttpStatusProvider>
    </StrictMode>
  );
  return { html, status: response.status };
}
