import { DynamicNavigation, useHttpStatus } from '@monorepo/shared/components';

function NotFound({ logoUrl, title = 'Seite nicht gefunden' }) {
    useHttpStatus(404);

    return (
        <>
            <DynamicNavigation isHomePage={false} logoUrl={logoUrl} />
            <div className="max-w-4xl mx-auto py-16 px-4 text-center">
                <h1 className="text-2xl font-bold mb-4">{title}</h1>
                <a href="/" className="text-gray-600 hover:text-gray-900">
                    Zur Startseite
                </a>
            </div>
        </>
    );
}

export default NotFound;
