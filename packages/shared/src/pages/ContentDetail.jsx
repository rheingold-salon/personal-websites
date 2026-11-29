import { useParams, useNavigate } from 'react-router-dom';
import { Embed, DynamicNavigation, useEntries } from '@monorepo/shared/components';
import { findEntry, formatDate } from '@monorepo/shared/utils';
import NotFound from './NotFound';

function ContentDetail({ logoUrl }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const content = findEntry(useEntries(), id);

    if (!content) {
        return <NotFound logoUrl={logoUrl} title="Beitrag nicht gefunden" />;
    }

    return (
        <>
            <DynamicNavigation isHomePage={false} logoUrl={logoUrl} />
            <article className="max-w-4xl mx-auto py-16 px-4">
                <button
                    onClick={() => navigate(-1)}
                    className="mb-8 text-gray-600 hover:text-gray-900"
                >
                    ← Zurück
                </button>

                <h1 className="text-4xl font-bold mb-8">{content.title}</h1>

                <Embed content={content} />

                <div className="prose max-w-none mt-8">
                    <p className="whitespace-pre-wrap text-gray-700">{content.text}</p>
                </div>

                <div className="mt-8 text-gray-500">
                    {formatDate(content.date)}
                </div>
            </article>
        </>
    );
}

export default ContentDetail;
