import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { EntriesProvider, HttpStatusProvider } from '@monorepo/shared/components';
import ContentDetail from '../src/pages/ContentDetail.jsx';
import { inesEntries, jensEntry } from './entries.js';

const renderAt = (path, entries = inesEntries) => {
    const response = { status: 200 };
    render(
        <HttpStatusProvider value={response}>
            <EntriesProvider entries={entries}>
                <MemoryRouter initialEntries={[path]}>
                    <Routes>
                        <Route path="/content/:id" element={<ContentDetail />} />
                    </Routes>
                </MemoryRouter>
            </EntriesProvider>
        </HttpStatusProvider>,
    );
    return response;
};

afterEach(cleanup);

describe('ContentDetail', () => {
    it('renders an entry from the context', () => {
        const response = renderAt('/content/2');
        expect(screen.getByRole('heading', { level: 1, name: 'Blog neu' })).toBeTruthy();
        expect(document.querySelector('article img').getAttribute('src')).toBe('/media/neu.jpg');
        expect(screen.getByText('1.6.2024')).toBeTruthy();
        expect(response.status).toBe(200);
    });

    it('shows the not-found page for an unknown id', () => {
        const response = renderAt('/content/999');
        expect(screen.getByText('Beitrag nicht gefunden')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Zur Startseite' }).getAttribute('href')).toBe('/');
        expect(response.status).toBe(404);
    });

    it("treats another site's entry as missing, since it is not in the context", () => {
        renderAt(`/content/${jensEntry.id}`);
        expect(screen.getByText('Beitrag nicht gefunden')).toBeTruthy();
        expect(screen.queryByText('Jens Beitrag')).toBeNull();
    });

    it('renders the YouTube iframe for a media appearance without thumbnail', () => {
        renderAt('/content/5');
        expect(document.querySelector('iframe').getAttribute('src')).toBe('https://www.youtube.com/embed/xyz');
    });
});
