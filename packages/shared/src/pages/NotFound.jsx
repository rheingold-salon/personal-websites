import { DynamicNavigation, useHttpStatus } from '@monorepo/shared/components';

function NotFound({ logoUrl, title = 'Seite nicht gefunden' }) {
    useHttpStatus(404);

    return (
        <>
            <DynamicNavigation isHomePage={false} logoUrl={logoUrl} />
            <main id="main" tabIndex={-1} className="max-w-4xl mx-auto pt-32 pb-16 px-4 text-center">
                <h1 className="text-2xl font-bold mb-4">{title}</h1>
                <p className="mb-4 text-gray-700">Die Adresse gibt es nicht (mehr).</p>
                <a href="/" className="text-gray-700 underline hover:text-gray-900">
                    Zur Startseite
                </a>
            </main>
        </>
    );
}

export default NotFound;
