import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import Site from './site/Site.jsx';

const params = new URLSearchParams(window.location.search);
const runMatch = window.location.pathname.match(/^\/run\/([^/]+)/);
const legacy = runMatch || params.has('owner') || params.has('plan');

const LegacyApp = lazy(() => import('./legacy.jsx').then(m => ({ default: m.App })));
const LegacyShare = lazy(() => import('./legacy.jsx').then(m => ({ default: m.ShareView })));

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {legacy ? (
      <Suspense fallback={null}>{runMatch ? <LegacyShare planId={runMatch[1]} /> : <LegacyApp />}</Suspense>
    ) : (
      <Site />
    )}
  </React.StrictMode>
);
