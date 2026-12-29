import React, { useEffect, useState } from "react";
import SiteFooter from "../../components/SiteFooter";
import { Link } from "react-router-dom";
import { USEFUL_LINKS } from "../../data/footerLinks";
import footerLogo from "../../assets/logo-footer.avif"; // logo without the empty space on its left
import { ArrowRight, ChevronDown } from "lucide-react";
import "./Terms&Conditions.css";

// Footer assets — adjust these paths to match your project's image folder
import logo from "../../assets/logo.avif";

 import recentPost1 from "../../assets/shop/product/small/1.avif";
import recentPost2 from "../../assets/shop/product/small/2.avif";
import recentPost3 from "../../assets/shop/product/small/3.avif";
import footerImg from "../../assets/footer/footer.avif";
import Header from "../../components/Header";
import { api } from "../../api/client";

const BREADCRUMB = [
  { label: "Home", href: "index.html" },
  { label: "FAQ" },
];

const RECENT_POSTS = [
  { name: "Hydrated Supple Skin", time: "July 23, 2023", img: recentPost1 },
  { name: "Glowing Radiant Skin", time: "July 23, 2023", img: recentPost2 },
  { name: "Silky Soft Skin", time: "July 23, 2023", img: recentPost3 },
];

const SOCIAL_LINKS = ["Instagram", "Facebook", "YouTube", "Linkedin", "X.Com"];

/* ---------- Banner ---------- */

function Banner() {
  return (
    <section className="banner tc-banner">
      <div className="container">
        <h1>Terms &amp; Conditions</h1>
        <nav aria-label="breadcrumb">
          <ul className="tc-breadcrumb">
            {BREADCRUMB.map((c) => (
              <li key={c.label}>
                {c.href ? <a href={c.href}>{c.label}</a> : <span>{c.label}</span>}
              </li>
            ))}
          </ul>
        </nav>
        <div className="tc-scroll-cue" aria-hidden="true">
          <ChevronDown size={32} strokeWidth={1.5} />
        </div>
      </div>
    </section>
  );
}

/* ---------- Terms sections ----------
   Every section is shown (no collapsing), and each section's sentences
   are joined into one flowing paragraph. */

function TermsSections({ sections }) {
  return (
    <div className="tc-sections">
      {sections.map((item) => (
        <section className="tc-section" key={item.id} id={item.id}>
          <h2 className="tc-section-title">{item.title}</h2>
          <p className="tc-section-text">{item.text}</p>
        </section>
      ))}
    </div>
  );
}

/* ---------- Contact form ---------- */

function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", message: "", save: false });

  const update = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Wire this up to your own endpoint
    console.log("Contact form submitted:", values);
  };

  return (
    <div className="tc-contact">
      <h3 className="tc-contact-title">Ask Differently.</h3>
      <p className="tc-contact-text">
        Your Email Address will Not Be published, required fields are Marked*
      </p>
      <form className="tc-form" onSubmit={handleSubmit}>
        <div className="tc-input-group">
          <input
            type="text"
            name="name"
            required
            placeholder="Name*"
            value={values.name}
            onChange={update("name")}
          />
        </div>
        <div className="tc-input-group">
          <input
            type="email"
            name="email"
            required
            placeholder="Email Address*"
            value={values.email}
            onChange={update("email")}
          />
        </div>
        <div className="tc-input-group">
          <textarea
            name="message"
            rows={4}
            required
            placeholder="Message*"
            value={values.message}
            onChange={update("message")}
          />
        </div>
        <label className="tc-checkbox" htmlFor="save-details">
          <input
            type="checkbox"
            id="save-details"
            checked={values.save}
            onChange={update("save")}
          />
          <span>Save My Name, Email, This Browser for The Next Time i Message.</span>
        </label>
        <button type="submit" className="tc-submit">SUBMIT</button>
      </form>
    </div>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  return (
    <SiteFooter />
  );
}

/* ---------- Page ---------- */

export default function TermsConditionsPage() {
  const [terms, setTerms] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api("/terms")
      .then((res) => !cancelled && setTerms(res.terms))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page-wrap">
      <Header />
      <Banner />

      <section className="tc-content">
        <div className="container tc-grid">
          <div className="tc-col-main">
            {terms ? (
              <>
                <p className="tc-intro">{terms.intro}</p>
                <TermsSections sections={terms.sections} />
              </>
            ) : (
              <p className="tc-intro">Loading…</p>
            )}
          </div>
          <div className="tc-col-side">
            <ContactForm />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}