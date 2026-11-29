import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { DynamicNavigation } from '@monorepo/shared/components';

afterEach(cleanup);

describe('DynamicNavigation', () => {
    it('links every section by its id, so the links work from every page', () => {
        render(<DynamicNavigation isHomePage={false} logoUrl="/logo.webp" />);
        const nav = screen.getByRole('navigation', { name: 'Hauptnavigation' });
        expect(within(nav).getByRole('link', { name: 'Blog' }).getAttribute('href')).toBe('/#blog');
        expect(within(nav).getByRole('link', { name: 'Zur Startseite' }).getAttribute('href')).toBe('/');
    });

    it('renders the links on the home page before any script runs', () => {
        render(<DynamicNavigation logoUrl="/logo.webp" />);
        expect(screen.getByRole('link', { name: 'Kontakt' }).getAttribute('href')).toBe('/#contact');
    });

    it('opens the mobile menu, closes it with Escape and returns focus to the toggle', () => {
        render(<DynamicNavigation isHomePage={false} logoUrl="/logo.webp" />);
        const toggle = screen.getByRole('button', { name: 'Menü öffnen' });
        const menu = document.getElementById('mobile-menu');
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(menu.className).toContain('invisible');

        fireEvent.click(toggle);
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        expect(menu.className).not.toContain('invisible');
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Menü schließen' }));

        act(() => {
            fireEvent.keyDown(document, { key: 'Escape' });
        });
        expect(menu.className).toContain('invisible');
        expect(document.activeElement).toBe(toggle);
    });
});
