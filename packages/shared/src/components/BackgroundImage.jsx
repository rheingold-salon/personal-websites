function BackgroundImage({ imageUrl, imageUrlSmall, gradientFrom, gradientTo, fotoCredit }) {
    return (
        <>
            <img
                src={imageUrlSmall}
                className="absolute brightness-90 inset-0 object-cover h-full w-full z-[-3]"
                srcSet={`${imageUrlSmall} 1x, ${imageUrl} 2x`}
                alt=""
                loading="eager"
                fetchpriority="high"
            />
            <div
                className={`fixed inset-0 z-[-2] bg-gradient-to-r from-${gradientFrom}/10 to-${gradientTo}/10 mix-blend-overlay`}
                aria-hidden="true"
            />
            <aside aria-label="Bildnachweis" className="absolute bottom-2 left-8 px-2 py-0.5 rounded bg-black/60 text-white text-xs z-10">
                Foto: {fotoCredit}
            </aside>
        </>
    );
}

export default BackgroundImage;
