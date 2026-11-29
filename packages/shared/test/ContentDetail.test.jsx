import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { EntriesProvider, HttpStatusProvider } from '@monorepo/shared/components';
import ContentDetail from '../src/pages/ContentDetail.jsx';
import { entry, inesEntries, jensEntry } from './entries.js';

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
        expect(document.querySelector('article img').getAttribute('src')).toBe('/media/w/neu-640.webp');
        expect(screen.getByText('1.6.2024').getAttribute('datetime')).toBe('2024-06-01');
        expect(screen.getByRole('main')).toBeTruthy();
        expect(response.status).toBe(200);
    });

    it('links back to the section of its content type', () => {
        renderAt('/content/4');
        expect(screen.getByRole('link', { name: '← Zurück zur Übersicht' }).getAttribute('href')).toBe('/#publication');
    });

    it('links to the external article of the entry', () => {
        renderAt('/content/9', [entry({ id: 9, title: 'Extern', external_link: 'https://example.org/a' })]);
        const link = screen.getByRole('link', { name: /Zum Beitrag/ });
        expect(link.getAttribute('href')).toBe('https://example.org/a');
        expect(link.getAttribute('target')).toBe('_blank');
    });

    it('shows the not-found page for an unknown id', () => {
        const response = renderAt('/content/999');
        expect(screen.getByText('Beitrag nicht gefunden')).toBeTruthy();
        expect(within(screen.getByRole('main')).getByRole('link', { name: 'Zur Startseite' }).getAttribute('href')).toBe('/');
        expect(response.status).toBe(404);
    });

    it("treats another site's entry as missing, since it is not in the context", () => {
        renderAt(`/content/${jensEntry.id}`);
        expect(screen.getByText('Beitrag nicht gefunden')).toBeTruthy();
        expect(screen.queryByText('Jens Beitrag')).toBeNull();
    });

    it('loads the YouTube player only after a click, without cookies', () => {
        renderAt('/content/5');
        expect(document.querySelector('iframe')).toBeNull();
        expect(screen.getByText(/Daten an YouTube übertragen/)).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Video „Medienauftritt“ von YouTube laden und abspielen' }));
        expect(document.querySelector('iframe').getAttribute('src')).toBe('https://www.youtube-nocookie.com/embed/xyz123?autoplay=1');
    });

    it('links a video it cannot embed to its provider instead of framing it', () => {
        renderAt('/content/8', [entry({
            id: 8,
            title: 'Reportage',
            content_type: 'media_appearance',
            image_path: 'ard.jpg',
            video_url: 'https://www.ardmediathek.de/video/x/y',
        })]);
        expect(document.querySelector('iframe')).toBeNull();
        expect(screen.getByRole('link', { name: '„Reportage“ bei ARD Mediathek ansehen (öffnet in neuem Tab)' }).getAttribute('href'))
            .toBe('https://www.ardmediathek.de/video/x/y');
    });
});
