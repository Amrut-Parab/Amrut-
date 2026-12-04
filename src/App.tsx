import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { QuickEnquiryModal } from './components/QuickEnquiryModal';
import { BulkEnquiryProvider } from './context/BulkEnquiryContext';
import { PRODUCTS } from './data/catalog';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { WholesalePage } from './pages/WholesalePage';

function RouteMetadataAndScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    let title = 'Amrut Sanjivani Naturals | Natural Food Powders & Bulk Ingredients';
    if (pathname === '/products') {
      title = 'Products | Amrut Sanjivani Naturals';
    } else if (pathname.startsWith('/products/')) {
      const slug = pathname.replace('/products/', '');
      const found = PRODUCTS.find((p) => p.slug === slug);
      if (found) {
        title = `${found.name} | Amrut Sanjivani Naturals`;
      }
    } else if (pathname === '/wholesale') {
      title = 'Wholesale & Bulk Enquiries | Amrut Sanjivani Naturals';
    } else if (pathname === '/about') {
      title = 'About Us | Amrut Sanjivani Naturals';
    } else if (pathname === '/contact') {
      title = 'Contact | Amrut Sanjivani Naturals';
    } else if (pathname === '/privacy-policy') {
      title = 'Privacy Policy | Amrut Sanjivani Naturals';
    } else if (pathname === '/terms') {
      title = 'Terms & Conditions | Amrut Sanjivani Naturals';
    } else if (pathname === '/admin') {
      title = 'Enquiry Management Desk | Amrut Sanjivani Naturals';
    }
    document.title = title;

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <BulkEnquiryProvider>
        <RouteMetadataAndScroll />
        <div className="min-h-screen flex flex-col bg-transparent text-[#14221B]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/wholesale" element={<WholesalePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
          <FloatingWhatsApp />
          <QuickEnquiryModal />
        </div>
      </BulkEnquiryProvider>
    </BrowserRouter>
  );
}
