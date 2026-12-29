// The jar size (e.g. "4oz" / "2oz") the shopper last picked for each product.
// Shared by the shop list cards and the product detail page, so picking 2 oz on
// a card opens the detail page on 2 oz (and switching there updates the card).
// Kept for the browser tab session; with no choice, pages show the default size.

import { useSyncExternalStore } from "react";

const KEY = "ctw-size-choice";
const listeners = new Set();

let choices = (() => {
    try {
        return JSON.parse(sessionStorage.getItem(KEY)) || {};
    } catch {
        return {};
    }
})();

export function getSizeChoice(productId) {
    return choices[productId] || null;
}

export function setSizeChoice(productId, size) {
    if (!productId || choices[productId] === size) return;
    choices = { ...choices, [productId]: size };
    try {
        sessionStorage.setItem(KEY, JSON.stringify(choices));
    } catch {
        /* storage blocked: the choice still works for this page view */
    }
    listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
};

// [size picked for this product (or null), setter]
export function useSizeChoice(productId) {
    const size = useSyncExternalStore(subscribe, () => getSizeChoice(productId));
    return [size, (next) => setSizeChoice(productId, next)];
}
