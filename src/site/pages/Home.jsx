import { useEffect, useRef, useState } from 'react';
import A from '../Link.jsx';
import { navigate } from '../router.js';
import essays from '../data/essays.json';
import { usePlate, headline, ranked, flagSrc } from '../plate.js';

// Pin and card positions are percentages of the 780 x 860 map stage.
const LINES = ['M149.5 209 L515 108', 'M142.6 232.7 L515 204', 'M127 318.8 L515 300', 'M92.3 277.6 L515 404', 'M246.5 469.7 L515 508', 'M205 706.7 L515 728'];
const PINS = [
  { left: 19.17, top: 24.3 }, { left: 18.28, top: 27.06 }, { left: 16.28, top: 37.07 },
  { left: 11.83, top: 32.28, fact: true }, { left: 31.6, top: 54.62 }, { left: 26.28, top: 82.17, fact: true },
];
const ICON = {
  church: 'M4 31V14h26v17M4 14l13-10 13 10M10 31v-8a3 3 0 0 1 6 0v8M18 31v-8a3 3 0 0 1 6 0v8M14 10h6',
  waves: 'M3 10c5-5 9 5 14 0s9 5 14 0M3 18c5-5 9 5 14 0s9 5 14 0M3 26c5-5 9 5 14 0s9 5 14 0',
  tower: 'M17 2v30M12 32h10M17 9c-4 0-6 2-6 4s2 4 6 4 6-2 6-4-2-4-6-4zM15 17l-2 15M19 17l2 15',
};
const MACAU = [
  ['1557', 'Portuguese traders settle on the peninsula.'],
  ['1602', "Work starts on the church of St. Paul's."],
  ['1835', 'A fire leaves only the façade standing.'],
  ['1989', "Lord Stow's egg tarts arrive in Coloane."],
  ['1999', 'Portugal hands Macau back to China.'],
  ['2005', 'The old town becomes a UNESCO World Heritage site.'],
];
const ME = [
  ['Early', 'Born in the US, younger years in Macau.'],
  ['UMich', 'Ate at almost every restaurant in Ann Arbor.'],
  ["Mar '26", 'First essay on Substack: a review of Milli by Metric.'],
  ["Jun '26", 'Growth at PlatePost, a food startup.'],
  ["Oct '26", 'Moved to SF to run growth at a startup.'],
  ["Dec '26", 'Plate Charts: 8,318 dishes, ranked.'],
];
const SATAY = 'why-are-there-fries-in-my-satay-beef';

function useSpots() {
  const [spots, setSpots] = useState(null);
  useEffect(() => {
    let live = true;
    fetch('/api/spots').then(r => (r.ok ? r.json() : [])).then(d => live && setSpots(Array.isArray(d) ? d : []), () => live && setSpots([]));
    return () => { live = false; };
  }, []);
  if (!spots) return { spots: null, rated: [], rest: [] };
  const rating = s => parseFloat(s.ownerRating);
  const rated = spots.filter(s => !Number.isNaN(rating(s))).sort((a, b) => rating(b) - rating(a) || a.name.localeCompare(b.name));
  const rest = spots.filter(s => Number.isNaN(rating(s))).sort((a, b) => a.name.localeCompare(b.name));
  return { spots, rated, rest };
}
const fmtRating = v => (Number.isInteger(+v) ? `${+v}.0` : String(+v));

function MiniReceipt({ ledger }) {
  const { spots, rated } = ledger;
  return (
    <A href="/ledger" className="receipt receipt-mini" aria-label="Open the ledger: Chicago restaurants I've been to">
      <span style={{ textAlign: 'center', fontWeight: 700, letterSpacing: '.18em' }}>THE LEDGER</span>
      <span style={{ textAlign: 'center', fontSize: 12, color: '#4F5A70', borderBottom: '2px dashed #16233F', paddingBottom: 9 }}>CHICAGO</span>
      {spots ? (
        <>
          {rated.slice(0, 3).map(s => (
            <span key={s.id} className="leader"><span>{s.name}</span><span className="dots" /><b>{fmtRating(s.ownerRating)}</b></span>
          ))}
          <span style={{ color: '#4F5A70' }}>+ {spots.length - Math.min(3, rated.length)} more spots</span>
        </>
      ) : <span style={{ color: '#4F5A70' }}>Adding it up…</span>}
      <span style={{ borderTop: '2px dashed #16233F', paddingTop: 9, fontWeight: 700, color: '#C73A2B' }}>OPEN THE LEDGER →</span>
    </A>
  );
}

function Ledger({ ledger }) {
  const { spots, rated, rest } = ledger;
  const closeRef = useRef(null);
  const close = () => navigate('/');
  useEffect(() => {
    const prev = document.activeElement;
    closeRef.current?.focus();
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (prev && prev.focus) prev.focus();
    };
  }, []);
  return (
    <div className="ledger-back" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="ledger-panel sea" role="dialog" aria-modal="true" aria-labelledby="ledger-title">
        <button ref={closeRef} type="button" className="btn btn-plain ledger-close" onClick={close}>← Back to the map</button>
        <div className="receipt ledger-sheet">
          <h2 id="ledger-title" style={{ margin: 0, textAlign: 'center', font: 'inherit', fontWeight: 700, fontSize: 22, letterSpacing: '.2em' }}>THE LEDGER</h2>
          <span style={{ textAlign: 'center', fontSize: 13, color: '#4F5A70' }}>
            CHICAGO · {spots ? spots.length : '…'} SPOTS · RATED BY VINCENT
          </span>
          <span className="rule" style={{ fontSize: 12, color: '#4F5A70' }}>Ratings out of 10</span>
          {spots === null && <span>Adding it up…</span>}
          {spots && spots.length === 0 && <span>The ledger couldn't load right now. Try again in a minute.</span>}
          {rated.length > 0 && <span className="red">TOP RATED</span>}
          {rated.map(s => (
            <div key={s.id} className="ledger-row">
              <span className="leader">
                {s.website ? <a href={s.website} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>{s.name}</a> : <span>{s.name}</span>}
                <span className="dots" />
                <b>{fmtRating(s.ownerRating)}</b>
              </span>
              <small>{[s.neighborhood, s.ownerNote].filter(Boolean).join(' · ')}</small>
            </div>
          ))}
          {rest.length > 0 && (
            <>
              <span className="red rule">BEEN THERE · {rest.length} MORE</span>
              <div className="ledger-more">
                {rest.map(s => (
                  <span key={s.id}>
                    <b>{s.website ? <a href={s.website} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{s.name}</a> : s.name}</b>
                    <small>{s.neighborhood}</small>
                  </span>
                ))}
              </div>
            </>
          )}
          {spots && spots.length > 0 && (
            <>
              <span className="leader rule" style={{ fontWeight: 700 }}><span>TOTAL</span><span className="dots" /><span>{spots.length} SPOTS</span></span>
              <span style={{ textAlign: 'center', fontSize: 13, letterSpacing: '.12em', paddingTop: 6 }}>THANK YOU, COME HUNGRY</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function MapStage() {
  const n = essays.length;
  const spot = (top, href, icon, place, go) => (
    <A href={href} className="tile spot" style={{ top }}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" fill="none" stroke="#2350A8" strokeWidth="2" style={{ flexShrink: 0 }}><path d={ICON[icon]} /></svg>
      <span className="spot-text"><span className="spot-place">{place}</span><span className="spot-go">{go} →</span></span>
    </A>
  );
  return (
    <div className="stage">
      <img className="stage-map" src="/macau.svg" alt="Map of Macau: the peninsula, Taipa, Cotai and Coloane" width="560" height="786" />
      <svg className="stage-lines" viewBox="0 0 780 860" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="#16233F" strokeWidth="2" strokeDasharray="5 5">{LINES.map(d => <path key={d} d={d} />)}</g>
      </svg>
      {PINS.map((p, i) => <span key={i} className={p.fact ? 'pin pin-fact' : 'pin'} style={{ left: `${p.left}%`, top: `${p.top}%` }} />)}
      {spot('8.14%', '/about', 'church', 'Ruínas de São Paulo · 大三巴', 'About me')}
      {spot('19.3%', '/essays', 'waves', 'Largo do Senado · 議事亭前地', `Essays · ${n}`)}
      {spot('30.47%', '/plate-charts', 'tower', 'Torre de Macau · 澳門旅遊塔', 'Plate Charts')}
      <div className="fact" style={{ top: '41.63%' }}>
        <b>HISTORY · 媽閣廟 A-MA TEMPLE</b>
        <span>Sailors landed at the bay of A-Ma, "A-Ma-Gau". The Portuguese heard Macau.</span>
      </div>
      <A href={`/essays/${SATAY}`} className="tile spot" style={{ top: '54.65%', flexDirection: 'column', alignItems: 'stretch', gap: 3 }}>
        <span className="spot-place">Vila da Taipa · 氹仔</span>
        <span style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>Why are there fries in my satay beef?</span>
        <span style={{ fontSize: 13, color: '#5A6378' }}>400 years of Cantonese meets Portuguese</span>
      </A>
      <div className="fact" style={{ top: '80.23%' }}>
        <b>HISTORY · 路環 COLOANE</b>
        <span>Lord Stow's started baking egg tarts here in 1989. Get two.</span>
      </div>
    </div>
  );
}

function SBand() {
  const { data } = usePlate('summary.json');
  if (!data) return <div className="night" style={{ minHeight: 160 }} />;
  const top = ranked(data).sort((a, b) => a.rank.health - b.rank.health).slice(0, 10);
  const h = headline(data, 'health');
  return (
    <A href="/plate-charts" className="band night">
      <div className="wrap band-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="eyebrow" style={{ color: '#F4C542' }}>PLATE CHARTS · SEASON 1</span>
          <span className="display" style={{ fontSize: 48, lineHeight: 1 }}>{h.title.replace('All 10 S-tier cuisines are', "This season's S tier is all")}</span>
          <span style={{ fontSize: 17, color: '#C9D1E0' }}>See the full power rankings →</span>
        </div>
        <div className="band-flags">
          {top.map(c => <img key={c.iso3} src={flagSrc(c.iso2)} alt={c.name} title={c.name} width="52" height="52" />)}
        </div>
      </div>
    </A>
  );
}

export default function Home({ ledgerOpen = false }) {
  const ledger = useSpots();
  return (
    <main>
      <section className="sea">
        <div className="wrap hero">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
            <div className="hero-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="seal" aria-hidden="true">澳門</span>
                <span className="eyebrow" style={{ color: '#2350A8', fontSize: 12 }}>Macau · 22.19°N 113.54°E</span>
              </div>
              <h1 className="display">Born in the US. Raised on Macau's food.</h1>
              <p>
                I'm Vincent. I write about food, keep a ledger of where I eat, and I ranked 8,318 dishes from 196 countries
                to see who eats healthiest. It all starts on this map.
              </p>
              <span style={{ fontWeight: 700, color: '#C73A2B' }}>Pick a landmark to wander in →</span>
            </div>
            <MiniReceipt ledger={ledger} />
          </div>
          <MapStage />
        </div>
        <p className="wrap credit">
          Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors
        </p>
      </section>

      <section className="wrap histories" aria-labelledby="histories">
        <div className="sect-head">
          <h2 id="histories" className="display">Two histories</h2>
          <p>Macau's, which shaped what my family cooks. And mine, which is mostly about eating it.</p>
        </div>
        {[['MACAU', MACAU, '#2350A8', ''], ['ME', ME, '#C73A2B', ' when-me']].map(([label, rows, color, cls]) => (
          <div key={label} className="lane">
            <span className="eyebrow" style={{ color }}>{label}</span>
            <ol className="lane-grid" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {rows.map(([when, what]) => (
                <li key={when} className={`when${cls}`}><b>{when}</b><span>{what}</span></li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <SBand />

      {ledgerOpen && <Ledger ledger={ledger} />}
    </main>
  );
}
