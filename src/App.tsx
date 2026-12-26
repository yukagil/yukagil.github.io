import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { scrollToTop } from './hooks/useScroller';
import Home from './Home';

// 隠しページ。表のページの読み込みを重くしないよう、開かれたときだけ取りに行く
const Moba = lazy(() => import('./moba/Moba'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    scrollToTop();
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Navigate to="/#services" replace />} />
        <Route path="/contact" element={<Navigate to="/#contact" replace />} />
        <Route path="/moba" element={<Suspense fallback={null}><Moba /></Suspense>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}
