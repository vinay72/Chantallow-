// Proportional scaling for large desktop screens.
//
// The storefront is designed on a 1536px-wide screen (a 1920px laptop at 125%
// Windows scaling). On anything wider, the whole page is zoomed by
// (screen width / 1536), so a 1920px or 2560px monitor shows exactly the same
// layout, just bigger: every alignment tuned at 1536px stays identical.
// At 1536px and below nothing changes (zoom 1), and the normal responsive
// breakpoints take over.
//
// Implementation notes:
// - Uses CSS `zoom` on <html>. Chrome also scales vw/vh units by the zoom, so
//   every vw/vh size in the storefront CSS is written as
//   `calc(Nvw / var(--zoom, 1))`; --zoom is set here alongside the zoom.
// - getBoundingClientRect() reports zoomed (screen) pixels, while a px value
//   written into a style is zoomed again. Scripts that move elements by a
//   measured distance divide it by getPageZoom().
// - The admin panel is never zoomed.

export const DESIGN_WIDTH = 1536;

let current = 1;

export function getPageZoom() {
    return current;
}

function zoomFor(pathname) {
    if (pathname.startsWith("/admin")) return 1;
    const w = window.innerWidth;
    return w > DESIGN_WIDTH ? w / DESIGN_WIDTH : 1;
}

export function applyPageZoom(pathname = window.location.pathname) {
    const z = zoomFor(pathname);
    if (z === current && document.documentElement.style.getPropertyValue("--zoom")) return;
    current = z;
    const root = document.documentElement.style;
    root.zoom = z === 1 ? "" : String(z);
    root.setProperty("--zoom", String(z));
}
