import { FaPhone, FaMapMarkerAlt, FaEnvelope } from "react-icons/fa";
function Contact({ email, socialLinks }) {
    return (
        <section id="contact" className="flex flex-col items-center justify-center px-4 pb-8">
            <h2 className="text-2xl font-bold mb-8">Kontakt</h2>

            <a
                href={`mailto:${email}`}
                className="text-xl mb-4 flex items-center hover:text-gray-600 transition-colors duration-300"
            >
                <FaEnvelope className="mr-2" aria-hidden="true" /> {email}
            </a>
            <a href="tel:+49221860060" className="text-xl mb-4 flex items-center hover:text-gray-600 transition-colors duration-300">
                <FaPhone className="mr-2" aria-hidden="true" /> 0221-86006-0
            </a>
            <a
                href="https://maps.app.goo.gl/g3fxG6YiKFzm4CFE8"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xl mb-4 flex items-center text-center hover:text-gray-600 transition-colors duration-300">
                <FaMapMarkerAlt className="mr-2 flex-shrink-0" aria-hidden="true" />Hohe Straße 160-168, 50667 Köln
                <span className="sr-only"> (Google Maps, öffnet in neuem Tab)</span>
            </a>
            <div className="flex space-x-6">
                {socialLinks.map(({ label, href, icon: Icon, ariaLabel }) => (
                    <a
                        key={label}
                        aria-label={`${ariaLabel} (öffnet in neuem Tab)`}
                        href={href}
                        className="text-2xl hover:scale-110 transition-transform duration-300"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Icon aria-hidden="true" />
                    </a>
                ))}
            </div>
            <a
                href="/impressum"
                className="text-xl mt-10 flex border-t-2 border-grey-200 items-center hover:text-gray-600 transition-colors duration-300"
            >
                Impressum
            </a>
        </section>
    );
}

export default Contact;