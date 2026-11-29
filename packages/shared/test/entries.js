export const entry = (fields) => ({
    site: 'ines',
    content_type: 'blog',
    text: 'Text',
    date: '2024-01-01',
    image_path: '',
    video_url: '',
    external_link: '',
    ...fields,
});

export const inesEntries = [
    entry({ id: 1, title: 'Blog alt', date: '2023-05-01' }),
    entry({ id: 2, title: 'Blog neu', date: '2024-06-01', image_path: 'neu.jpg' }),
    entry({ id: 3, title: 'Blog gleicher Tag, kleinere id', date: '2024-02-01' }),
    entry({ id: 7, title: 'Blog gleicher Tag, größere id', date: '2024-02-01' }),
    entry({ id: 4, title: 'Publikation', content_type: 'publication', date: '2025-01-01' }),
    entry({ id: 5, title: 'Medienauftritt', content_type: 'media_appearance', video_url: 'https://youtu.be/xyz123' }),
];

export const jensEntry = entry({ id: 6, site: 'jens', title: 'Jens Beitrag' });
