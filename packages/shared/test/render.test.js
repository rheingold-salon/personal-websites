import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const renderScript = join(here, '../scripts/render.mjs');
const fixture = join(here, 'fixtures/entries.json');
const appDir = join(here, '../../../apps/ines-portfolio');
const origin = 'https://www.inesimdahl.de';

const run = (command, args, options = {}) => {
    const result = spawnSync(command, args, { encoding: 'utf8', ...options });
    if (result.error) throw result.error;
    return result;
};

const viteBin = () => {
    const require = createRequire(join(appDir, 'package.json'));
    const pkg = require.resolve('vite/package.json');
    return join(dirname(pkg), JSON.parse(readFileSync(pkg, 'utf8')).bin.vite);
};

const setModes = (dir, dirMode, fileMode) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) setModes(path, dirMode, fileMode);
        else chmodSync(path, fileMode);
    }
    chmodSync(dir, dirMode);
};

let tmp;
let out;
const read = (file) => readFileSync(join(out, file), 'utf8');

const render = (args) => run(process.execPath, [renderScript, ...args]);
const renderArgs = (entries, target) => [
    '--client', join(tmp, 'dist'),
    '--server', join(tmp, 'dist-server/entry-server.js'),
    '--entries', entries,
    '--site', 'ines',
    '--origin', origin,
    '--out', target,
];

const jsonLd = (html) =>
    [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((match) => JSON.parse(match[1]));

const embeddedEntries = (html) =>
    JSON.parse(html.match(/<script id="entries" type="application\/json">([\s\S]*?)<\/script>/)[1]);

beforeAll(() => {
    tmp = mkdtempSync(join(tmpdir(), 'render-test-'));
    out = join(tmp, 'out');
    for (const args of [
        ['build', '--outDir', join(tmp, 'dist'), '--logLevel', 'error'],
        ['build', '--ssr', 'src/entry-server.jsx', '--outDir', join(tmp, 'dist-server'), '--logLevel', 'error'],
    ]) {
        const result = run(process.execPath, [viteBin(), ...args], { cwd: appDir });
        if (result.status !== 0) throw new Error(result.stderr || result.stdout);
    }
    setModes(join(tmp, 'dist'), 0o555, 0o444);
    const result = render(renderArgs(fixture, out));
    if (result.status !== 0) throw new Error(result.stderr);
}, 120_000);

afterAll(() => {
    if (!tmp) return;
    if (existsSync(join(tmp, 'dist'))) setModes(join(tmp, 'dist'), 0o755, 0o644);
    rmSync(tmp, { recursive: true, force: true });
});

const base = { id: 1, site: 'ines', content_type: 'blog', title: 'x', text: '', date: '2024-01-01', image_path: '', video_url: '', external_link: '' };

describe('render.mjs', () => {
    it('writes every page of the site next to the client assets', () => {
        for (const file of [
            'index.html',
            'impressum/index.html',
            'content/1/index.html',
            'content/2/index.html',
            'content/3/index.html',
            'content/4/index.html',
            'content/5/index.html',
            '404.html',
            'sitemap.xml',
            'robots.txt',
        ]) {
            expect(existsSync(join(out, file)), file).toBe(true);
        }
        const script = read('index.html').match(/src="(\/assets\/[^"]+\.js)"/)[1];
        expect(existsSync(join(out, script))).toBe(true);
    });

    it('renders from a read-only client build and leaves the output writable', () => {
        expect(statSync(join(tmp, 'dist/index.html')).mode & 0o222).toBe(0);
        expect(statSync(join(out, 'index.html')).mode & 0o777).toBe(0o644);
        expect(statSync(join(out, 'assets')).mode & 0o777).toBe(0o755);
    });

    it('writes no page for an entry of the other site', () => {
        expect(existsSync(join(out, 'content/6'))).toBe(false);
        expect(read('sitemap.xml')).not.toContain('/content/6');
        expect(embeddedEntries(read('index.html')).map((entry) => entry.id)).not.toContain(6);
    });

    it('sets a canonical link per page', () => {
        const canonical = (file) => read(file).match(/<link rel="canonical" href="([^"]+)"/g);
        expect(canonical('index.html')).toEqual([`<link rel="canonical" href="${origin}/"`]);
        expect(canonical('impressum/index.html')).toEqual([`<link rel="canonical" href="${origin}/impressum"`]);
        expect(canonical('content/1/index.html')).toEqual([`<link rel="canonical" href="${origin}/content/1"`]);
        expect(canonical('404.html')).toBeNull();
    });

    it('pre-renders the pages with per-page titles', () => {
        const detail = read('content/1/index.html');
        expect(detail).toContain('<title>Älterer Blogbeitrag | Ines Imdahl</title>');
        expect(detail).toContain('<meta name="description" content="Erster Absatz. Zweiter Absatz." />');
        expect(detail).toMatch(/<h1 class="[^"]*">Älterer Blogbeitrag<\/h1>/);
        expect(read('index.html')).toContain('Neuerer Blogbeitrag');
    });

    it('renders the 404 page', () => {
        const page = read('404.html');
        expect(page).toContain('Seite nicht gefunden');
        expect(embeddedEntries(page)).toEqual([]);
    });

    it('embeds truncated entries on the home page and the full entry on its page', () => {
        const home = embeddedEntries(read('index.html'));
        expect(home.map((entry) => entry.id).sort()).toEqual([1, 2, 3, 4, 5]);
        expect(home.find((entry) => entry.id === 2).text).toHaveLength(400);
        const detail = embeddedEntries(read('content/2/index.html'));
        expect(detail).toHaveLength(1);
        expect(detail[0].text).toMatch(/ENDE-DES-TEXTES$/);
    });

    it('escapes a title containing </script>', () => {
        const page = read('content/3/index.html');
        const script = page.match(/<script id="entries" type="application\/json">([\s\S]*?)<\/script>/)[1];
        expect(script).not.toContain('<');
        expect(embeddedEntries(page)[0].title).toBe('Titel mit </script><script>alert(1)</script>');
        expect(page).toContain('<title>Titel mit &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt; | Ines Imdahl</title>');
        const ld = page.match(/<script type="application\/ld\+json">([^<]*)<\/script>/g);
        expect(ld).toHaveLength(2);
        expect(page.match(/<script/g)).toHaveLength(4);
        expect(jsonLd(page).find((item) => item['@type'] === 'Article').headline).toBe('Titel mit </script><script>alert(1)</script>');
    });

    it('describes each page for search engines and link previews', () => {
        const meta = (file, key) => read(file).match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
        expect(meta('index.html', 'og:type')).toBe('website');
        expect(meta('index.html', 'og:url')).toBe(`${origin}/`);
        expect(meta('index.html', 'og:image')).toBe(`${origin}/og.jpg`);
        expect(meta('content/1/index.html', 'og:type')).toBe('article');
        expect(meta('content/1/index.html', 'og:title')).toBe('Älterer Blogbeitrag | Ines Imdahl');
        expect(meta('content/1/index.html', 'og:image')).toBe(`${origin}/media/blog-1.jpg`);
        expect(meta('content/4/index.html', 'og:image')).toBe(`${origin}/og.jpg`);
        expect(meta('content/1/index.html', 'twitter:card')).toBe('summary_large_image');
        expect(meta('404.html', 'robots')).toBe('noindex');
        expect(meta('index.html', 'robots')).toBeUndefined();
    });

    it('marks content pages up as articles by the site owner', () => {
        const items = jsonLd(read('content/1/index.html'));
        expect(items.map((item) => item['@type']).sort()).toEqual(['BlogPosting', 'Person']);
        const article = items.find((item) => item['@type'] === 'BlogPosting');
        expect(article).toMatchObject({
            '@type': 'BlogPosting',
            headline: 'Älterer Blogbeitrag',
            datePublished: '2024-01-15',
            url: `${origin}/content/1`,
            author: { '@type': 'Person', name: 'Ines Imdahl' },
            image: [`${origin}/media/blog-1.jpg`],
        });
        expect(jsonLd(read('content/3/index.html')).map((item) => item['@type'])).toContain('Article');
        expect(jsonLd(read('index.html')).map((item) => item['@type'])).toEqual(['Person']);
    });

    it('lists the indexable pages in the sitemap with absolute URLs', () => {
        const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
        expect(urls).toEqual([
            `${origin}/`,
            `${origin}/impressum`,
            ...[1, 2, 3, 4, 5].map((id) => `${origin}/content/${id}`),
        ]);
        expect(read('sitemap.xml')).toContain(`<loc>${origin}/content/1</loc><lastmod>2024-01-15</lastmod>`);
        expect(read('sitemap.xml')).toContain(`<loc>${origin}/</loc></url>`);
        expect(read('robots.txt')).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
    });

    it.each([
        ['not a JSON array', { not: 'an array' }],
        ['an invalid entry', [{ id: 1, site: 'ines', content_type: 'podcast', title: 'x', text: '', date: '2024-01-01', image_path: '', video_url: '', external_link: '' }]],
        ['a bad date', [{ id: 1, site: 'ines', content_type: 'blog', title: 'x', text: '', date: '2024-13-01', image_path: '', video_url: '', external_link: '' }]],
        ['an image path with a directory', [{ ...base, image_path: '../secret.jpg' }]],
        ['a script video URL', [{ ...base, video_url: 'javascript:alert(1)' }]],
        ['a non-web external link', [{ ...base, external_link: 'data:text/html,x' }]],
        ['zero entries for the site', [{ id: 1, site: 'jens', content_type: 'blog', title: 'x', text: '', date: '2024-01-01', image_path: '', video_url: '', external_link: '' }]],
    ])('fails without output for %s', (name, data) => {
        const entries = join(tmp, `${name.replaceAll(' ', '-')}.json`);
        const target = join(tmp, `out-${name.replaceAll(' ', '-')}`);
        writeFileSync(entries, JSON.stringify(data));
        const result = render(renderArgs(entries, target));
        expect(result.status).not.toBe(0);
        expect(result.stderr).toMatch(/^render: /);
        expect(existsSync(target)).toBe(false);
    });
});
