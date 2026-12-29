// src/components/SiteFooter.jsx
// The one footer used on every page (matte black, 4 columns, gold Subscribe button).
// Styles: SiteFooter.css (classes start with "chf-" so no page stylesheet clashes).

import React, { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.avif";
import "./SiteFooter.css";

const IMPORTANT_LINKS = [
    { label: "About us", to: "/aboutus" },
    { label: "Contact us", to: "/contactus" },
    { label: "Track order", to: "/account/orders" },
    { label: "Shipping policy", to: "/terms-and-conditions" },
    { label: "Returns and refunds", to: "/return-refund-policy" },
    { label: "Privacy policy", to: "/privacy-policy" },
];

const POPULAR_PRODUCTS = [
    { label: "Olivine Relief", to: "/product/olivine-relief" },
    { label: "Amethyst Relief", to: "/product/amethyst-relief" },
    { label: "Amber Glow", to: "/product/amber-glow" },
    { label: "Obsidian Infusion", to: "/product/obsidian-infusion" },
    { label: "Jasper Revive", to: "/product/jasper-revive" },
];

// Replace "#" with the real social profile addresses
const SOCIALS = [
    {
        label: "Instagram",
        href: "#",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4.5" />
                <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
            </svg>
        ),
    },
    {
        label: "Facebook",
        href: "#",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M10 23V13H6.500V9H10V6.500C10 3 12 1 15 1h3v4h-2c-1.500 0-2 .7-2 2v2h4l-.6 4H14v10z" />
            </svg>
        ),
    },
    {
        label: "YouTube",
        href: "#",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M4 4.500h16a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3zM10 8.500v7l6-3.500z" />
            </svg>
        ),
    },
];

export default function SiteFooter() {
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    // No newsletter service is connected yet: this only thanks the visitor.
    const handleSubscribe = (e) => {
        e.preventDefault();
        setSubscribed(true);
        setEmail("");
    };

    return (
        <footer className="chf-footer">
            <div className="chf-grid">
                <section>
                    <Link to="/" className="chf-logo" aria-label="Chantallow home">
                        <img src={logo} alt="Chantallow" />
                    </Link>
                    <p>Grass-fed beef tallow skincare, botanical hair care and nourishing pet paw balms.</p>
                </section>

                <nav className="chf-links" aria-labelledby="chf-links-title">
                    <h2 id="chf-links-title">Important links</h2>
                    <ul>
                        {IMPORTANT_LINKS.map((l) => (
                            <li key={l.label}>
                                <Link to={l.to}>{l.label}</Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav className="chf-links" aria-labelledby="chf-products-title">
                    <h2 id="chf-products-title">Popular products</h2>
                    <ul>
                        {POPULAR_PRODUCTS.map((l) => (
                            <li key={l.label}>
                                <Link to={l.to}>{l.label}</Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <section>
                    <h2>Newsletter</h2>
                    <form onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            aria-label="Email address"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setSubscribed(false);
                            }}
                        />
                        <button type="submit">Subscribe</button>
                    </form>
                    {subscribed && (
                        <p className="chf-thanks" role="status">
                            Thanks for subscribing!
                        </p>
                    )}
                    <ul className="chf-social">
                        {SOCIALS.map((s) => (
                            <li key={s.label}>
                                <a href={s.href} aria-label={s.label} target="_blank" rel="noreferrer">
                                    {s.icon}
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
            <p className="chf-copy">&copy; Chantallow. All rights reserved.</p>
        </footer>
    );
}
