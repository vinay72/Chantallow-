// "Log In With Google" — opens Google's sign-in popup (Google Identity Services)
// and resolves with an access token, which the backend (POST /api/auth/google)
// checks with Google before signing the person in.
//
// Needs VITE_GOOGLE_CLIENT_ID in .env (the same OAuth Client ID as the backend's
// GOOGLE_CLIENT_ID). Google's script is only downloaded when the button is used.

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

export const googleSignInEnabled = Boolean(CLIENT_ID);

let scriptPromise = null;
function loadGoogleScript() {
    if (window.google?.accounts?.oauth2) return Promise.resolve();
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = SCRIPT_SRC;
            s.async = true;
            s.onload = () => resolve();
            s.onerror = () => {
                scriptPromise = null;
                reject(new Error("Couldn't reach Google. Check your connection and try again."));
            };
            document.head.appendChild(s);
        });
    }
    return scriptPromise;
}

// Start loading early (e.g. when the login page opens) so the popup opens at once on click.
export function preloadGoogle() {
    if (CLIENT_ID) loadGoogleScript().catch(() => {});
}

// Resolves with a Google access token; rejects with a readable message.
// Resolves with null when the person closes the popup.
export async function getGoogleAccessToken() {
    if (!CLIENT_ID) throw new Error("Google sign-in is not set up yet.");
    await loadGoogleScript();
    return new Promise((resolve, reject) => {
        const client = window.google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: "openid email profile",
            callback: (res) => {
                if (res?.access_token) resolve(res.access_token);
                else reject(new Error("Google sign-in was cancelled or failed."));
            },
            error_callback: (err) => {
                if (err?.type === "popup_closed") resolve(null);
                else if (err?.type === "popup_failed_to_open") reject(new Error("Allow pop-ups for this site to sign in with Google."));
                else reject(new Error("Google sign-in failed. Please try again."));
            },
        });
        client.requestAccessToken({ prompt: "select_account" });
    });
}
