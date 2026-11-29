import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function MobileMenu({ isMobileMenuOpen, closeMenu, linkAnimationClasses, handleLinkClick, navLinks }) {
    const closeButton = useRef(null);

    useEffect(() => {
        if (!isMobileMenuOpen) return undefined;
        closeButton.current?.focus();
        const onKeyDown = (event) => {
            if (event.key === 'Escape') closeMenu();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isMobileMenuOpen, closeMenu]);

    return (
        <div
            id="mobile-menu"
            className={`fixed top-0 right-0 h-full w-64 bg-black bg-opacity-95 transform transition-[transform,visibility] duration-300 ease-in-out z-50 md:hidden ${isMobileMenuOpen ? 'translate-x-0 visible' : 'translate-x-full invisible'}`}
        >
            <div className="flex justify-end p-4">
                <button
                    ref={closeButton}
                    type="button"
                    onClick={closeMenu}
                    className="text-white p-2"
                    aria-label="Menü schließen"
                >
                    <X size={24} aria-hidden="true" />
                </button>
            </div>
            <nav aria-label="Menü">
                <ul className="flex flex-col p-4">
                    {navLinks.map((link) => (
                        <li key={link.id} className="mb-4">
                            <a
                                href={link.href}
                                onClick={(event) => handleLinkClick(event, link.id)}
                                className={`text-white text-xl block py-2 ${linkAnimationClasses}`}
                            >
                                {link.text}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}
