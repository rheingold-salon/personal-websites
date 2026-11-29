import { useEffect, useState } from 'react';
import { FaSearch, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { Embed, useEntries } from '@monorepo/shared/components';
import { entriesOfType, formatDate, prefersReducedMotion } from '@monorepo/shared/utils';

const HEADINGS = { blog: 'Blog', publication: 'Veröffentlichungen', media_appearance: 'In den Medien' };

export function pageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 4) return [1, 2, 3, 4, 5, '…', totalPages];
    if (currentPage >= totalPages - 3) return [1, '…', ...Array.from({ length: 5 }, (_, i) => totalPages - 4 + i)];
    return [1, '…', currentPage - 1, currentPage, currentPage + 1, '…', totalPages];
}

function Card({ entry }) {
    const external = Boolean(entry.external_link);
    return (
        <article className="relative w-full md:w-[calc(33.333%-1rem)] min-w-[280px] max-w-[400px] bg-white rounded-lg shadow-lg flex-shrink-0 hover:shadow-xl motion-safe:hover:scale-105 transition-all duration-300 flex flex-col has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-gray-900">
            <Embed content={entry} interactive={false} sizes="(min-width: 768px) 400px, 100vw" />
            <div className="p-6 flex-grow flex flex-col">
                <h3 className="text-xl font-semibold mb-2">
                    <a
                        href={external ? entry.external_link : `/content/${entry.id}`}
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="after:absolute after:inset-0 focus-visible:outline-none"
                    >
                        {entry.title}
                        {external && <span className="sr-only"> (externer Beitrag, öffnet in neuem Tab)</span>}
                    </a>
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3 flex-grow">{entry.text}</p>
                <time dateTime={entry.date} className="text-sm text-gray-600">{formatDate(entry.date)}</time>
            </div>
        </article>
    );
}

function Content({ contentType }) {
    const entries = entriesOfType(useEntries(), contentType);
    const heading = HEADINGS[contentType];
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isChangingPage, setIsChangingPage] = useState(false);
    const [windowWidth, setWindowWidth] = useState(null);

    useEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const postsPerPage = windowWidth !== null && windowWidth < 768 ? 1 : 3;
    const query = searchQuery.trim().toLowerCase();
    const filtered = entries.filter((entry) => entry.title.toLowerCase().includes(query));
    const totalPages = Math.ceil(filtered.length / postsPerPage);
    const page = Math.min(currentPage, Math.max(totalPages, 1));
    const currentPosts = filtered.slice((page - 1) * postsPerPage, page * postsPerPage);

    const paginate = (pageNumber) => {
        if (prefersReducedMotion()) {
            setCurrentPage(pageNumber);
            return;
        }
        setIsChangingPage(true);
        setTimeout(() => {
            setCurrentPage(pageNumber);
            setTimeout(() => setIsChangingPage(false), 50);
        }, 300);
    };

    const searchId = `${contentType}-search`;

    return (
        <section id={contentType} aria-labelledby={`${contentType}-heading`} className="px-4">
            <h2 id={`${contentType}-heading`} className="text-2xl font-bold text-center mb-8">{heading}</h2>

            <div className="max-w-md mx-auto mb-12 relative">
                <label htmlFor={searchId} className="sr-only">{heading} durchsuchen</label>
                <input
                    id={searchId}
                    type="search"
                    placeholder="Nach Beiträgen suchen..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pl-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400"
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" aria-hidden="true" />
            </div>
            <p className="sr-only" aria-live="polite">
                {query ? `${filtered.length} Beiträge gefunden` : ''}
            </p>

            <div className="max-w-7xl mx-auto">
                {filtered.length === 0 ? (
                    <p className="text-center text-gray-600 py-8">Keine Beiträge gefunden.</p>
                ) : (
                    <div
                        className={`flex flex-wrap justify-center gap-6 transition-opacity duration-300 ${isChangingPage ? 'opacity-0' : 'opacity-100'}`}
                    >
                        {currentPosts.map((entry) => <Card key={entry.id} entry={entry} />)}
                    </div>
                )}

                {totalPages > 1 && (
                    <nav aria-label={`Seiten ${heading}`} className="flex justify-center items-center mt-12 gap-2">
                        <button
                            type="button"
                            onClick={() => paginate(page - 1)}
                            disabled={page === 1}
                            aria-label="Vorherige Seite"
                            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors duration-300"
                        >
                            <FaChevronLeft className="text-gray-600" aria-hidden="true" />
                        </button>

                        {pageNumbers(page, totalPages).map((pageNumber, index) => (
                            pageNumber === '…' ? (
                                <span key={`gap-${index}`} className="w-8 text-center" aria-hidden="true">…</span>
                            ) : (
                                <button
                                    key={pageNumber}
                                    type="button"
                                    onClick={() => paginate(pageNumber)}
                                    aria-label={`Seite ${pageNumber}`}
                                    aria-current={pageNumber === page ? 'page' : undefined}
                                    className={`w-8 h-8 rounded-lg transition-all duration-300 ${pageNumber === page ? 'bg-gray-900 text-white' : 'hover:bg-gray-100'}`}
                                >
                                    {pageNumber}
                                </button>
                            )
                        ))}

                        <button
                            type="button"
                            onClick={() => paginate(page + 1)}
                            disabled={page === totalPages}
                            aria-label="Nächste Seite"
                            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors duration-300"
                        >
                            <FaChevronRight className="text-gray-600" aria-hidden="true" />
                        </button>
                    </nav>
                )}
            </div>
        </section>
    );
}

export default Content;
