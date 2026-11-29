function Footer({ socialLinks }) {
    return (
        <footer className="bg-transparent p-4 text-white">
            <div className="flex justify-end items-center px-5">
                <ul className="flex space-x-4">
                    {socialLinks.map(({ label, href, icon: Icon, ariaLabel }) => (
                        <li key={label}>
                            <a
                                aria-label={`${ariaLabel} (öffnet in neuem Tab)`}
                                className="block hover:scale-105 transition duration-300 ease-in-out"
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Icon size="2em" aria-hidden="true" />
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </footer>
    );
}

export default Footer;
