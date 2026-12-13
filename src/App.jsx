import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';
import EmailPopup from './components/EmailPopup';
import CookieBanner from './components/CookieBanner';
import BackToTop from './components/BackToTop';
import ChatBot from './components/ChatBot';
import GlobalFX from './components/GlobalFX';
const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const FAQ = lazy(() => import('./pages/FAQ'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const Sustainability = lazy(() => import('./pages/Sustainability'));
const Checkout = lazy(() => import('./pages/Checkout'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function GlobalScrollObserver() {
  const { pathname } = useLocation();
  useEffect(() => {
    const selector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-glow';
    const observer = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          }
        }, { threshold: 0.05, rootMargin: '120px 0px' })
      : null;
    const watch = el => {
      if (el.classList.contains('visible')) return;
      if (observer) observer.observe(el);
      else el.classList.add('visible');
    };
    document.querySelectorAll(selector).forEach(watch);
    const mutations = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(selector)) watch(node);
          node.querySelectorAll(selector).forEach(watch);
        }
        for (const node of record.removedNodes) {
          if (node.nodeType !== 1 || !observer) continue;
          if (node.matches(selector)) observer.unobserve(node);
          node.querySelectorAll(selector).forEach(el => observer.unobserve(el));
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => { observer?.disconnect(); mutations.disconnect(); };
  }, [pathname]);
  return null;
}

function Layout({ children }) {
  return (
    <>
      <GlobalFX />
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="site-content">{children}</main>
      <Footer />
      <CartDrawer />
      <Toast />
      <EmailPopup />
      <CookieBanner />
      <BackToTop />
      <ChatBot />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <WishlistProvider>
          <ScrollToTop />
          <GlobalScrollObserver />
          <Layout>
            <Suspense fallback={<div role="status" style={{ padding: "4rem 1rem", textAlign: "center" }}>Loading collection…</div>}>
            <Routes>
              <Route path="/"               element={<Home />}          />
              <Route path="/products"       element={<Products />}      />
              <Route path="/products/:id"   element={<ProductDetail />} />
              <Route path="/wishlist"       element={<Wishlist />}      />
              <Route path="/about"          element={<About />}         />
              <Route path="/contact"        element={<Contact />}       />
              <Route path="/faq"            element={<FAQ />}           />
              <Route path="/track-order"    element={<TrackOrder />}    />
              <Route path="/sustainability" element={<Sustainability />} />
              <Route path="/checkout"       element={<Checkout />}      />
              <Route path="*" element={<section style={{ padding: "4rem 1rem", textAlign: "center" }}><h1>Page not found</h1><p>This page may have moved.</p><Link to="/products">Explore the collection</Link></section>} />
            </Routes>
            </Suspense>
          </Layout>
        </WishlistProvider>
      </CartProvider>
    </BrowserRouter>
  );
}
