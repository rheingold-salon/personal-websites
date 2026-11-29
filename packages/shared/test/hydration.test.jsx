import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CookieBanner, CookieConsentProvider, EntriesProvider } from '@monorepo/shared/components';
import { Content, ContentDetail, LandingPage, NotFound } from '@monorepo/shared/pages';
import { inesEntries } from './entries.js';

const Site = ({ url }) => (
    <CookieConsentProvider>
        <EntriesProvider entries={inesEntries}>
            <MemoryRouter initialEntries={[url]}>
                <Routes>
                    <Route path="/" element={
                        <>
                            <LandingPage words={['Eins']} socialLinks={[]} />
                            <Content contentType="blog" />
                            <Content contentType="media_appearance" />
                        </>
                    } />
                    <Route path="/content/:id" element={<ContentDetail />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </MemoryRouter>
            <CookieBanner />
        </EntriesProvider>
    </CookieConsentProvider>
);

beforeAll(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
});

describe('hydration', () => {
    it.each(['/', '/content/2', '/content/5', '/gibt-es-nicht'])('hydrates the server html of %s without mismatch', async (url) => {
        const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
        const recoverable = vi.fn();
        const container = document.createElement('div');
        container.innerHTML = renderToString(<Site url={url} />);
        document.body.appendChild(container);
        window.innerWidth = 500;

        let root;
        await act(async () => {
            root = hydrateRoot(container, <Site url={url} />, { onRecoverableError: recoverable });
        });
        act(() => root.unmount());

        const messages = errors.mock.calls
            .map(([message]) => String(message))
            .filter((message) => !message.startsWith('Warning: useLayoutEffect does nothing on the server'));
        expect(recoverable).not.toHaveBeenCalled();
        expect(messages).toEqual([]);
    });
});
