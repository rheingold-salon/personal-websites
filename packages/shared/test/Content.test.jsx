import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EntriesProvider } from '@monorepo/shared/components';
import Content from '../src/pages/Content.jsx';
import { entry, inesEntries } from './entries.js';

const renderList = (contentType, entries = inesEntries) =>
    render(
        <EntriesProvider entries={entries}>
            <MemoryRouter>
                <Content contentType={contentType} />
            </MemoryRouter>
        </EntriesProvider>,
    );

const cardTitles = (contentType) =>
    within(document.getElementById(contentType))
        .queryAllByRole('heading', { level: 3 })
        .slice(1)
        .map((heading) => heading.textContent);

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe('Content', () => {
    it('lists only the entries of its content type, newest first, then by id', () => {
        renderList('blog');
        expect(cardTitles('blog')).toEqual([
            'Blog neu',
            'Blog gleicher Tag, größere id',
            'Blog gleicher Tag, kleinere id',
        ]);
        expect(screen.getByRole('button', { name: '2' })).toBeTruthy();
    });

    it.each([
        ['publication', ['Publikation']],
        ['media_appearance', ['Medienauftritt']],
    ])('filters %s entries', (contentType, titles) => {
        renderList(contentType);
        expect(cardTitles(contentType)).toEqual(titles);
    });

    it('shows the empty state when the context has no entries of the type', () => {
        renderList('publication', [entry({ id: 1, title: 'Nur Blog' })]);
        expect(screen.getByText('Keine Beiträge gefunden.')).toBeTruthy();
    });

    it('renders the image from /media and no image for an empty image_path', () => {
        renderList('blog');
        const images = document.querySelectorAll('#blog img');
        expect([...images].map((img) => img.getAttribute('src'))).toEqual(['/media/neu.jpg']);
    });

    it('opens an external link in a new tab', () => {
        const open = vi.spyOn(window, 'open').mockImplementation(() => null);
        renderList('publication', [
            entry({ id: 9, title: 'Extern', content_type: 'publication', external_link: 'https://example.org/a' }),
        ]);
        fireEvent.click(screen.getByText('Extern'));
        expect(open).toHaveBeenCalledWith('https://example.org/a', '_blank');
    });
});
