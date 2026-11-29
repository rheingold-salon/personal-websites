export function entriesOfType(entries, contentType) {
    return entries
        .filter((entry) => entry.content_type === contentType)
        .sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
}

export function findEntry(entries, id) {
    return entries.find((entry) => String(entry.id) === String(id)) ?? null;
}

export function entryImageUrl(entry) {
    return entry.image_path ? `/media/${entry.image_path}` : '';
}

export function formatDate(date) {
    return new Date(date).toLocaleDateString('de-DE', { timeZone: 'UTC' });
}

export function readEntries(doc) {
    const script = doc.getElementById('entries');
    return script ? JSON.parse(script.textContent) : [];
}
