// Keeps the large-screen page zoom (see utils/pageZoom.js) in step with the
// window size and the current route (the admin panel is never zoomed).
import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageZoom } from "../utils/pageZoom";

export default function PageZoom() {
    const { pathname } = useLocation();

    useLayoutEffect(() => {
        applyPageZoom(pathname);
        const onResize = () => applyPageZoom(pathname);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, [pathname]);

    return null;
}
