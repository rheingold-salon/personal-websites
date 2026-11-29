import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EntriesProvider } from '@monorepo/shared/components';
import Content, { pageNumbers } from '../src/pages/Content.jsx';
import { entry, inesEntries } from './entries.js';

const renderList = (contentType, entries = inesEntries) =>
    render(
        <EntriesProvider entries={entries}>
            <MemoryRouter>
                <Content contentType={contentType} />
            </MemoryRouter>
        </EntriesProvider>,
    );

const section = (contentType) => within(document.getElementById(contentType));
const cardTitles = (contentType) =>
    section(contentType).queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('Content', () => {
    it('lists only the entries of its content type, newest first, then by id', () => {
        renderList('blog');
        expect(section('blog').getByRole('heading', { level: 2, name: 'Blog' })).toBeTruthy();
        expect(cardTitles('blog')).toEqual([
            'Blog neu',
            'Blog gleicher Tag, größere id',
            'Blog gleicher Tag, kleinere id',
        ]);
        expect(screen.getByRole('button', { name: 'Seite 2' })).toBeTruthy();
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

    it('renders the image thumbnails from /media/w and no image for an empty image_path', () => {
        renderList('blog');
        const images = [...document.querySelectorAll('#blog img')];
        expect(images.map((img) => img.getAttribute('src'))).toEqual(['/media/w/neu-640.webp']);
        expect(images[0].getAttribute('srcset')).toBe('/media/w/neu-640.webp 640w, /media/w/neu-1280.webp 1280w');
    });

    it('links each card title to its page', () => {
        renderList('blog');
        const link = screen.getByRole('link', { name: 'Blog neu' });
        expect(link.getAttribute('href')).toBe('/content/2');
        expect(link.getAttribute('target')).toBeNull();
        expect(link.closest('article')).toBeTruthy();
    });

    it('links an external entry to its target in a new tab', () => {
        renderList('publication', [
            entry({ id: 9, title: 'Extern', content_type: 'publication', external_link: 'https://example.org/a' }),
        ]);
        const link = screen.getByRole('link', { name: /^Extern/ });
        expect(link.getAttribute('href')).toBe('https://example.org/a');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it('loads no third-party frame in the list', () => {
        renderList('media_appearance');
        expect(document.querySelector('#media_appearance iframe')).toBeNull();
        expect(section('media_appearance').queryByRole('button', { name: /laden/ })).toBeNull();
    });

    it('labels the search field and filters by title', () => {
        renderList('blog');
        fireEvent.change(screen.getByLabelText('Blog durchsuchen'), { target: { value: 'gleicher' } });
        expect(cardTitles('blog')).toEqual(['Blog gleicher Tag, größere id', 'Blog gleicher Tag, kleinere id']);
        expect(screen.getByText('2 Beiträge gefunden')).toBeTruthy();
    });

    it('marks the page that is shown as current, also past the ellipsis', () => {
        vi.useFakeTimers();
        const many = Array.from({ length: 30 }, (_, i) => entry({ id: i + 1, title: `Beitrag ${i + 1}`, date: `2024-01-${String(30 - i).padStart(2, '0')}` }));
        renderList('blog', many);
        fireEvent.click(screen.getByRole('button', { name: 'Seite 5' }));
        act(() => vi.advanceTimersByTime(400));
        fireEvent.click(screen.getByRole('button', { name: 'Seite 6' }));
        act(() => vi.advanceTimersByTime(400));
        const current = screen.getAllByRole('button', { current: 'page' });
        expect(current.map((button) => button.textContent)).toEqual(['6']);
        expect(cardTitles('blog')).toEqual(['Beitrag 16', 'Beitrag 17', 'Beitrag 18']);
    });
});

describe('pageNumbers', () => {
    it.each([
        [1, 5, [1, 2, 3, 4, 5]],
        [2, 10, [1, 2, 3, 4, 5, '…', 10]],
        [7, 10, [1, '…', 6, 7, 8, 9, 10]],
        [6, 10, [1, '…', 5, 6, 7, '…', 10]],
        [5, 12, [1, '…', 4, 5, 6, '…', 12]],
    ])('page %i of %i', (current, total, expected) => {
        expect(pageNumbers(current, total)).toEqual(expected);
    });
});
