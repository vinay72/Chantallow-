// Every page's stylesheet, loaded up front in the exact order the site has always
// applied them. Pages themselves load on demand (src/router/AppRouter.jsx), but
// the stylesheets share class names (.title, footer rules…), so a page looks
// right only when all of them are present in this order — the same as before
// the pages were split. Add a new page's CSS here, in the position it belongs.
import "../pages/AboutUs/AboutUs.css";
import "../components/Header.css";
import "../pages/Home/Home.css";
import "../components/SiteFooter.css";
import "../pages/ShopList/ShopList.css";
import "../pages/BlogCategory/BlogCategory.css";
import "../pages/ContactUs/ContactUs.css";
import "../pages/Login/Login.css";
import "../pages/SignUp/SignUp.css";
import "../pages/ForgotPassword/ForgotPassword.css";
import "../pages/ResetPassword/ResetPassword.css";
import "../pages/ShopList/ProductDetail.css";
import "../components/ProductReviews.css";
import "../pages/Combo/ComboDetail.css";
import "./rich-text.css";
import "../pages/Faq/Faq.css";
import "../pages/BlogPost/BlogPost.css";
import "../pages/ShopList/AddToCart.css";
import "../pages/ShopList/CheckOut.css";
import "../pages/Privacy/PrivacyPolicy.css";
import "../pages/Terms&Conditions/Terms&Conditions.css";
import "../pages/ReturnandRefundPolicy/ReturnRefundPolicy.css";
import "../pages/Account/Account.css";
import "../admin/admin.css";
import "../admin/AdminProductDetail.css";
