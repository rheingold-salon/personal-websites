import { useState } from 'react';

const CARD = 'flex flex-col items-center p-6 rounded-lg shadow-lg transition duration-300 bg-white h-full';

function Picture({ offering, name }) {
    if (!offering.image) return null;
    return (
        <div className="w-full aspect-[4/3] relative rounded-t-lg overflow-hidden mb-6">
            <img
                src={offering.image}
                alt={`${name} – ${offering.title}`}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
                decoding="async"
            />
        </div>
    );
}

export const OfferingsCard = ({ offering, name }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!offering.hasLongContent) {
        const external = !offering.link.startsWith('mailto:');
        return (
            <a
                href={offering.link}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`${CARD} hover:shadow-xl motion-safe:hover:scale-105`}
            >
                <Picture offering={offering} name={name} />
                <div className="mb-6 text-gray-700" aria-hidden="true">{offering.icon}</div>
                <h3 className="text-2xl font-semibold mb-4">
                    {offering.title}
                    {external && <span className="sr-only"> (öffnet in neuem Tab)</span>}
                </h3>
                <div className="text-gray-600 text-left">{offering.description}</div>
            </a>
        );
    }

    return (
        <div className={CARD}>
            <Picture offering={offering} name={name} />
            <div className="mb-6 text-gray-700" aria-hidden="true">{offering.icon}</div>
            <h3 className="text-2xl font-semibold mb-4">{offering.title}</h3>
            <div className={`text-gray-600 text-left ${isExpanded ? '' : 'relative'}`}>
                <div className={isExpanded ? '' : 'max-h-48 overflow-hidden'}>{offering.description}</div>
                {!isExpanded && <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent" aria-hidden="true" />}
                <button
                    type="button"
                    className="relative mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 w-full text-center"
                    aria-expanded={isExpanded}
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    {isExpanded ? 'Weniger anzeigen' : 'Mehr anzeigen'}
                </button>
            </div>
        </div>
    );
};
