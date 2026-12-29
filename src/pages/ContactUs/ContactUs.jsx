import React, { useState } from "react";
import SiteFooter from "../../components/SiteFooter";
import { Link } from "react-router-dom";
import { USEFUL_LINKS } from "../../data/footerLinks";
import footerLogo from "../../assets/logo-footer.avif"; // logo without the empty space on its left
import { ArrowRight } from "lucide-react";
import "./ContactUs.css";

import logo from "../../assets/logo.avif";
import recentPost1 from "../../assets/shop/product/small/1.avif";
import recentPost2 from "../../assets/shop/product/small/2.avif";
import recentPost3 from "../../assets/shop/product/small/3.avif";
import footerImg from "../../assets/footer/footer.avif";
import Header from "../../components/Header";

// 110 SE 6th Street, Suite 1700, Ft. Lauderdale, Florida 33301
const MAP_SRC =
  "https://www.google.com/maps?q=110+SE+6th+Street,+Suite+1700,+Fort+Lauderdale,+FL+33301&output=embed";

const RECENT_POSTS = [
  { name: "Hydrated Supple Skin", time: "July 23, 2023", img: recentPost1 },
  { name: "Glowing Radiant Skin", time: "July 23, 2023", img: recentPost2 },
  { name: "Silky Soft Skin", time: "July 23, 2023", img: recentPost3 },
];

const SOCIAL_LINKS = ["Instagram", "Facebook", "YouTube", "Linkedin", "X.Com"];

/* ---------- Contact info (left column) ---------- */

function ContactInfo() {
  return (
    <div className="cu-info">
      <span className="cu-eyebrow">How To Contact us</span>
      <h2 className="cu-title">Say Hello To Us!</h2>
      <p className="cu-text">
        Let’s Talk Business or Just Have a Coffee.
        <br />
        We Would Love TO hear From You!
      </p>

      <div className="cu-block">
        <h3>United States</h3>
        <ul>
          <li>
            Address: 110 SE 6th Street,
            <br />
            Suite 1700 Ft. Lauderdale,
            <br />
            Florida . 33301
          </li>
        </ul>
      </div>

      <div className="cu-block-row">
        <div className="cu-block">
          <h3>Call Us</h3>
          <ul>
            <li>+01-123-456-7890</li>
            <li>+01-123-456-7890</li>
          </ul>
        </div>
        <div className="cu-block">
          <h3>Email Us</h3>
          <ul>
            <li>help@Chantallow.com</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- Contact form (right column) ---------- */

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    // Wire this up to your own endpoint
    console.log("Contact form submitted:", { name, email, phone, message });
  }

  return (
    <div className="cu-form-card">
      <form className="cu-form" onSubmit={handleSubmit}>
        <label className="cu-label" htmlFor="cu-name">Your Name</label>
        <div className="cu-input-group">
          <input
            id="cu-name"
            type="text"
            name="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <label className="cu-label" htmlFor="cu-email">Email Address</label>
        <div className="cu-input-group">
          <input
            id="cu-email"
            type="email"
            name="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <label className="cu-label" htmlFor="cu-phone">Phone Number</label>
        <div className="cu-input-group">
          <input
            id="cu-phone"
            type="tel"
            name="phone"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>

        <label className="cu-label" htmlFor="cu-message">Massage</label>
        <div className="cu-input-group">
          <textarea
            id="cu-message"
            name="message"
            rows={4}
            required
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>

        {/* reCAPTCHA goes here if you need it */}

        <button type="submit" className="cu-submit">SUBMIT</button>
      </form>
    </div>
  );
}

/* ---------- Map ---------- */

function Map() {
  return (
    <section className="cu-map">
      <iframe
        src={MAP_SRC}
        title="Chantallow location map"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  return (
    <SiteFooter />
  );
}

/* ---------- Page ---------- */

export default function ContactUsPage() {
  return (
    <div className="page-wrap">
      <Header />

      <section className="cu-content">
        <div className="container cu-grid">
          <ContactInfo />
          <ContactForm />
        </div>
      </section>

      <Map />
      <Footer />
    </div>
  );
}