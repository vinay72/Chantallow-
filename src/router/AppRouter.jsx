// Must stay first: all page styles, in their original order (see the file)
import "../styles/pageStyles";
import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import PageZoom from "../components/PageZoom";
import ScrollToTop from "../components/ScrollToTop";
import HomeSeo from "../components/HomeSeo";

// Every page is its own chunk, downloaded only when someone opens it. Visitors
// no longer download the admin panel, checkout (and Stripe), the account pages
// etc. just to see the home page.
const page = (load, name = "default") => lazy(() => load().then((m) => ({ default: m[name] })));

// Shop
const loadHome = () => import("../pages/Home/Home");
const loadShopList = () => import("../pages/ShopList/ShopList");
const loadProductDetail = () => import("../pages/ShopList/ProductDetail");
const loadCart = () => import("../pages/ShopList/AddToCart");
const loadCheckout = () => import("../pages/ShopList/CheckOut");

const Home = page(loadHome);
const ShopSection = page(loadShopList);
const ProductDetail = page(loadProductDetail);
const AddToCart = page(loadCart);
const CheckoutPage = page(loadCheckout, "CheckoutPage");
const PaymentStatusPage = page(loadCheckout, "PaymentStatusPage");
const ComboDetail = page(() => import("../pages/Combo/ComboDetail"));
const FurkindPetTallow = page(() => import("../pages/Home/FurkindPetTallow"));

// Content pages
const AboutUs = page(() => import("../pages/AboutUs/AboutUs"));
const BlogCategory = page(() => import("../pages/BlogCategory/BlogCategory"));
const BlogPost = page(() => import("../pages/BlogPost/BlogPost"));
const ContactUs = page(() => import("../pages/ContactUs/ContactUs"));
const Faq = page(() => import("../pages/Faq/Faq"));
const PrivacyPolicy = page(() => import("../pages/Privacy/PrivacyPolicy"));
const TermsConditionsPage = page(() => import("../pages/Terms&Conditions/Terms&Conditions"));
const ReturnRefundPolicy = page(() => import("../pages/ReturnandRefundPolicy/Return&RefundPolicy"));

// Auth
const Login = page(() => import("../pages/Login/Login"));
const SignUpSection = page(() => import("../pages/SignUp/SignUp"));
const ForgotPassword = page(() => import("../pages/ForgotPassword/ForgotPassword"));
const ResetPassword = page(() => import("../pages/ResetPassword/ResetPassword"));

// My Account (User Panel)
const AccountOrders = page(() => import("../pages/Account/AccountOrders"));
const AccountOrderDetails = page(() => import("../pages/Account/AccountOrderDetails"));
const AccountDownloads = page(() => import("../pages/Account/AccountDownloads"));
const AccountReturnRequest = page(() => import("../pages/Account/AccountReturnRequest"));
const AccountProfile = page(() => import("../pages/Account/AccountProfile"));
const AccountAddress = page(() => import("../pages/Account/AccountAddress"));
const AccountPaymentMethods = page(() => import("../pages/Account/AccountPaymentMethods"));
const AccountReview = page(() => import("../pages/Account/AccountReview"));

// Admin panel
const AdminLogin = page(() => import("../admin/AdminLogin"));
const AdminLayout = page(() => import("../admin/AdminLayout"));
const AdminDashboard = page(() => import("../admin/AdminDashboard"));
const AdminProducts = page(() => import("../admin/AdminProducts"));
const AdminProductForm = page(() => import("../admin/AdminProductForm"));
const AdminProductDetail = page(() => import("../admin/AdminProductDetail"));
const AdminUsers = page(() => import("../admin/AdminUsers"));
const AdminUserDetail = page(() => import("../admin/AdminUserDetail"));
const AdminBlog = page(() => import("../admin/AdminBlog"));
const AdminBlogForm = page(() => import("../admin/AdminBlogForm"));
const AdminOrders = page(() => import("../admin/AdminOrders"));
const AdminOrderDetail = page(() => import("../admin/AdminOrderDetail"));
const AdminReturns = page(() => import("../admin/AdminReturns"));
const AdminHome = page(() => import("../admin/AdminHome"));
const AdminHomeFurkind = page(() => import("../admin/AdminHomeFurkind"));
const AdminHomeOffers = page(() => import("../admin/AdminHomeOffers"));
const AdminHomeShortlist = page(() => import("../admin/AdminHomeShortlist"));
const AdminAboutUs = page(() => import("../admin/AdminAboutUs"));
const AdminTerms = page(() => import("../admin/AdminTerms"));
const AdminPrivacy = page(() => import("../admin/AdminPrivacy"));
const AdminCombos = page(() => import("../admin/AdminCombos"));
const AdminComboForm = page(() => import("../admin/AdminComboForm"));
const AdminComboDetail = page(() => import("../admin/AdminComboDetail"));
const AdminFaqs = page(() => import("../admin/AdminFaqs"));
const AdminReviews = page(() => import("../admin/AdminReviews"));

// While a page's code downloads: an empty screen-tall block, so the footer of the
// previous page never flashes up.
const pageLoading = <div aria-busy="true" style={{ minHeight: "100vh" }} />;
const adminLoading = <div className="empty-state">Loading…</div>;
const admin = (el) => <Suspense fallback={adminLoading}>{el}</Suspense>;

// Once the first page is up, fetch the pages shoppers most often go to next in
// the background, so clicking through to them is instant.
function usePrefetchShopPages() {
  useEffect(() => {
    const run = () => [loadHome, loadShopList, loadProductDetail, loadCart].forEach((load) => load().catch(() => {}));
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(run, 2500);
    return () => clearTimeout(t);
  }, []);
}

function AppRouter() {
  usePrefetchShopPages();

  return (
    <BrowserRouter>
      <PageZoom />
      <ScrollToTop />
      <HomeSeo />
      <Suspense fallback={pageLoading}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/shopcart" element={<Navigate to="/cart" replace />} />
          <Route path="/shop-list" element={<ShopSection />} />

          {/* Cart & wishlist (same page, two tabs) */}
          <Route path="/shop-list/addtocart" element={<AddToCart />} />
          <Route path="/cart" element={<AddToCart />} />
          <Route path="/wishlist" element={<AddToCart />} />

          {/* Check out (wrapped in Stripe's <Elements> inside CheckOut.jsx) */}
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/checkout/payment-status" element={<PaymentStatusPage />} />

          {/* Dynamic product detail — e.g. /product/malachite-fusion */}
          <Route path="/product/:slug" element={<ProductDetail />} />
          {/* Old style also works — e.g. /shop-list/1 or /shop-list/malachite-fusion */}
          <Route path="/shop-list/:slug" element={<ProductDetail />} />

          {/* Combo products from Admin → Home → Combo Products */}
          <Route path="/combo/:id" element={<ComboDetail />} />

          {/* My Account (User Panel) — role "user" only; admins are sent to /admin */}
          <Route path="/account" element={<Navigate to="/account/orders" replace />} />
          <Route path="/my-account" element={<Navigate to="/account/orders" replace />} />
          <Route path="/account/orders" element={<ProtectedRoute role="user"><AccountOrders /></ProtectedRoute>} />
          <Route path="/account/orders/:orderId" element={<ProtectedRoute role="user"><AccountOrderDetails /></ProtectedRoute>} />
          <Route path="/account/downloads" element={<ProtectedRoute role="user"><AccountDownloads /></ProtectedRoute>} />
          <Route path="/account/return-request" element={<ProtectedRoute role="user"><AccountReturnRequest /></ProtectedRoute>} />
          <Route path="/account/profile" element={<ProtectedRoute role="user"><AccountProfile /></ProtectedRoute>} />
          <Route path="/account/address" element={<ProtectedRoute role="user"><AccountAddress /></ProtectedRoute>} />
          <Route path="/account/payment-methods" element={<ProtectedRoute role="user"><AccountPaymentMethods /></ProtectedRoute>} />
          <Route path="/account/review" element={<ProtectedRoute role="user"><AccountReview /></ProtectedRoute>} />

          <Route path="/blog" element={<BlogCategory />} />
          {/* posts from Admin → Blog */}
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/return-refund-policy" element={<ReturnRefundPolicy />} />
          <Route path="/furkind-pet-tallow" element={<FurkindPetTallow />} />
          <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
          <Route path="/contactus" element={<ContactUs />} />

          {/* FAQs from Admin → Home → FAQs */}
          <Route path="/faq" element={<Faq />} />
          <Route path="/faqs" element={<Navigate to="/faq" replace />} />

          {/* Auth — one login page for both roles; admins are sent on to /admin */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<SignUpSection />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          {/* Headers across the site link to /registration */}
          <Route path="/registration" element={<Navigate to="/login" replace />} />

          {/* Admin panel — admin role only (AdminLayout checks the role).
              Each admin page has its own <Suspense>, so the sidebar stays put
              while the next page loads. */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={admin(<AdminDashboard />)} />
            <Route path="products" element={admin(<AdminProducts />)} />
            <Route path="products/new" element={admin(<AdminProductForm mode="create" />)} />
            <Route path="products/:id" element={admin(<AdminProductDetail />)} />
            <Route path="products/:id/edit" element={admin(<AdminProductForm mode="edit" />)} />
            {/* Home sub-menu: new launches, combo products, FAQs */}
            <Route path="home" element={<Navigate to="launches" replace />} />
            {/* key: switching between the two remounts the page with fresh state */}
            <Route path="home/launches" element={admin(<AdminHome key="new_launches" section="new_launches" />)} />
            <Route path="home/best-sellers" element={admin(<AdminHome key="best_sellers" section="best_sellers" />)} />
            <Route path="home/featured" element={admin(<AdminHome key="featured" section="featured" />)} />
            <Route path="home/tattoo" element={admin(<AdminHome key="tattoo" section="tattoo" />)} />
            <Route path="home/bridge" element={admin(<AdminHome key="bridge" section="bridge" />)} />
            <Route path="home/furkind" element={admin(<AdminHomeFurkind />)} />
            <Route path="home/offers" element={admin(<AdminHomeOffers />)} />
            <Route path="home/shortlist" element={admin(<AdminHomeShortlist />)} />
            <Route path="home/combos" element={admin(<AdminCombos />)} />
            <Route path="home/combos/new" element={admin(<AdminComboForm mode="create" />)} />
            <Route path="home/combos/:id" element={admin(<AdminComboDetail />)} />
            <Route path="home/combos/:id/edit" element={admin(<AdminComboForm mode="edit" />)} />
            <Route path="home/faqs" element={admin(<AdminFaqs />)} />
            <Route path="reviews" element={admin(<AdminReviews />)} />
            <Route path="about" element={admin(<AdminAboutUs />)} />
            <Route path="terms" element={admin(<AdminTerms />)} />
            <Route path="privacy" element={admin(<AdminPrivacy />)} />
            <Route path="orders" element={admin(<AdminOrders />)} />
            <Route path="orders/:orderId" element={admin(<AdminOrderDetail />)} />
            <Route path="returns" element={admin(<AdminReturns />)} />
            <Route path="users" element={admin(<AdminUsers />)} />
            <Route path="users/:id" element={admin(<AdminUserDetail />)} />
            <Route path="blog" element={admin(<AdminBlog />)} />
            <Route path="blog/new" element={admin(<AdminBlogForm key="new" mode="create" />)} />
            <Route path="blog/:id/edit" element={admin(<AdminBlogForm mode="edit" />)} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default AppRouter;
