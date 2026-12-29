// Video popup (Escape, the ✕ or clicking outside closes it).
// - src: the video to play (defaults to src/assets/Home Page video (1).mp4)
// - title / description: shown under the player, like a YouTube watch page
//   (the home hero's "Play Now" passes them; without them it's a plain player)
// - large: the big YouTube-style player (up to 1280px wide, filling most of the screen)
// Used by the home hero "Play Now", the Furkind paw button and the About Us CEO card.
import React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import homePageVideo from "../assets/Home Page video (1).mp4";

export default function VideoModal({ open, onClose, src = homePageVideo, title, description, large = false }) {
    React.useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        // stop the page behind from scrolling while the video is open
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [open, onClose]);

    if (!open) return null;

    // the player keeps 16:9 and fits the screen: as wide as allowed, but short
    // enough to leave room for the ✕ above and the title below
    const playerWidth = large
        ? "min(1280px, 92vw, calc((100vh - 220px) * 16 / 9))"
        : "min(900px, 100%)";

    // Rendered straight into <body> (a portal), so a transformed or animated parent
    // section can't shrink or offset the "fixed" overlay: it always covers the screen.
    return createPortal(
        <div
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={title || "Video"}
            style={{
                position: "fixed",
                inset: 0,
                background: large ? "rgba(10, 10, 10, 0.94)" : "rgba(0, 0, 0, 0.8)",
                zIndex: 120,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{ position: "relative", width: playerWidth }}
            >
                <button
                    onClick={onClose}
                    aria-label="Close video"
                    style={{
                        position: "absolute",
                        top: -48,
                        right: 0,
                        width: 40,
                        height: 40,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(255, 255, 255, 0.12)",
                        border: "none",
                        borderRadius: "50%",
                        color: "#fff",
                        cursor: "pointer",
                        padding: 0,
                    }}
                >
                    <X size={24} />
                </button>

                <div
                    style={{
                        width: "100%",
                        aspectRatio: "16 / 9",
                        background: "#000",
                        borderRadius: 12,
                        overflow: "hidden",
                        boxShadow: large ? "0 24px 80px rgba(0, 0, 0, 0.6)" : "none",
                    }}
                >
                    <video
                        src={src}
                        title={title || "Chantallow video"}
                        controls
                        autoPlay
                        playsInline
                        preload="auto"
                        style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", background: "#000" }}
                    />
                </div>

                {(title || description) && (
                    <div style={{ marginTop: 18, color: "#fff", textAlign: "left" }}>
                        {title && (
                            <h2
                                style={{
                                    margin: 0,
                                    fontFamily: "Marcellus, serif",
                                    fontWeight: 400,
                                    fontSize: "clamp(18px, 2vw, 24px)",
                                    lineHeight: 1.3,
                                    color: "#fff",
                                }}
                            >
                                {title}
                            </h2>
                        )}
                        {description && (
                            <p
                                style={{
                                    margin: "8px 0 0",
                                    fontFamily: "Lufga, sans-serif",
                                    fontSize: 14,
                                    lineHeight: 1.6,
                                    color: "rgba(255, 255, 255, 0.7)",
                                    maxWidth: 820,
                                }}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
