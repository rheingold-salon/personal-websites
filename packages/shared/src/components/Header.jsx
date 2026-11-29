import { useEffect, useState } from 'react';
import { Typewriter } from 'react-simple-typewriter';
import { useReducedMotion } from './useReducedMotion';

function Header({ logoImage, logoImageSmall, words, name }) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [showTypewriter, setShowTypewriter] = useState(false);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        setIsLoaded(true);
        const timer = setTimeout(() => setShowTypewriter(true), 1000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <header className="p-4">
            <div className="container mx-auto">
                <div className="px-5 flex flex-col items-start">
                    <h1 className="h-16 md:h-24">
                        <img
                            src={logoImage}
                            srcSet={`${logoImageSmall} 300w, ${logoImage} 500w`}
                            sizes="(min-width: 768px) 500px, 300px"
                            className={`w-full h-full object-contain transition-all duration-1000 ease-in-out ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                            alt={name}
                            loading="eager"
                            fetchpriority="high"
                        />
                    </h1>
                    <p className="sr-only">{words.join(', ')}</p>
                    <div className="px-1 text-white text-lg mt-4 min-h-[1.75rem]" aria-hidden="true">
                        {reducedMotion
                            ? words.join(' · ')
                            : showTypewriter && <Typewriter words={words} loop={0} cursor={true} />}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
