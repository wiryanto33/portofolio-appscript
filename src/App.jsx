import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { SiteProvider } from './lib/siteContext';

const Home = lazy(() => import('./pages/Home'));
const Works = lazy(() => import('./pages/Works'));
const WorkDetail = lazy(() => import('./pages/WorkDetail'));
const Services = lazy(() => import('./pages/Services'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <SiteProvider>
      <div className="app-shell">
        <Header />
        <main className="app-main">
          <Suspense
            fallback={
              <div className="container page-placeholder">
                <p>Memuat halaman...</p>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/karya" element={<Works />} />
              <Route path="/karya/:slug" element={<WorkDetail />} />
              <Route path="/jasa" element={<Services />} />
              <Route path="/produk" element={<Products />} />
              <Route path="/produk/:slug" element={<ProductDetail />} />
              <Route path="/kontak" element={<Contact />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </SiteProvider>
  );
}
