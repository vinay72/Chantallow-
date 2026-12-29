import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import "./CheckOut.css";
import paymentCards from "../../assets/footer/footer.avif";
import SiteFooter from "../../components/SiteFooter";
import { useShop } from "../../context/ShopContext";
import { useAuth } from "../../context/AuthContext";
import { formatPrice } from "../../data/products";
import { loadAccountOrders, placeOrder, randomId, useAccount } from "../../data/account";
import Header from "../../components/Header";
import { API_BASE } from "../../api/client";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  : null;

const stripeCardStyle = {
  base: {
    color: "#1c1c1a",
    fontFamily: "Lufga, Poppins, Arial, sans-serif",
    fontSize: "15px",
    lineHeight: "1.5",
    iconColor: "#1b4d3e",
    "::placeholder": { color: "#4a4e4b" },
  },
  invalid: { color: "#b23b3b", iconColor: "#b23b3b" },
};

/**
 * Chantallow — Check Out page
 * Route: /checkout
 * Reads the real cart from ShopContext; on a valid order it clears the cart
 * and shows a thank-you message.
 */

const FLAT_RATE = 25.75;

const COUNTRIES = ["United States", "India", "United Kingdom", "Canada", "Australia"];

// United States: the 50 states + Washington, D.C. (a fixed list, so it lives here
// instead of being fetched — the dropdown can never fail to load)
const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois",
  "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts",
  "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada",
  "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
  "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
  "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
  "West Virginia", "Wisconsin", "Wyoming",
];

// State -> cities (India). Pick "Other" to type a city that isn't listed.
const INDIA = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati"],
  Delhi: ["New Delhi", "Dwarka", "Rohini"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
  Haryana: ["Gurugram", "Faridabad", "Panipat"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Mohali"],
  Rajasthan: ["Kota", "Jaipur", "Jodhpur", "Udaipur", "Ajmer"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai"],
  Telangana: ["Hyderabad", "Warangal"],
  "Uttar Pradesh": ["Lucknow", "Noida", "Kanpur", "Varanasi", "Agra"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri"],
};

const EMPTY_ADDRESS = {
  firstName: "",
  lastName: "",
  company: "",
  country: "United States",
  street1: "",
  street2: "",
  state: "",
  city: "",
  cityOther: "",
  zip: "",
};

const Chevron = ({ open, size = 14, weight = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s ease" }}
  >
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// The /checkout route: the page inside Stripe's <Elements>. Lives here (not in
// the router) so Stripe's script only loads when someone opens checkout.
export function CheckoutPage() {
  return stripePromise ? (
    <Elements stripe={stripePromise}>
      <CheckOut />
    </Elements>
  ) : (
    <CheckOut />
  );
}

export function PaymentStatusPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get("order_id") || "";
  const { user, loading: authLoading } = useAuth();
  const { orders, ordersStatus } = useAccount();

  // The result shown is what the database recorded for this order, so it
  // can't be changed by editing the URL and it stays right after a refresh.
  const userId = user?.id;
  useEffect(() => {
    if (userId) loadAccountOrders(userId).catch(() => {});
  }, [userId]);

  const order = orders.find((o) => o.id === orderId);
  const checking = !order && (authLoading || (userId && ["idle", "loading"].includes(ordersStatus)));
  const paid = order?.paymentStatus === "paid";

  return (
    <div className="co-page">
      <Header />
      <div className="co-banner">
        <div className="co-banner__inner">
          <h1>Payment Status</h1>
          <nav className="co-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="co-breadcrumb__sep">◆</span>
            <span aria-current="page">Payment Status</span>
          </nav>
        </div>
      </div>
      <section className="co-content">
        <div className="co-thanks">
          <h2>Stripe Payment Result</h2>
          {checking ? (
            <p>Checking your payment…</p>
          ) : !order ? (
            <p className="co-thanks__note">We couldn't find this order on your account. Please sign in and check your orders.</p>
          ) : (
            <>
              <p>
                <strong>Status:</strong> {paid ? "paid" : "unpaid"}
              </p>
              <p>
                <strong>Payment intent:</strong> {order.paymentIntentId || "N/A"}
              </p>
              <p>
                <strong>Order ID:</strong> {order.id}
              </p>
              {paid ? (
                <p className="co-thanks__note">Your Stripe payment was successful and the order has been recorded.</p>
              ) : (
                <p className="co-thanks__note">Your Stripe payment is still unpaid or was not completed.</p>
              )}
            </>
          )}
          <div className="co-thanks__actions">
            {paid ? (
              <button type="button" className="co-btn co-btn--primary" onClick={() => navigate(`/account/orders/${order.id}`)}>
                View My Order
              </button>
            ) : (
              <button type="button" className="co-btn co-btn--primary" onClick={() => window.location.assign("/checkout")}>
                Back to Checkout
              </button>
            )}
            <button type="button" className="co-btn co-btn--outline" onClick={() => window.location.assign("/shop-list")}>
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

/* ---------------- Small form helpers ---------------- */
function Field({ label, required, error, children, full }) {
  return (
    <div className={`co-field${full ? " co-field--full" : ""}${error ? " has-error" : ""}`}>
      {label && (
        <label className="co-label">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {error && <span className="co-error">{error}</span>}
    </div>
  );
}

function Select({ value, onChange, options, placeholder, ...rest }) {
  return (
    <div className="co-select">
      <select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );
}

/* Address block — used for billing and for "ship to a different address" */
function AddressFields({ data, set, errors, prefix }) {
  const isIndia = data.country === "India";
  const isUS = data.country === "United States";
  const cities = isIndia ? [...(INDIA[data.state] || []), "Other"] : [];

  return (
    <>
      <div className="co-row">
        <Field label="First Name" required error={errors[`${prefix}firstName`]}>
          <input className="co-input" value={data.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" />
        </Field>
        <Field label="Last Name" required error={errors[`${prefix}lastName`]}>
          <input className="co-input" value={data.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" />
        </Field>
      </div>

      <Field label="Company name (optional)">
        <input className="co-input" value={data.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" />
      </Field>

      <Field label="Country / Region" required>
        <Select
          value={data.country}
          onChange={(v) => {
            set("country", v);
            if (v === "India") {
              set("state", "Rajasthan");
              set("city", "Kota");
            } else {
              set("state", "");
              set("city", "");
            }
          }}
          options={COUNTRIES}
          aria-label="Country / Region"
        />
      </Field>

      <Field label="Street address" required error={errors[`${prefix}street1`]}>
        <input
          className="co-input"
          placeholder="House number and street name"
          value={data.street1}
          onChange={(e) => set("street1", e.target.value)}
          autoComplete="address-line1"
        />
        <input
          className="co-input co-input--stack"
          placeholder="Apartment, suite, unit, etc. (optional)"
          value={data.street2}
          onChange={(e) => set("street2", e.target.value)}
          autoComplete="address-line2"
        />
      </Field>

      <Field label="Town / City" required error={errors[`${prefix}city`]}>
        {isIndia ? (
          <>
            <Select value={data.city} onChange={(v) => set("city", v)} options={cities} aria-label="Town / City" />
            {data.city === "Other" && (
              <input
                className="co-input co-input--stack"
                placeholder="Enter your town / city"
                value={data.cityOther}
                onChange={(e) => set("cityOther", e.target.value)}
              />
            )}
          </>
        ) : (
          <input className="co-input" value={data.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" />
        )}
      </Field>

      <Field label="State" required error={errors[`${prefix}state`]}>
        {isIndia ? (
          <Select
            value={data.state}
            onChange={(v) => {
              set("state", v);
              set("city", (INDIA[v] || ["Other"])[0]);
            }}
            options={Object.keys(INDIA)}
            aria-label="State"
          />
        ) : isUS ? (
          <Select
            value={US_STATES.includes(data.state) ? data.state : ""}
            onChange={(v) => set("state", v)}
            options={US_STATES}
            placeholder="Select a state"
            aria-label="State"
            autoComplete="address-level1"
          />
        ) : (
          <input className="co-input" value={data.state} onChange={(e) => set("state", e.target.value)} autoComplete="address-level1" />
        )}
      </Field>

      <Field label="ZIP Code" required error={errors[`${prefix}zip`]}>
        <input className="co-input" value={data.zip} onChange={(e) => set("zip", e.target.value)} inputMode="numeric" autoComplete="postal-code" />
      </Field>
    </>
  );
}

/* ---------------- Page ---------------- */
export default function CheckOut() {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { cartItems, subtotal, clearCart, showToast } = useShop();
  const { user, loading: authLoading, login: authLogin, register: authRegister } = useAuth();

  // collapsible bars
  const [loginOpen, setLoginOpen] = useState(false);
  const [couponOpen, setCouponOpen] = useState(false);
  const [login, setLogin] = useState({ user: "", pass: "" });
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState("");

  // form
  const [billing, setBilling] = useState(EMPTY_ADDRESS);
  const [shipping, setShipping] = useState(EMPTY_ADDRESS);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [createAccount, setCreateAccount] = useState(false);
  const [password, setPassword] = useState("");
  const [shipDifferent, setShipDifferent] = useState(false);
  const [notes, setNotes] = useState("");

  // order box
  const [shippingMethod, setShippingMethod] = useState("free");
  const [payment, setPayment] = useState("card");
  const [agree, setAgree] = useState(false);
  const [cardDetails, setCardDetails] = useState({ name: "", email: "" });

  const [errors, setErrors] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  // A successful charge whose order hasn't been saved yet, so that trying again
  // saves the order without charging the card a second time.
  const chargedPayment = useRef(null);

  // Same API address as the rest of the site (api/client.js): empty = this site's own
  // server, so the live site calls http://168.144.115.199/api/... and local dev goes
  // through the Vite proxy. Set VITE_API_URL only if the API lives somewhere else.
  const apiBaseUrl = API_BASE;

  const shippingCost = shippingMethod === "flat" ? FLAT_RATE : 0;
  const total = subtotal + shippingCost;

  // Signed-in shoppers don't need the login panel or account checkbox —
  // the order links to their account automatically (the API client already
  // sends their token). Just prefill the email so it's one less field.
  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setCreateAccount(false);
      setLoginOpen(false);
    }
  }, [user]);

  // Prefill the billing name and phone from My Account → Profile. Only blank
  // fields are filled, so nothing the shopper has typed is ever overwritten.
  const { profile } = useAccount();
  useEffect(() => {
    if (!user || !profile) return;
    const first = (profile.firstName || "").trim();
    const last = (profile.lastName || "").trim();
    setBilling((b) => ({
      ...b,
      firstName: b.firstName || first,
      lastName: b.lastName || last,
    }));
    if (profile.phone) setPhone((p) => p || profile.phone);
  }, [user, profile]);

  const setB = (k, v) => setBilling((p) => ({ ...p, [k]: v }));
  const setS = (k, v) => setShipping((p) => ({ ...p, [k]: v }));

  const orderLines = useMemo(
    () =>
      cartItems.map((line) => ({
        key: line.key,
        name: line.product.displayName || line.product.name,
        img: line.product.cardImage || line.product.gallery[0],
        size: line.size,
        qty: line.qty,
        total: line.product.price * line.qty,
      })),
    [cartItems]
  );

  const validateAddress = (a, prefix, out) => {
    if (!a.firstName.trim()) out[`${prefix}firstName`] = "Please enter a first name.";
    if (!a.lastName.trim()) out[`${prefix}lastName`] = "Please enter a last name.";
    if (!a.street1.trim()) out[`${prefix}street1`] = "Please enter a street address.";
    const city = a.city === "Other" ? a.cityOther : a.city;
    if (!city.trim()) out[`${prefix}city`] = "Please enter a town / city.";
    if (!a.state.trim()) out[`${prefix}state`] = a.country === "United States" ? "Please select a state." : "Please enter a state.";
    const zipOk = a.country === "United States"
      ? /^\d{5}(-\d{4})?$/.test(a.zip.trim()) // 12345 or 12345-6789
      : /^[A-Za-z0-9 -]{3,10}$/.test(a.zip.trim());
    if (!zipOk) out[`${prefix}zip`] = "Please enter a valid ZIP code.";
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const out = {};
    validateAddress(billing, "", out);
    if (shipDifferent) validateAddress(shipping, "ship_", out);
    if (!/^\+?[0-9 ]{7,15}$/.test(phone.trim())) out.phone = "Please enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) out.email = "Please enter a valid email address.";
    if (!user && createAccount && password.length < 6) out.password = "Password must be at least 6 characters.";
    if (!agree) out.agree = "Please accept the terms and conditions to continue.";
    if (cartItems.length === 0) out.cart = "Your cart is empty.";

    if (payment === "card") {
      const cardName = (cardDetails.name || "").trim();
      const cardEmail = (cardDetails.email || email || "").trim();
      if (!cardName) out.cardName = "Please enter the cardholder name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cardEmail)) out.cardEmail = "Please enter a valid billing email.";
    }

    setErrors(out);
    if (Object.keys(out).length) {
      requestAnimationFrame(() => {
        const el = document.querySelector(".co-page .has-error, .co-page .co-error");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    let signedIn = Boolean(user);
    if (!user && createAccount) {
      try {
        await authRegister({
          firstName: billing.firstName.trim() || email.trim(),
          lastName: billing.lastName.trim(),
          email: email.trim(),
          password,
        });
        signedIn = true;
      } catch (err) {
        setErrors({ email: err.message });
        requestAnimationFrame(() => {
          const el = document.querySelector(".co-page .has-error, .co-page .co-error");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        return;
      }
    }

    const orderPayload = {
      items: cartItems.map((line) => ({
        productId: line.product.id,
        name: line.product.displayName || line.product.name,
        img: line.product.cardImage || line.product.gallery[0],
        size: line.size,
        qty: line.qty,
        price: line.product.price,
      })),
      address: shipDifferent ? shipping : billing,
      email: email.trim(),
      phone: phone.trim(),
      payment,
      shippingCost,
      notes,
    };

    try {
      if (payment === "card") {
        setPlacing(true);
        setProcessingPayment(true);

        if (!chargedPayment.current) {
          if (!stripe || !elements) {
            throw new Error("Stripe is not configured. Please add VITE_STRIPE_PUBLISHABLE_KEY.");
          }
          const cardNumber = elements.getElement(CardNumberElement);
          const cardExpiry = elements.getElement(CardExpiryElement);
          const cardCvc = elements.getElement(CardCvcElement);
          if (!cardNumber || !cardExpiry || !cardCvc) {
            throw new Error("Card details are incomplete. Please enter your card information.");
          }

          // The Stripe payment carries the order number, which ties it to this one order.
          const orderId = randomId();
          const paymentIntentResponse = await fetch(`${apiBaseUrl}/api/stripe/create-payment-intent`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              amount: Math.round(total * 100),
              currency: "usd",
              orderNo: orderId,
              email: (cardDetails.email || email).trim(),
            }),
          });
          const paymentIntentData = await paymentIntentResponse.json();
          if (!paymentIntentResponse.ok || !paymentIntentData?.clientSecret) {
            throw new Error(paymentIntentData?.error || "Stripe payment intent could not be created.");
          }

          const paymentResult = await stripe.confirmCardPayment(paymentIntentData.clientSecret, {
            payment_method: {
              card: cardNumber,
              billing_details: {
                name: (cardDetails.name || "").trim() || `${billing.firstName} ${billing.lastName}`.trim(),
                email: (cardDetails.email || email).trim(),
              },
            },
          });

          if (paymentResult.error) {
            throw new Error(paymentResult.error.message || "Your card payment was declined.");
          }
          if (paymentResult.paymentIntent?.status !== "succeeded") {
            throw new Error("Your card payment was not completed.");
          }
          chargedPayment.current = { orderId, paymentIntentId: paymentResult.paymentIntent.id };
        }

        const saved = await placeOrder({
          ...orderPayload,
          id: chargedPayment.current.orderId,
          paymentIntentId: chargedPayment.current.paymentIntentId,
        });
        chargedPayment.current = null;
        navigate(`/checkout/payment-status?order_id=${saved.id}`);
        clearCart();
        showToast && showToast("Payment complete — thank you!");
        return;
      }

      setPlacing(true);
      const saved = await placeOrder(orderPayload);
      const orderNo = `#${saved.id}`;
      setPlacedOrder({ id: saved.id, orderNo, total, email: email.trim(), payment, signedIn });
      clearCart();
      showToast && showToast("Order placed — thank you!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrors({
        submit: chargedPayment.current
          ? `Your payment went through, but we couldn't save your order: ${err.message} Please place the order again. Your card won't be charged twice.`
          : payment === "card"
          ? `Card payment couldn't be completed: ${err.message}`
          : `Your order wasn't placed: ${err.message}`,
      });
      setPlacing(false);
      setProcessingPayment(false);
      requestAnimationFrame(() => {
        const el = document.querySelector(".co-page .has-error, .co-page .co-error");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    } finally {
      if (payment !== "card") {
        setPlacing(false);
      }
    }
  };

  const applyCoupon = (e) => {
    e.preventDefault();
    setCouponMsg(coupon.trim() ? `"${coupon.trim()}" isn't a valid coupon code.` : "Please enter a coupon code.");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!login.user.trim() || !login.pass) {
      setLoginError("Enter your email and password.");
      return;
    }
    setLoggingIn(true);
    setLoginError("");
    try {
      const signedIn = await authLogin(login.user.trim(), login.pass);
      setLoginOpen(false);
      setLogin({ user: "", pass: "" });
      showToast && showToast(`Welcome back, ${signedIn.name}`);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  // Like Amazon: browsing and filling the cart is open to everyone, but paying
  // needs an account — send guests to sign in / register, then straight back here.
  if (!authLoading && !user && !placedOrder) {
    return <Navigate to="/login?redirect=/checkout" replace />;
  }

  return (
    <div className="co-page">
      <Header />

      {/* ---------------- Banner ---------------- */}
      <div className="co-banner">
        <div className="co-banner__inner">
          <h1>Check Out</h1>
          <nav className="co-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="co-breadcrumb__sep">◆</span>
            <span aria-current="page">Check Out</span>
          </nav>
        </div>
      </div>

      {/* ---------------- Thank-you (after placing an order) ---------------- */}
      {placedOrder ? (
        <section className="co-content">
          <div className="co-thanks">
            <h2>Thank you for your order!</h2>
            <p>
              Your order <strong>{placedOrder.orderNo}</strong> for <strong>{formatPrice(placedOrder.total)}</strong> has been
              received. A confirmation will be sent to <strong>{placedOrder.email}</strong>.
            </p>
            {placedOrder.payment === "card" && (
              <p className="co-thanks__note">
                Stripe payment was processed successfully for this order. Your card receipt is attached to the order.
              </p>
            )}
            {!placedOrder.signedIn && (
              <p className="co-thanks__note">
                This order isn't attached to an account, so it won't show up in an order history page — keep your order number
                handy, or <Link to="/register">create an account</Link> and use this same email to have future orders saved
                automatically.
              </p>
            )}
            <div className="co-thanks__actions">
              {placedOrder.signedIn && (
                <button type="button" className="co-btn co-btn--primary" onClick={() => navigate(`/account/orders/${placedOrder.id}`)}>
                  View My Order
                </button>
              )}
              <button type="button" className="co-btn co-btn--outline" onClick={() => navigate("/shop-list")}>
                Continue Shopping
              </button>
              <button type="button" className="co-btn co-btn--outline" onClick={() => navigate("/")}>
                Back To Home
              </button>
            </div>
          </div>
        </section>
      ) : (
        <form className="co-content" onSubmit={handlePlaceOrder} noValidate>
          <div className="co-grid">
            {/* ======== LEFT: Billing details ======== */}
            <div className="co-billing">
              <h2 className="co-title">Billing details</h2>

              {/* Returning customer — signs them in so the order links to their account */}
              {user ? (
                <p className="co-hint co-hint--ok">
                  Signed in as <strong>{user.name}</strong> ({user.email}). This order will be saved to your account.
                </p>
              ) : (
                <div className="co-toggle">
                  <button type="button" className="co-toggle__bar" onClick={() => setLoginOpen((v) => !v)} aria-expanded={loginOpen}>
                    <span>
                      Returning customer? <em>Click here to login</em>
                    </span>
                    <Chevron open={loginOpen} size={20} weight={2.6} />
                  </button>
                  {loginOpen && (
                    <div className="co-toggle__panel">
                      <p className="co-hint">Log in to have this order saved to your account's order history.</p>
                      <div className="co-row">
                        <Field label="Email">
                          <input
                            className="co-input"
                            type="email"
                            value={login.user}
                            onChange={(e) => setLogin((p) => ({ ...p, user: e.target.value }))}
                            autoComplete="email"
                          />
                        </Field>
                        <Field label="Password">
                          <input
                            className="co-input"
                            type="password"
                            value={login.pass}
                            onChange={(e) => setLogin((p) => ({ ...p, pass: e.target.value }))}
                            autoComplete="current-password"
                          />
                        </Field>
                      </div>
                      {loginError && <p className="co-error" role="alert">{loginError}</p>}
                      <button type="button" className="co-btn co-btn--primary co-btn--sm" disabled={loggingIn} onClick={handleLogin}>
                        {loggingIn ? "Logging in…" : "Login"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Coupon */}
              <div className="co-toggle">
                <button type="button" className="co-toggle__bar" onClick={() => setCouponOpen((v) => !v)} aria-expanded={couponOpen}>
                  <span>
                    Have a coupon? <em>Click here to enter your code</em>
                  </span>
                  <Chevron open={couponOpen} size={20} weight={2.6} />
                </button>
                {couponOpen && (
                  <div className="co-toggle__panel">
                    <p className="co-hint">
                      If your order has not yet shipped, you can contact us to change your shipping address
                    </p>
                    <div className="co-coupon">
                      <input className="co-input" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
                      <button type="button" className="co-btn co-btn--primary co-btn--sm" onClick={applyCoupon}>
                        Apply Coupon
                      </button>
                    </div>
                    {couponMsg && <p className="co-error">{couponMsg}</p>}
                  </div>
                )}
              </div>

              <AddressFields data={billing} set={setB} errors={errors} prefix="" />

              <Field label="Phone" required error={errors.phone}>
                <input className="co-input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
              </Field>

              <Field label="Email address" required error={errors.email}>
                <input
                  className="co-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  readOnly={Boolean(user)}
                />
              </Field>

              <div className="co-checks">
                {!user && (
                  <>
                    <label className="co-check">
                      <input type="checkbox" checked={createAccount} onChange={(e) => setCreateAccount(e.target.checked)} />
                      <span>Create an account?</span>
                    </label>
                    {createAccount && (
                      <Field label="Create account password" required error={errors.password}>
                        <input
                          className="co-input"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="new-password"
                        />
                      </Field>
                    )}
                  </>
                )}

                <label className="co-check">
                  <input type="checkbox" checked={shipDifferent} onChange={(e) => setShipDifferent(e.target.checked)} />
                  <span>Ship to a different address?</span>
                </label>
                {shipDifferent && (
                  <div className="co-ship-box">
                    <AddressFields data={shipping} set={setS} errors={errors} prefix="ship_" />
                  </div>
                )}
              </div>

              <Field label="Order notes (optional)">
                <textarea
                  className="co-input co-textarea"
                  placeholder="Notes about your order, e.g. special notes for delivery."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>
            </div>

            {/* ======== RIGHT: Your Order ======== */}
            <aside className="co-order-col">
              <h2 className="co-title">Your Order</h2>
              <div className="co-order">
                {orderLines.length === 0 ? (
                  <div className="co-order__empty">
                    Your cart is empty. <Link to="/shop-list">Continue shopping</Link>
                  </div>
                ) : (
                  orderLines.map((l) => (
                    <div className="co-order__item" key={l.key}>
                      <img src={l.img} alt={l.name} />
                      <div className="co-order__name">
                        {l.name}
                        <span>
                          {l.size.replace("oz", " oz")} × {l.qty}
                        </span>
                      </div>
                      <div className="co-order__price">{formatPrice(l.total)}</div>
                    </div>
                  ))
                )}
                {errors.cart && <p className="co-error">{errors.cart}</p>}

                <div className="co-order__row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <h3 className="co-order__heading">Shipping</h3>
                <div className="co-radios">
                  <label className="co-radio">
                    <input type="radio" name="shipping" checked={shippingMethod === "free"} onChange={() => setShippingMethod("free")} />
                    <span>Free shipping</span>
                  </label>
                  <label className="co-radio co-radio--split">
                    <span className="co-radio__left">
                      <input type="radio" name="shipping" checked={shippingMethod === "flat"} onChange={() => setShippingMethod("flat")} />
                      <span>Flat Rate:</span>
                    </span>
                    <span>{FLAT_RATE.toFixed(2)}</span>
                  </label>
                </div>

                <div className="co-order__row co-order__row--total">
                  <span>Total</span>
                  <strong>{formatPrice(total)}</strong>
                </div>

                {/* Payment */}
                <div className="co-pay">
                  <label className="co-radio co-radio--lg co-radio--card">
                    <input type="radio" name="payment" checked={payment === "card"} onChange={() => setPayment("card")} />
                    <span>Card</span>
                    <img src={paymentCards} alt="Accepted cards" />
                  </label>
                  {payment === "card" && (
                    <div className="co-pay__card-form">
                      <Field label="Cardholder name" error={errors.cardName}>
                        <input
                          className="co-input"
                          value={cardDetails.name}
                          onChange={(e) => setCardDetails((p) => ({ ...p, name: e.target.value }))}
                          placeholder="Name on card"
                        />
                      </Field>
                      <Field label="Billing email" error={errors.cardEmail}>
                        <input
                          className="co-input"
                          type="email"
                          value={cardDetails.email || email}
                          onChange={(e) => setCardDetails((p) => ({ ...p, email: e.target.value }))}
                          placeholder="billing@example.com"
                        />
                      </Field>

                      {stripePromise ? (
                        <>
                          <div className="co-stripe-field-group">
                            <label className="co-label">Card Number</label>
                            <div className="co-stripe-input">
                              <CardNumberElement options={{ style: stripeCardStyle, placeholder: "4242 4242 4242 4242" }} />
                            </div>
                          </div>

                          <div className="co-row co-row--compact">
                            <div className="co-stripe-field-group">
                              <label className="co-label">Expiry</label>
                              <div className="co-stripe-input">
                                <CardExpiryElement options={{ style: stripeCardStyle }} />
                              </div>
                            </div>
                            <div className="co-stripe-field-group">
                              <label className="co-label">CVC</label>
                              <div className="co-stripe-input">
                                <CardCvcElement options={{ style: stripeCardStyle }} />
                              </div>
                            </div>
                          </div>

                          <p className="co-pay__desc">
                            Secure payment powered by Stripe. The response from Stripe will be displayed on the next page as paid or unpaid.
                          </p>
                        </>
                      ) : (
                        <p className="co-pay__desc">Set the Stripe publishable key in your environment to enable card payments.</p>
                      )}
                    </div>
                  )}
                </div>

                <p className="co-privacy">
                  Your personal data will be used to process your order, support your experience throughout this website, and for
                  other purposes described in our <Link to="/privacy-policy">privacy policy.</Link>
                </p>

                <label className={`co-check co-check--terms${errors.agree ? " has-error" : ""}`}>
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                  <span>
                    I have read and agree to the website <Link to="/terms-and-conditions">terms and conditions</Link>
                  </span>
                </label>
                {errors.agree && <p className="co-error">{errors.agree}</p>}

                {errors.submit && (
                  <p className="co-error" role="alert">
                    {errors.submit}
                  </p>
                )}
                <button type="submit" className="co-btn co-btn--primary co-btn--block" disabled={orderLines.length === 0 || placing || processingPayment}>
                  {processingPayment ? "Processing payment…" : placing ? "Placing Order…" :  "Place Order"}
                </button>
              </div>
            </aside>
          </div>
        </form>
      )}

      <SiteFooter />
    </div>
  );
}
