import { chmodSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const SITES = ['ines', 'jens'];
const CONTENT_TYPES = ['blog', 'publication', 'media_appearance'];
const STRING_FIELDS = ['title', 'text', 'image_path', 'video_url', 'external_link'];
const FIELDS = ['id', 'site', 'content_type', 'title', 'text', 'date', 'image_path', 'video_url', 'external_link'];
const LIST_TEXT_LENGTH = 400;
const DESCRIPTION_LENGTH = 160;
const TITLE = /<title>[\s\S]*?<\/title>/;
const DESCRIPTION = /<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/;
const CANONICAL = /\s*<link\s+rel="canonical"[^>]*>/;
const ROOT = '<div id="root"></div>';
const SOCIAL_IMAGE = 'og.jpg';
const IMAGE_NAME = /^[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/;
const URL_FIELDS = ['video_url', 'external_link'];

class UsageError extends Error {}

function fail(message) {
    throw new UsageError(message);
}

function parseOptions(argv) {
    const { values } = parseArgs({
        args: argv,
        options: {
            client: { type: 'string' },
            server: { type: 'string' },
            entries: { type: 'string' },
            site: { type: 'string' },
            origin: { type: 'string' },
            out: { type: 'string' },
        },
        strict: true,
    });
    for (const name of ['client', 'server', 'entries', 'site', 'origin', 'out']) {
        if (!values[name]) fail(`missing --${name}`);
    }
    if (!SITES.includes(values.site)) fail(`--site must be one of ${SITES.join(', ')}`);
    return { ...values, origin: parseOrigin(values.origin) };
}

function parseOrigin(value) {
    let url;
    try {
        url = new URL(value);
    } catch {
        fail(`--origin is not a URL: ${value}`);
    }
    if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
        fail(`--origin must be a bare http(s) origin: ${value}`);
    }
    return url.origin;
}

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function isWebUrl(value) {
    try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

function validateEntry(entry, index) {
    const where = `entry ${index}`;
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) fail(`${where} is not an object`);
    if (!Number.isInteger(entry.id) || entry.id < 1) fail(`${where}: id must be a positive integer`);
    if (!SITES.includes(entry.site)) fail(`${where} (id ${entry.id}): site must be one of ${SITES.join(', ')}`);
    if (!CONTENT_TYPES.includes(entry.content_type)) {
        fail(`${where} (id ${entry.id}): content_type must be one of ${CONTENT_TYPES.join(', ')}`);
    }
    for (const field of STRING_FIELDS) {
        if (typeof entry[field] !== 'string') fail(`${where} (id ${entry.id}): ${field} must be a string`);
    }
    if (!entry.title.trim()) fail(`${where} (id ${entry.id}): title is empty`);
    if (!isValidDate(entry.date)) fail(`${where} (id ${entry.id}): date must be YYYY-MM-DD`);
    if (entry.image_path && !IMAGE_NAME.test(entry.image_path)) {
        fail(`${where} (id ${entry.id}): image_path must be a plain file name`);
    }
    for (const field of URL_FIELDS) {
        if (entry[field] && !isWebUrl(entry[field])) fail(`${where} (id ${entry.id}): ${field} must be an http(s) URL`);
    }
    return Object.fromEntries(FIELDS.map((field) => [field, entry[field]]));
}

function loadEntries(path, site) {
    let data;
    try {
        data = JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
        fail(`cannot read entries from ${path}: ${error.message}`);
    }
    if (!Array.isArray(data)) fail(`${path} is not a JSON array`);
    const entries = data.map(validateEntry);
    const ids = new Set();
    for (const entry of entries) {
        if (ids.has(entry.id)) fail(`duplicate id ${entry.id}`);
        ids.add(entry.id);
    }
    const ofSite = entries.filter((entry) => entry.site === site);
    if (ofSite.length === 0) fail(`no entries for site ${site}`);
    return ofSite;
}

function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

function escapeJson(value) {
    return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function summary(text) {
    const flat = text.replace(/\s+/g, ' ').trim();
    return flat.length > DESCRIPTION_LENGTH ? `${flat.slice(0, DESCRIPTION_LENGTH - 1).trimEnd()}…` : flat;
}

function parseTemplate(html) {
    const title = html.match(TITLE);
    const description = html.match(DESCRIPTION);
    if (!title) fail('client index.html has no <title>');
    if (!description) fail('client index.html has no <meta name="description">');
    if (!html.includes(ROOT)) fail(`client index.html has no empty ${ROOT}`);
    const text = title[0].replace(/<\/?title>/g, '').trim();
    return {
        html: html.replace(CANONICAL, ''),
        title: text,
        siteName: text.split('|')[0].trim(),
        description: description[1],
    };
}

function page(template, { title, description, canonical, type, image, jsonLd, html, entries }) {
    const meta = [`<meta name="description" content="${description}" />`];
    if (canonical) {
        meta.push(
            `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
            `<meta property="og:type" content="${type}" />`,
            `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
            `<meta property="og:title" content="${title}" />`,
            `<meta property="og:description" content="${description}" />`,
            `<meta property="og:site_name" content="${escapeHtml(template.siteName)}" />`,
            '<meta property="og:locale" content="de_DE" />',
            `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
        );
        if (image) meta.push(`<meta property="og:image" content="${escapeHtml(image)}" />`);
    } else {
        meta.push('<meta name="robots" content="noindex" />');
    }
    if (jsonLd) meta.push(`<script type="application/ld+json">${escapeJson(jsonLd)}</script>`);
    return template.html
        .replace(TITLE, () => `<title>${title}</title>`)
        .replace(DESCRIPTION, () => meta.join('\n  '))
        .replace(ROOT, () => `<div id="root">${html}</div>\n  <script id="entries" type="application/json">${escapeJson(entries)}</script>`);
}

function articleLd(entry, { canonical, image, author, origin }) {
    return {
        '@context': 'https://schema.org',
        '@type': entry.content_type === 'blog' ? 'BlogPosting' : 'Article',
        headline: entry.title.slice(0, 110),
        datePublished: entry.date,
        url: canonical,
        mainEntityOfPage: canonical,
        author: { '@type': 'Person', name: author, url: `${origin}/` },
        ...(image ? { image: [image] } : {}),
        ...(entry.text.trim() ? { description: summary(entry.text) } : {}),
    };
}

function sitemap(origin, routes) {
    const urls = routes.map((route) => {
        const lastmod = route.lastmod ? `<lastmod>${route.lastmod}</lastmod>` : '';
        return `  <url><loc>${escapeHtml(origin + route.path)}</loc>${lastmod}</url>`;
    });
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function robots(origin) {
    return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}

async function build(options) {
    const entries = loadEntries(options.entries, options.site);
    const template = parseTemplate(readFileSync(join(options.client, 'index.html'), 'utf8'));
    const { render } = await import(pathToFileURL(resolve(options.server)).href);
    if (typeof render !== 'function') fail(`${options.server} does not export render()`);

    const listEntries = entries.map((entry) => ({ ...entry, text: entry.text.slice(0, LIST_TEXT_LENGTH) }));
    const siteTitle = (title) => escapeHtml(`${title} | ${template.siteName}`);
    const defaultImage = existsSync(join(options.client, SOCIAL_IMAGE)) ? `${options.origin}/${SOCIAL_IMAGE}` : null;
    const entryImage = (entry) => (entry.image_path ? `${options.origin}/media/${entry.image_path}` : defaultImage);
    const routes = [
        {
            path: '/',
            file: 'index.html',
            entries: listEntries,
            title: template.title,
            description: template.description,
            type: 'website',
            image: defaultImage,
        },
        {
            path: '/impressum',
            file: 'impressum/index.html',
            entries: [],
            title: siteTitle('Impressum'),
            description: escapeHtml(`Impressum von ${template.siteName}`),
            type: 'website',
            image: defaultImage,
        },
        ...entries.map((entry) => ({
            path: `/content/${entry.id}`,
            file: `content/${entry.id}/index.html`,
            entries: [entry],
            title: siteTitle(entry.title),
            description: entry.text.trim() ? escapeHtml(summary(entry.text)) : template.description,
            type: 'article',
            image: entryImage(entry),
            lastmod: entry.date,
            jsonLd: articleLd(entry, {
                canonical: `${options.origin}/content/${entry.id}`,
                image: entry.image_path ? entryImage(entry) : null,
                author: template.siteName,
                origin: options.origin,
            }),
        })),
        {
            path: '/404',
            file: '404.html',
            entries: [],
            status: 404,
            title: siteTitle('Seite nicht gefunden'),
            description: template.description,
        },
    ];

    const files = new Map();
    for (const route of routes) {
        const { html, status } = render(route.path, route.entries);
        const expected = route.status ?? 200;
        if (status !== expected) fail(`${route.path} rendered with status ${status}, expected ${expected}`);
        files.set(route.file, page(template, {
            ...route,
            html,
            canonical: route.status ? null : `${options.origin}${route.path}`,
        }));
    }
    files.set('sitemap.xml', sitemap(options.origin, routes.filter((route) => !route.status)));
    files.set('robots.txt', robots(options.origin));
    return files;
}

function makeWritable(dir) {
    chmodSync(dir, 0o755);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) makeWritable(path);
        else chmodSync(path, 0o644);
    }
}

function write(options, files) {
    mkdirSync(options.out, { recursive: true });
    cpSync(options.client, options.out, { recursive: true });
    makeWritable(options.out);
    for (const [file, content] of files) {
        const target = join(options.out, file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, content);
    }
}

try {
    const options = parseOptions(process.argv.slice(2));
    if (existsSync(options.out) && readdirSync(options.out).length > 0) fail(`--out ${options.out} is not empty`);
    const files = await build(options);
    write(options, files);
    console.log(`render: wrote ${files.size} files for ${options.site} into ${options.out}`);
} catch (error) {
    console.error(`render: ${error instanceof UsageError ? error.message : error.stack}`);
    process.exit(1);
}
