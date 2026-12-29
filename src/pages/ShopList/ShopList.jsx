import React, { useEffect, useMemo, useRef, useState } from "react";
import SiteFooter from "../../components/SiteFooter";
import { USEFUL_LINKS } from "../../data/footerLinks";
import footerLogo from "../../assets/logo-footer.avif"; // logo without the empty space on its left
import {
  Search,
  Heart,
  ArrowRight,
  ArrowUp,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import "./ShopList.css";
import "../../components/SiteFooter.css";

import logo from "../../assets/logo.avif";

// Page banner background — commented out for now, uncomment once the asset is in place.
// import bannerBg from "../../assets/background/bg2.jpg";

// the whole range side by side, shown at the end of the page
import collectionLineup from "../../assets/shop/collection-lineup.avif";

import recentPost1 from "../../assets/shop/product/small/1.avif";
import recentPost2 from "../../assets/shop/product/small/2.avif";
import recentPost3 from "../../assets/shop/product/small/3.avif";
import footerImg from "../../assets/footer/footer.avif";
import amberGlow4oz from "../../assets/shop/4oz/amber-glow.avif";
import amethystRelief4oz from "../../assets/shop/4oz/amethyst-relief.avif";
import bareWhippedTallow4oz from "../../assets/shop/4oz/bare-whipped-tallow.avif";
import jasperRevive4oz from "../../assets/shop/4oz/jasper-revive.avif";
import malachiteFusion4oz from "../../assets/shop/4oz/malachite-fusion.avif";
import obsidianInfusion4oz from "../../assets/shop/4oz/obsidian-infusion.avif";
import olivineRelief4oz from "../../assets/shop/4oz/olivine-relief.avif";
import talumaHairCare4oz from "../../assets/shop/4oz/taluma-hair-care.avif";
import Header from "../../components/Header";
import { api } from "../../api/client";
import { useShop } from "../../context/ShopContext";
import { formatPrice, fromServerProduct, getProductBySlug, priceForSize, sizeKey } from "../../data/products";
import { useSizeChoice } from "../../data/sizeChoice";

// Size filter: value is what the cards use ("" = all sizes).
const SIZES = [
    { value: "2oz", label: "2 OZ" },
    { value: "4oz", label: "4 OZ" },
    { value: "", label: "all" },
];

// Temporary: local 4 oz jar photos that replace the uploaded photo, matched by product name.
// Remove an entry once the right photo is uploaded in Admin → Products.
const LOCAL_4OZ_IMAGES = {
    "amber glow": amberGlow4oz,
    "amethyst relief": amethystRelief4oz,
    "bare whipped tallow": bareWhippedTallow4oz,
    "jasper revive": jasperRevive4oz,
    "malachite fusion": malachiteFusion4oz,
    "obsidian infusion": obsidianInfusion4oz,
    "olivine relief": olivineRelief4oz,
    "taluma hair care": talumaHairCare4oz,
};

// Furkind Pet Care isn't in Admin → Products: it has its own page (/furkind-pet-tallow)
// and lives in the built-in catalogue (data/products.js). Add it to the shop list as a
// card that opens that page, unless a product with that name already comes from Admin.
const FURKIND = getProductBySlug("furkind-pet-tallow");
const withFurkind = (list) =>
    !FURKIND || list.some((p) => /furkind/i.test(p.name || ""))
        ? list
        : [
              ...list,
              {
                  ...FURKIND,
                  name: "Furkind Pet Care",
                  subtitle: "Beef Tallow + Organic Coconut Oil Pet Balm",
                  compareAtPrice: FURKIND.oldPrice > FURKIND.price ? FURKIND.oldPrice : null,
                  size: "4 oz",
                  inStock: true,
                  cardImage: FURKIND.gallery[1],   // 4 oz jar
                  cardImage2oz: FURKIND.gallery[0], // 2 oz jar
                  path: "/furkind-pet-tallow",
                  category: "Pet Care",
                  // its 2 oz photo is a full scene (counter + blurred garden), not a cut-out jar
                  fill2oz: true,
              },
          ];

// pet products: Furkind, or anything filed under a pet category in Admin
const isPetProduct = (p) => /furkind|\bpets?\b/i.test(`${p.name} ${p.category || ""}`);

// Every size a product is sold in as a photo: its own size, plus 2 oz when a 2 oz photo was uploaded.
const productSizeTags = (p) => {
    const base = p.size || "4 oz";
    const local4oz = sizeKey(base) === "4oz" && LOCAL_4OZ_IMAGES[p.name?.trim().toLowerCase()];
    const tags = [{ label: base, image: local4oz || p.cardImage }];
    if (p.cardImage2oz && sizeKey(base) !== "2oz") tags.push({ label: "2 oz", image: p.cardImage2oz });
    return tags;
};

// Price slider bounds for a product list (whole dollars, never a zero-width range).
const priceBounds = (products) => {
    if (!products.length) return { min: 0, max: 1 };
    const prices = products.map((p) => p.price);
    const min = Math.floor(Math.min(...prices));
    return { min, max: Math.max(min + 1, Math.ceil(Math.max(...prices))) };
};

export default function ShopList() {
    return (
        <div className="ctw-shop-page">
            <Header />
            <PageBanner />
            <ShopSection />
            <CollectionLineup />
            <Footer />
            <ScrollTop />
        </div>
    );
}

/* ------------------------------ Page Banner ------------------------------ */

function PageBanner() {
    return (
        <div
            className="ctw-page-banner"
        // style={{ backgroundImage: `url(${bannerBg})` }}
        >
            <div className="ctw-page-banner-overlay" />
            <div className="ctw-page-banner-entry">
                <h1 className="ctw-page-banner-title">Products List</h1>
                <nav aria-label="breadcrumb">
                    <ul className="ctw-breadcrumb">
                        <li className="ctw-breadcrumb-item">
                            <Link to="/">Home</Link>
                        </li>
                        <li className="ctw-breadcrumb-sep" aria-hidden="true">✦</li>
                        <li className="ctw-breadcrumb-item" aria-current="page">Products List</li>
                    </ul>
                </nav>
            </div>
        </div>
    );
}

/* --------------------------- Collection line-up --------------------------- */

// Full-width photo of the whole Chantallow range, after the product list.
function CollectionLineup() {
    return (
        <section className="ctw-lineup" aria-label="The Chantallow collection">
            <img
                src={collectionLineup}
                alt="The full Chantallow tallow collection: eight jars lined up on a stone ledge at sunset"
                loading="lazy"
                decoding="async"
            />
        </section>
    );
}

/* ------------------------------ Shop Section ------------------------------ */

function ShopSection() {
    // the search box is kept in the URL (?search=…), so the header search and
    // shared links open the shop already filtered
    const [params, setParams] = useSearchParams();
    const query = params.get("search") || "";
    const setQuery = (value) =>
        setParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                if (value) next.set("search", value);
                else next.delete("search");
                return next;
            },
            { replace: true }
        );

    // every product managed in Admin → Products
    const [products, setProducts] = useState(null);
    const [loadError, setLoadError] = useState(null);
    useEffect(() => {
        let cancelled = false;
        api("/products")
            .then((res) => !cancelled && setProducts(withFurkind(res.products.map(fromServerProduct))))
            .catch((err) => !cancelled && setLoadError(err.message));
        return () => {
            cancelled = true;
        };
    }, []);

    const { min: PRICE_MIN, max: PRICE_MAX } = useMemo(() => priceBounds(products || []), [products]);

    const [sizes, setSizes] = useState([]); // [] = all sizes
    const [petOnly, setPetOnly] = useState(false); // "Pet Care" filter
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(1);
    const [panelOpen, setPanelOpen] = useState(false); // filter panel on phones / tablets

    // once the products arrive, open the slider to their full price range
    useEffect(() => {
        setMinPrice(PRICE_MIN);
        setMaxPrice(PRICE_MAX);
    }, [PRICE_MIN, PRICE_MAX]);

    // ticking both sizes is the same as "all"
    const toggleSize = (value) => {
        if (!value) return setSizes([]);
        setSizes((prev) => {
            const next = prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value];
            return next.length === SIZES.length - 1 ? [] : next;
        });
    };

    const priceFiltered = minPrice > PRICE_MIN || maxPrice < PRICE_MAX;

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return (products || []).filter(
            (p) =>
                (!q || [p.name, p.subtitle, p.description, p.category].some((t) => String(t).toLowerCase().includes(q))) &&
                (!sizes.length || productSizeTags(p).some((t) => sizes.includes(sizeKey(t.label)))) &&
                (!petOnly || isPetProduct(p)) &&
                p.price >= minPrice &&
                p.price <= maxPrice
        );
    }, [products, query, sizes, petOnly, minPrice, maxPrice]);

    const resetFilters = () => {
        setQuery("");
        setSizes([]);
        setPetOnly(false);
        setMinPrice(PRICE_MIN);
        setMaxPrice(PRICE_MAX);
    };

    // chips for the filters in use (click to remove one)
    const chips = [
        query && { key: "search", label: `“${query}”`, clear: () => setQuery("") },
        ...sizes.map((size) => ({
            key: size,
            label: SIZES.find((s) => s.value === size).label,
            clear: () => toggleSize(size),
        })),
        petOnly && { key: "pet", label: "Pet Care", clear: () => setPetOnly(false) },
        priceFiltered && {
            key: "price",
            label: `$${minPrice} – $${maxPrice}`,
            clear: () => {
                setMinPrice(PRICE_MIN);
                setMaxPrice(PRICE_MAX);
            },
        },
    ].filter(Boolean);

    return (
        <section className="ctw-shop-section">
            <div className="ctw-shop-container">
                {/* SIDEBAR */}
                <aside id="shop-filters" className={panelOpen ? "ctw-shop-sidebar is-open" : "ctw-shop-sidebar"}>
                    <div className="ctw-filter-head">
                        <SlidersHorizontal size={20} strokeWidth={1.6} />
                        <h6>Filter</h6>
                    </div>

                    <div className="ctw-widget">
                        {/* filters as you type; the button just closes the panel on phones */}
                        <form
                            className="ctw-search-group"
                            role="search"
                            onSubmit={(e) => {
                                e.preventDefault();
                                setPanelOpen(false);
                            }}
                        >
                            <input
                                type="search"
                                placeholder="Search Product"
                                className="ctw-search-input"
                                aria-label="Search product"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button type="submit" className="ctw-search-submit" aria-label="Submit search">
                                <Search size={18} color="#fff" strokeWidth={1.6} />
                            </button>
                        </form>
                    </div>

                    <div className="ctw-widget">
                        <h6 className="ctw-widget-title">Select Size</h6>
                        <ul className="ctw-size-list">
                            {SIZES.map((size) => (
                                <li key={size.label}>
                                    <label className="ctw-checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={size.value ? sizes.includes(size.value) : sizes.length === 0}
                                            onChange={() => toggleSize(size.value)}
                                        />
                                        {size.label}
                                    </label>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="ctw-widget">
                        <h6 className="ctw-widget-title">Category</h6>
                        <ul className="ctw-size-list">
                            <li>
                                <label className="ctw-checkbox-label">
                                    <input type="checkbox" checked={petOnly} onChange={() => setPetOnly((v) => !v)} />
                                    Pet Care
                                </label>
                            </li>
                        </ul>
                    </div>

                    <div className="ctw-widget">
                        <h6 className="ctw-widget-title">Price</h6>
                        <PriceRange
                            lo={PRICE_MIN}
                            hi={PRICE_MAX}
                            min={minPrice}
                            max={maxPrice}
                            onMinChange={setMinPrice}
                            onMaxChange={setMaxPrice}
                        />
                        <div className="ctw-range-values">
                            <span>Min Price: ${minPrice}</span>
                            <span>Max Price: ${maxPrice}</span>
                        </div>
                    </div>

                    <button type="button" className="ctw-reset-btn" onClick={resetFilters}>
                        Reset All Filters
                    </button>
                </aside>

                {/* PRODUCT COLUMN */}
                <div>
                    <div className="ctw-filter-wrapper">
                        <div className="ctw-filter-left">
                            <span className="ctw-results-count" aria-live="polite">
                                {products ? `Showing ${visible.length} Of ${products.length} Results` : "Loading products…"}
                            </span>
                            {chips.length > 0 && (
                                <ul className="ctw-filter-tags">
                                    {chips.map((chip) => (
                                        <li key={chip.key}>
                                            <button
                                                type="button"
                                                className="ctw-tag-btn"
                                                onClick={chip.clear}
                                                aria-label={`Remove filter ${chip.label}`}
                                            >
                                                {chip.label}
                                                <X size={13} />
                                            </button>
                                        </li>
                                    ))}
                                    {chips.length > 1 && (
                                        <li>
                                            <button type="button" className="ctw-clear-btn" onClick={resetFilters}>
                                                Clear all
                                            </button>
                                        </li>
                                    )}
                                </ul>
                            )}
                        </div>

                        <button
                            type="button"
                            className="ctw-panel-btn"
                            aria-expanded={panelOpen}
                            aria-controls="shop-filters"
                            onClick={() => setPanelOpen((v) => !v)}
                        >
                            <SlidersHorizontal size={16} />
                            {panelOpen ? "Hide Filters" : "Filter"}
                            {chips.length > 0 && <span className="ctw-panel-count">{chips.length}</span>}
                        </button>
                    </div>

                    {loadError ? (
                        <div className="ctw-no-results">
                            <h4>Couldn't load products</h4>
                            <p>{loadError}</p>
                        </div>
                    ) : !products ? (
                        <div className="ctw-no-results">
                            <p>Loading products…</p>
                        </div>
                    ) : products.length === 0 ? (
                        <div className="ctw-no-results">
                            <h4>No products yet</h4>
                            <p>Check back soon.</p>
                        </div>
                    ) : visible.length === 0 ? (
                        <div className="ctw-no-results">
                            <h4>No products match</h4>
                            <p>Try a different search, size or price range.</p>
                            <button type="button" className="ctw-reset-btn" onClick={resetFilters}>
                                Reset All Filters
                            </button>
                        </div>
                    ) : (
                        <div className="ctw-product-list">
                            {visible.map((p) => (
                                <ProductCard key={p.id} product={p} sizeFilter={sizes} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

/* ------------------------------ Price Range ------------------------------ */

function PriceRange({ lo, hi, min, max, onMinChange, onMaxChange }) {
    const range = hi - lo;
    const leftPct = ((min - lo) / range) * 100;
    const rightPct = ((max - lo) / range) * 100;

    return (
        <div className="ctw-range-wrap">
            <div className="ctw-range-track" />
            <div
                className="ctw-range-fill"
                style={{ left: `${leftPct}%`, width: `${rightPct - leftPct}%` }}
            />
            <input
                type="range"
                className="ctw-range-input"
                min={lo}
                max={hi}
                value={min}
                aria-label="Minimum price"
                onChange={(e) => onMinChange(Math.min(Number(e.target.value), max - 1))}
            />
            <input
                type="range"
                className="ctw-range-input"
                min={lo}
                max={hi}
                value={max}
                aria-label="Maximum price"
                onChange={(e) => onMaxChange(Math.max(Number(e.target.value), min + 1))}
            />
        </div>
    );
}

/* ------------------------------ Product Card ------------------------------ */

function ProductCard({ product, sizeFilter = [] }) {
    const { addToCart, toggleWishlist, isInWishlist, showToast } = useShop();
    const { id, name, subtitle, path, description, price, compareAtPrice, size, inStock } = product;
    const liked = isInWishlist(id);

    // the product's own size shows its cover; an uploaded 2 oz photo adds a 2 oz tag
    const sizeTags = productSizeTags(product);
    // the picked size is shared with the detail page (data/sizeChoice.js); default = first size (4 oz)
    const [pickedSize, setPickedSize] = useSizeChoice(id);
    // choosing a size in the filter shows that size's photo on every matching card
    // (skipped on first render, so a size picked earlier is kept)
    const filterMounted = useRef(false);
    useEffect(() => {
        if (!filterMounted.current) {
            filterMounted.current = true;
            return;
        }
        const match = sizeTags.find((t) => sizeFilter.includes(sizeKey(t.label)));
        setPickedSize(sizeKey((match || sizeTags[0]).label));
    }, [sizeFilter.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
    const shown = sizeTags.find((t) => sizeKey(t.label) === pickedSize) || sizeTags[0];
    // the price of the jar size shown on the card
    const shownPrice = priceForSize({ ...product, price, compareAtPrice }, shown ? shown.label : size);

    // Description shows three lines; View More appears only when text is cut off
    const descRef = useRef(null);
    const [descOpen, setDescOpen] = useState(false);
    const [descCut, setDescCut] = useState(false);
    useEffect(() => {
        const el = descRef.current;
        if (!el || descOpen) return;
        const measure = () => setDescCut(el.scrollHeight > el.clientHeight + 1);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [description, descOpen]);

    const handleCart = () => {
        if (addToCart(id, 1, sizeKey(shown.label), product)) showToast(`${name}${sizeKey(shown.label) !== sizeKey(size) ? ` (${shown.label})` : ""} added to cart`);
    };

    const handleWishlist = () => {
        if (!toggleWishlist(id, product)) return;
        showToast(liked ? `${name} removed from favourites` : `${name} added to favourites ♥`);
    };

    return (
        <article className="ctw-product-card">
            <div className="ctw-product-media">
                <Link to={path}>
                    <img key={shown.image} className={`ctw-product-photo${sizeKey(shown.label) === "2oz" ? (product.fill2oz ? " is-fill" : " is-2oz") : ""}`} src={shown.image} alt={`Chantallow ${name}, ${shown.label}`} />
                </Link>
            </div>

            <div>
                <div className="ctw-product-header">
                    <div>
                        <h4 className="ctw-product-title">
                            <Link to={path}>{name}</Link>
                        </h4>
                        {subtitle && (
                            <ul className="ctw-product-tags">
                                <li>
                                    <span>{subtitle}</span>
                                </li>
                            </ul>
                        )}
                    </div>
                </div>

                {description && (
                    <>
                        <p ref={descRef} className={`ctw-product-desc ${descOpen ? "is-open" : "is-clamped"}`}>
                            <strong>Description:</strong> {description}
                        </p>
                        {descCut && (
                            // opens the product's detail page (with the size picked on this card)
                            <Link to={path} className="ctw-view-more" aria-label={`Read more about ${name}`}>
                                Read More
                            </Link>
                        )}
                    </>
                )}

                <div className="ctw-product-price">
                    {formatPrice(shownPrice.price)}
                    {shownPrice.compareAtPrice != null && <del>{formatPrice(shownPrice.compareAtPrice)}</del>}
                </div>

                {sizeTags.length > 0 && (
                    <div className="ctw-jar-sizes">
                        {sizeTags.map((t) => (
                            <button
                                key={t.label}
                                type="button"
                                className={t.label === shown.label ? "ctw-jar-size is-active" : "ctw-jar-size"}
                                aria-pressed={t.label === shown.label}
                                onClick={() => setPickedSize(sizeKey(t.label))}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                )}

                <div className="ctw-product-actions">
                    <button type="button" className="ctw-cart-btn" onClick={handleCart} disabled={!inStock}>
                        {inStock ? "Add To Cart" : "Out Of Stock"}
                    </button>
                    <button
                        type="button"
                        className={liked ? "ctw-bookmark-btn is-active" : "ctw-bookmark-btn"}
                        onClick={handleWishlist}
                        aria-pressed={liked}
                        aria-label={liked ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
                    >
                        <Heart size={18} strokeWidth={1.6} fill={liked ? "currentColor" : "none"} />
                    </button>
                </div>
            </div>
        </article>
    );
}

/* -------------------------------- Footer -------------------------------- */

function Footer() {
    return (
        <SiteFooter />
    );
}

/* ------------------------------ Scroll To Top ------------------------------ */

function ScrollTop() {
    const [visible, setVisible] = useState(false);

    React.useEffect(() => {
        const handler = () => setVisible(window.scrollY > 400);
        window.addEventListener("scroll", handler);
        return () => window.removeEventListener("scroll", handler);
    }, []);

    if (!visible) return null;

    return (
        <button
            type="button"
            aria-label="Scroll to top"
            className="ctw-scroltop"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
            <ArrowUp size={18} />
        </button>
    );
}