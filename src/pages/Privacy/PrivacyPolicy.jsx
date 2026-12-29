
import { useEffect, useState } from "react";
import SiteFooter from "../../components/SiteFooter";
import { Link } from "react-router-dom";
import { USEFUL_LINKS } from "../../data/footerLinks";
import footerLogo from "../../assets/logo-footer.avif"; // logo without the empty space on its left
import { ArrowRight } from "lucide-react";
import "./PrivacyPolicy.css";

// Footer assets — adjust these paths to match your project's image folder
import logo from "../../assets/logo.avif";

 import recentPost1 from "../../assets/shop/product/small/1.avif";
import recentPost2 from "../../assets/shop/product/small/2.avif";
import recentPost3 from "../../assets/shop/product/small/3.avif";
import footerImg from "../../assets/footer/footer.avif";
import Header from "../../components/Header";
import { api } from "../../api/client";

const RECENT_POSTS = [
  { name: "Hydrated Supple Skin", time: "July 23, 2023", img: recentPost1 },
  { name: "Glowing Radiant Skin", time: "July 23, 2023", img: recentPost2 },
  { name: "Silky Soft Skin", time: "July 23, 2023", img: recentPost3 },
];

const SOCIAL_LINKS = ["Instagram", "Facebook", "YouTube", "Linkedin", "X.Com"];

/* ---------- Sections ---------- */

function Banner({ intro }) {
  return (
    <section className="banner">
      <div className="container">
        <h1>Privacy &amp; Policy</h1>
        <p className="banner-intro">{intro}</p>
      </div>
    </section>
  );
}

function PolicyContent({ body }) {
  return (
    <section className="policy">
      <div className="container">
        <div className="policy-block">
          <p>{body}</p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <SiteFooter />
  );
}

export default function PrivacyPolicyPage() {
  const [privacy, setPrivacy] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api("/privacy")
      .then((res) => !cancelled && setPrivacy(res.privacy))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page-wrap">
      <Header />
      {privacy ? (
        <>
          <Banner intro={privacy.intro} />
          <PolicyContent body={privacy.body} />
        </>
      ) : (
        <Banner intro="Loading…" />
      )}
      <Footer />
    </div>
  );
}