import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { scrollToSection, scrollToTop } from '../utils/scrollToSection';
import MobileMenu from './MobileMenu';

const NAV_LINKS = [
    { id: 'about', text: 'Über mich' },
    { id: 'offerings', text: 'Angebote' },
    { id: 'blog', text: 'Blog' },
    { id: 'books', text: 'Bücher' },
    { id: 'media_appearance', text: 'In den Medien' },
    { id: 'publication', text: 'Veröffentlichungen' },
    { id: 'contact', text: 'Kontakt' },
].map((link) => ({ ...link, href: `/#${link.id}` }));

const LINK_ANIMATION = 'relative after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full after:ease-in-out hover:scale-105 transition duration-300 ease-in-out';

const onHomePage = () => window.location.pathname === '/';

const DynamicNavigation = ({ logoUrl, isHomePage = true }) => {
    const [isScrolledPastLanding, setIsScrolledPastLanding] = useState(!isHomePage);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const toggleButton = useRef(null);

    useEffect(() => {
        if (!isHomePage) return undefined;
        const handleScroll = () => setIsScrolledPastLanding(window.scrollY > window.innerHeight * 0.7);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isHomePage]);

    const closeMenu = useCallback(() => {
        setIsMobileMenuOpen(false);
        toggleButton.current?.focus();
    }, []);

    const handleLinkClick = (event, sectionId) => {
        setIsMobileMenuOpen(false);
        if (!onHomePage()) return;
        event.preventDefault();
        scrollToSection(sectionId);
    };

    const handleLogoClick = (event) => {
        if (!onHomePage()) return;
        event.preventDefault();
        scrollToTop();
    };

    const compact = isScrolledPastLanding;
    const navClasses = compact
        ? 'fixed top-0 left-0 right-0 bg-black bg-opacity-90 flex items-center h-16 transition-all duration-300 z-50 px-6'
        : 'w-64 bg-transparent p-10 transition-all duration-300';
    const linkClasses = compact
        ? `block px-4 text-white text-sm ${LINK_ANIMATION}`
        : `block py-3 text-2xl text-white ${LINK_ANIMATION}`;
    const listClasses = compact ? 'hidden md:flex flex-row space-x-4 items-center flex-1 justify-end' : 'block';

    return (
        <>
            <nav aria-label="Hauptnavigation" className={`${navClasses} ${isHomePage ? 'nav-fade-in' : ''}`}>
                {compact && (
                    <a
                        href="/"
                        onClick={handleLogoClick}
                        aria-label="Zur Startseite"
                        className="flex-shrink-0 mr-8 transform hover:scale-105 transition-transform duration-300 ease-in-out relative group"
                    >
                        <img src={logoUrl} alt="" className="h-8 w-auto" />
                        <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-full blur-md" aria-hidden="true" />
                    </a>
                )}
                <ul className={listClasses}>
                    {NAV_LINKS.map((link) => (
                        <li key={link.id}>
                            <a href={link.href} onClick={(event) => handleLinkClick(event, link.id)} className={linkClasses}>
                                {link.text}
                            </a>
                        </li>
                    ))}
                </ul>
                {compact && (
                    <button
                        ref={toggleButton}
                        type="button"
                        onClick={() => setIsMobileMenuOpen(true)}
                        className={`md:hidden text-white p-2 ml-auto ${isMobileMenuOpen ? 'invisible' : ''}`}
                        aria-label="Menü öffnen"
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="mobile-menu"
                    >
                        <Menu size={24} aria-hidden="true" />
                    </button>
                )}
            </nav>
            {compact && (
                <MobileMenu
                    isMobileMenuOpen={isMobileMenuOpen}
                    closeMenu={closeMenu}
                    linkAnimationClasses={LINK_ANIMATION}
                    handleLinkClick={handleLinkClick}
                    navLinks={NAV_LINKS}
                />
            )}
            {compact && isMobileMenuOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={closeMenu} aria-hidden="true" />
            )}
        </>
    );
};

export default DynamicNavigation;
