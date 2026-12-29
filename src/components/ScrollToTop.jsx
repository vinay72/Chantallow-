// Opens every new page at the top. Without this, React Router keeps the old
// scroll position, so leaving a page scrolled to its footer (e.g. the cart)
// opened the next page at its footer too.
//  - Link / navigate() to a new page -> jump to the top
//  - a link with a #hash               -> scroll to that element instead
//  - browser Back / Forward            -> left alone, so the browser can
//                                         return you to where you were
import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
    const { pathname, hash } = useLocation();
    const navType = useNavigationType();

    useLayoutEffect(() => {
        if (navType === "POP") return;

        if (hash) {
            const el = document.getElementById(decodeURIComponent(hash.slice(1)));
            if (el) {
                el.scrollIntoView();
                return;
            }
        }
        // "instant" skips any CSS smooth scrolling, so the page never visibly slides up
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [pathname, hash, navType]);

    return null;
}
