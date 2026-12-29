// Home-page-only SEO tags.
// The <meta name="description"> and <meta name="keywords"> tags live in index.html
// (so search engines see them in the home page's HTML). This is a single-page app,
// so every route is served from that same index.html: this component takes the
// two tags off every page except the home page, and puts them back on "/".
// The <title> in index.html is kept on every page.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const HOME_ONLY = ["description", "keywords"];

// remember the original tags once, before anything removes them
const saved = typeof document === "undefined"
    ? []
    : HOME_ONLY.map((name) => document.head.querySelector(`meta[name="${name}"]`)).filter(Boolean);

export default function HomeSeo() {
    const { pathname } = useLocation();

    useEffect(() => {
        const isHome = pathname === "/";
        saved.forEach((tag) => {
            if (isHome && !tag.isConnected) document.head.appendChild(tag);
            if (!isHome && tag.isConnected) tag.remove();
        });
    }, [pathname]);

    return null;
}
