import { describe, expect, it } from 'vitest';
import { entryImage, videoEmbed } from '../src/utils/entries.js';
import { entry } from './entries.js';

describe('entryImage', () => {
    it('points at the thumbnails and keeps the original', () => {
        expect(entryImage(entry({ image_path: '1700000000_abc.PNG' }))).toEqual({
            src: '/media/w/1700000000_abc-640.webp',
            srcSet: '/media/w/1700000000_abc-640.webp 640w, /media/w/1700000000_abc-1280.webp 1280w',
            original: '/media/1700000000_abc.PNG',
        });
    });

    it('is null without an image', () => {
        expect(entryImage(entry({ image_path: '' }))).toBeNull();
    });
});

describe('videoEmbed', () => {
    it.each([
        ['https://www.youtube.com/watch?v=5G5CZslY_44&list=PL6&index=17', 'https://www.youtube-nocookie.com/embed/5G5CZslY_44?autoplay=1'],
        ['https://youtu.be/ab7pRjchlaQ?si=DkNeQ3GB', 'https://www.youtube-nocookie.com/embed/ab7pRjchlaQ?autoplay=1'],
        ['https://m.youtube.com/shorts/abcdefgh', 'https://www.youtube-nocookie.com/embed/abcdefgh?autoplay=1'],
        ['https://vimeo.com/123456789', 'https://player.vimeo.com/video/123456789?dnt=1&autoplay=1'],
    ])('embeds %s privacy-friendly', (url, embed) => {
        expect(videoEmbed(url).embed).toBe(embed);
    });

    it.each([
        ['https://www.ardmediathek.de/video/a/b', 'ARD Mediathek'],
        ['https://open.spotify.com/episode/0Hk', 'Spotify'],
        ['https://example.org/video', 'example.org'],
        ['https://www.youtube.com/watch?v=<script>', 'YouTube'],
    ])('only links %s', (url, provider) => {
        expect(videoEmbed(url)).toMatchObject({ provider, embed: null });
    });

    it.each(['javascript:alert(1)', 'not a url'])('rejects %s', (url) => {
        expect(videoEmbed(url)).toBeNull();
    });
});
