import { useState } from 'react';
import { FaPlay } from 'react-icons/fa';
import { entryImage, videoEmbed } from '../utils/entries.js';

const FRAME = 'relative pt-[56.25%] w-full rounded-t-lg overflow-hidden bg-gray-100';

function Thumbnail({ image, sizes, fit }) {
    return (
        <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={sizes}
            alt=""
            className={`absolute inset-0 w-full h-full ${fit}`}
            loading="lazy"
            decoding="async"
        />
    );
}

function PlayBadge() {
    return (
        <span className="absolute inset-0 flex items-center justify-center bg-black/30" aria-hidden="true">
            <FaPlay className="w-14 h-14 text-white opacity-90" />
        </span>
    );
}

export default function Embed({ content, interactive = true, sizes = '100vw' }) {
    const [playing, setPlaying] = useState(false);
    const image = entryImage(content);
    const video = content.content_type === 'media_appearance' && content.video_url ? videoEmbed(content.video_url) : null;

    if (!video) {
        if (!image) return null;
        return (
            <div className={FRAME}>
                <Thumbnail image={image} sizes={sizes} fit="object-contain" />
            </div>
        );
    }

    if (playing && video.embed) {
        return (
            <div className={FRAME}>
                <iframe
                    src={video.embed}
                    title={content.title}
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                />
            </div>
        );
    }

    const poster = image
        ? <Thumbnail image={image} sizes={sizes} fit="object-cover" />
        : <span className="absolute inset-0 bg-gray-800" aria-hidden="true" />;

    if (!interactive) {
        return (
            <div className={FRAME}>
                {poster}
                <PlayBadge />
            </div>
        );
    }

    return (
        <div>
            <div className={FRAME}>
                {poster}
                {video.embed ? (
                    <button
                        type="button"
                        onClick={() => setPlaying(true)}
                        className="absolute inset-0 w-full h-full"
                        aria-label={`Video „${content.title}“ von ${video.provider} laden und abspielen`}
                    >
                        <PlayBadge />
                    </button>
                ) : (
                    <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0"
                        aria-label={`„${content.title}“ bei ${video.provider} ansehen (öffnet in neuem Tab)`}
                    >
                        <PlayBadge />
                    </a>
                )}
            </div>
            <p className="mt-2 text-sm text-gray-600">
                {video.embed
                    ? <>Beim Abspielen lädt das Video von {video.provider}; dabei werden Daten an {video.provider} übertragen. </>
                    : null}
                <a href={video.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-900">
                    Bei {video.provider} öffnen<span className="sr-only"> (öffnet in neuem Tab)</span>
                </a>
            </p>
        </div>
    );
}
