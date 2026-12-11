import { useEffect } from 'react';
import './site.css';
import { usePath } from './router.js';
import A from './Link.jsx';
import Home from './pages/Home.jsx';
import Essays from './pages/Essays.jsx';
import Essay from './pages/Essay.jsx';
import About from './pages/About.jsx';
import Rankings from './pages/Rankings.jsx';
import Country from './pages/Country.jsx';

const LINKS = [
  { to: '/', label: 'The map', match: p => p === '/' || p === '/ledger' },
  { to: '/essays', label: 'Essays', match: p => p.startsWith('/essays') },
  { to: '/plate-charts', label: 'Plate Charts', match: p => p.startsWith('/plate-charts') },
  { to: '/about', label: 'About', match: p => p === '/about' },
];

function Nav({ path, dark }) {
  return (
    <header className={dark ? 'nav nav-dark' : 'nav'}>
      <nav className="wrap nav-row" aria-label="Main">
        <A href="/" className="tile-logo">VINCENT WU</A>
        <div className="nav-links">
          {LINKS.map(l => (
            <A key={l.to} href={l.to} className={l.match(path) ? 'on' : undefined} aria-current={l.match(path) ? 'page' : undefined}>{l.label}</A>
          ))}
        </div>
      </nav>
    </header>
  );
}

function Footer({ dark }) {
  return (
    <footer className={dark ? 'foot foot-dark' : 'foot'}>
      <div className="wrap foot-row">
        <span className="foot-sign">Vincent Wu · 食咗飯未?</span>
        <div className="foot-links">
          <a href="mailto:1104vincentwu@gmail.com">Email</a>
          <a href="https://linkedin.com/in/vinwu1" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="https://gtea23.substack.com" target="_blank" rel="noopener noreferrer">Substack</a>
        </div>
      </div>
    </footer>
  );
}

function route(path) {
  const parts = path.replace(/\/+$/, '').split('/').filter(Boolean);
  if (!parts.length) return { page: <Home />, title: null };
  if (parts[0] === 'ledger') return { page: <Home ledgerOpen />, title: 'The Ledger' };
  if (parts[0] === 'essays' && parts[1]) return { page: <Essay slug={parts[1]} />, title: null };
  if (parts[0] === 'essays') return { page: <Essays />, title: 'Essays' };
  if (parts[0] === 'about') return { page: <About />, title: 'About' };
  if (parts[0] === 'plate-charts' && parts[1]) return { page: <Country iso3={parts[1].toUpperCase()} />, title: null, dark: true };
  if (parts[0] === 'plate-charts') return { page: <Rankings />, title: 'Plate Charts: world cuisine power rankings', dark: true };
  return { page: <NotFound />, title: 'Not found' };
}

function NotFound() {
  return (
    <main className="sea">
      <div className="wrap notfound">
        <h1 className="display">Off the map</h1>
        <p>That page doesn't exist. Try the <A href="/">map</A> instead.</p>
      </div>
    </main>
  );
}

export default function Site() {
  const path = usePath();
  const { page, title, dark } = route(path);
  useEffect(() => {
    if (title !== null) document.title = title ? `${title} · Vincent Wu` : 'Vincent Wu · food, Macau and the world on a plate';
  }, [title, path]);
  useEffect(() => {
    if (path !== '/ledger') window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    document.body.classList.toggle('body-dark', !!dark);
  }, [dark]);
  return (
    <div className={dark ? 'site site-dark' : 'site'}>
      <a className="skip" href="#main">Skip to content</a>
      <Nav path={path} dark={dark} />
      <div id="main">{page}</div>
      <Footer dark={dark} />
    </div>
  );
}
