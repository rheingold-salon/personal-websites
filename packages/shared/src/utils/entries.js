export const THUMBNAIL_WIDTHS = [640, 1280];

const PROVIDER_NAMES = {
    'ardmediathek.de': 'ARD Mediathek',
    '3sat.de': '3sat',
    'plus.rtl.de': 'RTL+',
    'linkedin.com': 'LinkedIn',
    'podcasts.apple.com': 'Apple Podcasts',
    'open.spotify.com': 'Spotify',
};

export function entriesOfType(entries, contentType) {
    return entries
        .filter((entry) => entry.content_type === contentType)
        .sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
}

export function findEntry(entries, id) {
    return entries.find((entry) => String(entry.id) === String(id)) ?? null;
}

export function entryImage(entry) {
    if (!entry.image_path) return null;
    const stem = entry.image_path.replace(/\.[^.]+$/, '');
    const thumbnail = (width) => `/media/w/${stem}-${width}.webp`;
    return {
        src: thumbnail(THUMBNAIL_WIDTHS[0]),
        srcSet: THUMBNAIL_WIDTHS.map((width) => `${thumbnail(width)} ${width}w`).join(', '),
        original: `/media/${entry.image_path}`,
    };
}

function youtubeId(url, host) {
    if (host === 'youtu.be') return url.pathname.slice(1);
    return url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
}

export function videoEmbed(value) {
    let url;
    try {
        url = new URL(value);
    } catch {
        return null;
    }
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const host = url.hostname.replace(/^(www|m)\./, '');
    if (['youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)) {
        const id = youtubeId(url, host);
        const embed = id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : null;
        return { url: url.href, provider: 'YouTube', embed };
    }
    if (['vimeo.com', 'player.vimeo.com'].includes(host)) {
        const id = url.pathname.match(/(\d{5,})/)?.[1];
        return { url: url.href, provider: 'Vimeo', embed: id ? `https://player.vimeo.com/video/${id}?dnt=1&autoplay=1` : null };
    }
    return { url: url.href, provider: PROVIDER_NAMES[host] ?? host, embed: null };
}

export function formatDate(date) {
    return new Date(date).toLocaleDateString('de-DE', { timeZone: 'UTC' });
}

export function readEntries(doc) {
    const script = doc.getElementById('entries');
    return script ? JSON.parse(script.textContent) : [];
}
