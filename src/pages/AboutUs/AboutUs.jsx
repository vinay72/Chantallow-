import * as Icons from "lucide-react";
import SiteFooter from "../../components/SiteFooter";
import { useState } from "react";
import { Link } from "react-router-dom";
import VideoModal from "../../components/VideoModal";
import aboutUsVideo from "../../assets/About us video (1).mp4";
import { USEFUL_LINKS } from "../../data/footerLinks";
import footerLogo from "../../assets/logo-footer.avif"; // logo without the empty space on its left
import {
  MapPin,
  Mail,
  ArrowRight,
  Phone,
  ArrowUp,
  Leaf,
} from "lucide-react";
import "./AboutUs.css";
import logoImg from "../../assets/logo.avif";
import womenImg from "../../assets/women.avif";
import founderLogo from "../../assets/logo2.avif";
import footerImg from "../../assets/footer/footer.avif";
import { useCachedApi } from "../../api/useCachedApi";
import { mediaUrl } from "../../api/client";

import pic3 from "../../assets/about/beauty-glow-banner.avif"; // "Let you real beauty glow" banner with the latest jars
import pic4 from "../../assets/about/natures-best-banner.avif"; // "Your Skin Deserves Nature's Best" banner
import pic5 from "../../assets/about/amethyst-relief-square.avif"; // Amethyst Relief jar with lavender

// Footer "Recent Posts" thumbnails — must be imported (not written as text paths)
// so they still load after `npm run build` / in production.
import recentPost1 from "../../assets/shop/product/small/1.avif";
import recentPost2 from "../../assets/shop/product/small/2.avif";
import recentPost3 from "../../assets/shop/product/small/3.avif";
import Header from "../../components/Header";

const Instagram = Icons.Instagram || Icons.Camera;
const Youtube = Icons.Youtube || Icons.Play;
const Linkedin = Icons.Linkedin || Icons.Briefcase;
const Facebook = Icons.Facebook || Icons.Globe;
const Twitter = Icons.Twitter || Icons.Share2;

const RECENT_POSTS = [
  { title: "Hydrated Supple Skin", date: "July 23, 2023", img: recentPost1 },
  { title: "Glowing Radiant Skin", date: "July 23, 2023", img: recentPost2 },
  { title: "Silky Soft Skin", date: "July 23, 2023", img: recentPost3 },
];

// Shown until Admin → About Us has its own content saved (or while it's loading).
const ABOUT_DEFAULT = {
  founder: {
    photo: null,
    heading: "Founder’s Vision: Illuminating Beauty at Chantallow",
    paragraph1:
      "At Chantallow, the vision is simple: true beauty begins with transparency. Our brand was born from a passion for cruelty-free, sustainable, and tallow-rich formulas that outperform synthetic alternatives. A deep dedication to sourcing the highest quality, grass-finished tallow resonates in every jar, providing the essential vitamins and fatty acids your skin craves.",
    paragraph2:
      "Chantallow is more than just skincare; it is a commitment to creating a line that is as ethical as it is effective. By focusing on simple, powerful, animal-based fats, we are helping a new generation rediscover the glow of ancestral skincare—inspiring confidence through visible, natural results.",
    badge: null,
    name: "Chantelle Dieuvil",
    role: "Ceo and founder",
  },
  cta: {
    heading: "Questions ?",
    text: "Our experts will help find the gear that’s right for you",
    buttonLabel: "Get In Touch",
  },
  illuminate: {
    heading: "Chantallow — Nature's Nourishment. Your Skin's Harmony.",
    paragraph:
      "At Chantallow, we believe beautiful skin begins with nature. Inspired by ancestral wisdom, we create thoughtfully crafted, tallow-based skincare that nourishes, replenishes, and supports the skin's natural protective barrier. Our nutrient-rich formulas celebrate the simplicity of nature's ingredients, helping restore moisture, maintain skin softness, and enhance your natural radiance. Experience skincare rooted in tradition, powered by nature, and created to bring out the best in your skin.",
    items: [
      { name: "Malachite Fusion", desc: "Moringa & Butterfly Pea for deep botanical support." },
      { name: "Jasper Revive", desc: "Colombian Coffee infusion to refresh and hydrate." },
      { name: "Amber Glow", desc: "Manuka Honey & Royal Jelly for ultimate skin food." },
      { name: "Amethyst Relief", desc: "Organic Lavender for a soothing, peaceful aroma." },
      { name: "Obsidian Infusion", desc: "Organic Cacao & Hazelnut for comforting moisture." },
      { name: "Olivine Relief", desc: "Magnesium & Arnica for restorative muscle care." },
      { name: "Bare Whipped Tallow", desc: "Grass-Fed/Grass-Finished Beef Tallow, Organic Unrefined Jojoba Oil ." },
      { name: "Taluma Hair Care", desc: "Rosemary Argan Oil, Castor Oil, Black Seed Oil, Black Cumin Seed Oil ." },
    ],
    mainImage: null,
    tagImage: null,
    tagEyebrow: "Chantallow",
    tagHeading: "Non-Stop Skincare",
    smallImage: null,
  },
};

const SOCIALS = [
  { label: "Instagram", icon: Instagram },
  { label: "Facebook", icon: Facebook },
  { label: "YouTube", icon: Youtube },
  { label: "Linkedin", icon: Linkedin },
  { label: "X.Com", icon: Twitter },
];

export default function AboutUs() {
  const { data } = useCachedApi("/about");
  const about = data?.about || ABOUT_DEFAULT;
  const { founder, cta, illuminate } = about;
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <div className="ct-page">

      {/* ============ HEADER ============ */}
      <Header />

      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} src={aboutUsVideo} />

      {/* ============ HERO ============ */}
      <section className="ct-hero">
        <h1>About Us</h1>
        <div className="ct-breadcrumb">
          <span>Home</span>
          <span>About Us</span>
        </div>
      </section>

      {/* ============ FOUNDER'S VISION ============ */}
      <section className="ct-founder">
        <div className="ct-container ct-founder-grid">
          <div className="ct-founder-photo">
            <img src={founder.photo ? mediaUrl(founder.photo) : womenImg} alt="Chantallow founder" />
          </div>
          <div className="ct-founder-content">
            <h3 className="ct-title-marcellus">{founder.heading}</h3>
            <p className="ct-founder-text">{founder.paragraph1}</p>
            <p className="ct-founder-text">{founder.paragraph2}</p>
            {/* "Meet the founder" card with the "Few Words from CEO" video button
                (from the CEOSection design; fonts: Marcellus + Questrial) */}
            <div
              className="ct-ceo-card"
              style={{
                marginTop: 26,
                boxSizing: "border-box",
                width: "fit-content", // card only as wide as its content
                maxWidth: "100%",
                border: "1px solid #E3EAE6",
                borderRadius: 16,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: 14,
                background: "#FFFFFF",
                boxShadow: "0 10px 30px rgba(18, 57, 44, 0.06)",
                fontFamily: "'Questrial', system-ui, sans-serif",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    flex: "none",
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    border: "1px solid #D9E3DE",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#FFFFFF",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={founder.badge ? mediaUrl(founder.badge) : founderLogo}
                    alt="Chantallow cow logo"
                    style={{ width: 46, height: 46, display: "block", objectFit: "contain" }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", color: "#5E7A6E" }}>
                    Meet the founder
                  </span>
                  <span style={{ fontFamily: "'Marcellus', Georgia, serif", fontSize: 21, lineHeight: 1.15, color: "#1F2A24" }}>
                    {founder.name}
                  </span>
                  <span style={{ fontSize: 13, color: "#5F6A65" }}>CEO and Founder</span>
                </div>
              </div>

              <div className="ct-ceo-card__divider" aria-hidden="true" style={{ flex: "none", width: 1, height: 48, background: "#E3EAE6" }} />

              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                style={{
                  flex: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "6px 18px 6px 6px",
                  borderRadius: 999,
                  border: "1px solid #E3EAE6",
                  background: "#F7F8F6",
                  cursor: "pointer",
                  textAlign: "left",
                  font: "inherit",
                }}
              >
                <span
                  style={{
                    flex: "none",
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "#12392C",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 0 0 4px #E8EFEB",
                  }}
                >
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="#FFFFFF" />
                  </svg>
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontFamily: "'Marcellus', Georgia, serif", fontSize: 17, color: "#1F2A24" }}>Few Words from CEO</span>
                  <span style={{ fontSize: 12, color: "#5F6A65" }}>Watch the video</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============ GET IN TOUCH ============ */}
      <section className="ct-cta">
        <div className="ct-cta-text">
          <h3>{cta.heading}</h3>
          <p>{cta.text}</p>
        </div>

        <a href="#" className="ct-cta-btn">{cta.buttonLabel}</a>
      </section>

      {/* ============ ILLUMINATE BEAUTY ============ */}
      <section className="ct-illuminate">
        <div className="ct-container ct-illuminate-grid">
          <div className="ct-illuminate-copy">
            {/* two lines: split after the first sentence ("… Nourishment." / "Your Skin's Harmony.") */}
            <h2 className="ct-title-marcellus ct-illuminate-title">
              {String(illuminate.heading || "")
                .split(/(?<=\.)\s+/)
                .reduce((lines, part, i, all) => (i === 0 ? [part] : i === all.length - 1 ? [...lines, all.slice(1).join(" ")] : lines), [])
                .map((line, i) => (
                  <span key={i} className="ct-illuminate-line">{line}</span>
                ))}
            </h2>
            <p>{illuminate.paragraph}</p>
            <ul className="ct-illuminate-list">
              {illuminate.items.map((c) => (
                <li key={c.name}>
                  <Leaf size={16} />
                  <span><b>{c.name}</b>: {c.desc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ct-collage">
            <div className="ct-collage-main">
              <img src={illuminate.mainImage ? mediaUrl(illuminate.mainImage) : pic3} alt="Let your real beauty glow with our collection of skin & face products" />
            </div>

            <div className="ct-collage-row">
              <div className={illuminate.tagImage ? "ct-collage-small dark" : "ct-collage-small dark is-banner"}>
                <img src={illuminate.tagImage ? mediaUrl(illuminate.tagImage) : pic4} alt="Your skin deserves nature's best. Chantallow nourishing skincare" />
                <div className="tag">
                  <div className="eyebrow">{illuminate.tagEyebrow}</div>
                  <h5>{illuminate.tagHeading}</h5>
                </div>
              </div>

              <div className="ct-collage-small">
                <img src={illuminate.smallImage ? mediaUrl(illuminate.smallImage) : pic5} alt="Chantallow Amethyst Relief tallow jar with lavender" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <SiteFooter />

      <button
        className="ct-scrolltop"
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp size={18} />
      </button>
    </div>
  );
}