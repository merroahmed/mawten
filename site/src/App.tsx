import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from './lib/app';
import { api } from './lib/api';
import Toasts from './components/Toasts';
import Welcome from './pages/Welcome';
import { ForgotPage, LoginPage, RegisterPage, ResetPage } from './pages/Auth';
import Shell from './components/Shell';
import Home from './pages/Home';
import Games from './pages/Games';
import Learn from './pages/Learn';
import Course from './pages/Course';
import Explore from './pages/Explore';
import ExploreField from './pages/ExploreField';
import Community from './pages/Community';
import Plan from './pages/Plan';
import Todos from './pages/Todos';
import Achievements from './pages/Achievements';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import CertificatePage from './pages/Certificate';
import ConsentBar, { analyticsAllowed } from './components/ConsentBar';

/** First-party, cookieless page counting — only after consent and never with Do Not Track. */
function usePageviews() {
  const loc = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (!analyticsAllowed()) return;
    const newVisit = !sessionStorage.getItem('mw.visit');
    sessionStorage.setItem('mw.visit', '1');
    const ref = first.current && document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
    first.current = false;
    // Strip ids so individual items aren't tracked.
    const path = loc.pathname.replace(/\/[A-Z]{2}-[0-9A-F]+$/i, '/:code');
    api('/analytics/view', { body: { path, ref, newVisit } }).catch(() => {});
  }, [loc.pathname]);
}

export default function App() {
  const { ready, prefs, user } = useApp();
  usePageviews();
  if (!ready) return <div className="boot"><span className="spinner" /></div>;
  const onboarded = prefs.onboarded || user?.onboarded;
  return (
    <>
      <Routes>
        <Route path="/" element={onboarded && prefs.companion ? <Navigate to="/app" replace /> : <Welcome />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot" element={<ForgotPage />} />
        <Route path="/reset-password" element={<ResetPage />} />
        <Route path="/certificate/:code" element={<CertificatePage />} />
        <Route path="/app" element={prefs.companion ? <Shell /> : <Navigate to="/welcome" replace />}>
          <Route index element={<Home />} />
          <Route path="games" element={<Games />} />
          <Route path="learn" element={<Learn />} />
          <Route path="learn/:slug" element={<Course />} />
          <Route path="explore" element={<Explore />} />
          <Route path="explore/:id" element={<ExploreField />} />
          <Route path="community" element={<Community />} />
          <Route path="plan" element={<Plan />} />
          <Route path="todo" element={<Todos />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="settings" element={<Settings />} />
          <Route path="admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/app" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ConsentBar />
      <Toasts />
    </>
  );
}
