import { useParams } from 'react-router-dom';
import { Embed, DynamicNavigation, useEntries } from '@monorepo/shared/components';
import { findEntry, formatDate } from '@monorepo/shared/utils';
import NotFound from './NotFound';

function ContentDetail({ logoUrl }) {
    const { id } = useParams();
    const content = findEntry(useEntries(), id);

    if (!content) {
        return <NotFound logoUrl={logoUrl} title="Beitrag nicht gefunden" />;
    }

    return (
        <>
            <DynamicNavigation isHomePage={false} logoUrl={logoUrl} />
            <main id="main" tabIndex={-1} className="max-w-4xl mx-auto pt-24 pb-16 px-4">
                <article>
                    <a href={`/#${content.content_type}`} className="inline-block mb-8 text-gray-600 hover:text-gray-900">
                        ← Zurück zur Übersicht
                    </a>

                    <h1 className="text-3xl md:text-4xl font-bold mb-8 break-words">{content.title}</h1>

                    <Embed content={content} sizes="(min-width: 896px) 864px, 100vw" />

                    <div className="prose max-w-none mt-8">
                        <p className="whitespace-pre-wrap text-gray-700">{content.text}</p>
                    </div>

                    {content.external_link && (
                        <p className="mt-8">
                            <a
                                href={content.external_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition duration-300"
                            >
                                Zum Beitrag<span className="sr-only"> (öffnet in neuem Tab)</span> ↗
                            </a>
                        </p>
                    )}

                    <time dateTime={content.date} className="block mt-8 text-gray-600">
                        {formatDate(content.date)}
                    </time>
                </article>
            </main>
        </>
    );
}

export default ContentDetail;
