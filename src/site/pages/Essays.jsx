import { useState } from 'react';
import A from '../Link.jsx';
import essays from '../data/essays.json';
import { formatDate } from '../plate.js';

const ORDER = ['Reviews', 'Restaurant takes', 'Food & home', 'Life'];

function Stamp({ date, size }) {
  const d = formatDate(date);
  return (
    <span className="stamp" aria-hidden="true" style={size ? { width: size, height: size } : undefined}>
      <span style={{ fontSize: 10, letterSpacing: '.1em' }}>{d.mon}</span>
      <span style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 400 }}>{d.day}</span>
      <span style={{ fontSize: 10 }}>{d.year}</span>
    </span>
  );
}
export { Stamp };

export default function Essays() {
  const [cat, setCat] = useState('All');
  const [feat, ...rest] = essays;
  const cats = ORDER.filter(c => essays.some(e => e.category === c));
  const shown = cat === 'All' ? rest : essays.filter(e => e.category === cat);
  return (
    <main>
      <section className="sea" style={{ borderBottom: '2px solid var(--ink)' }}>
        <div className="wrap page-head">
          <div className="page-head-text">
            <span className="street">Largo do Senado · 議事亭前地</span>
            <h1 className="display">Essays</h1>
            <p>Restaurant reviews, takes on how we eat out, and what food has to do with home. Written on Substack, {essays.length} so far.</p>
          </div>
          <a className="btn btn-red" href="https://gtea23.substack.com/subscribe" target="_blank" rel="noopener noreferrer">Subscribe on Substack →</a>
        </div>
      </section>
      <div className="wrap essays">
        {cat === 'All' && (
          <A href={`/essays/${feat.slug}`} className="feat">
            {feat.cover && <img src={feat.cover} alt="" loading="eager" />}
            <div className="feat-text">
              <Stamp date={feat.date} />
              <span className="eyebrow" style={{ color: 'var(--red)' }}>Latest · {feat.category}</span>
              <span className="feat-title">{feat.title}</span>
              {feat.subtitle && <span className="feat-sub">{feat.subtitle}</span>}
              <span className="card-meta">{formatDate(feat.date).long} · {feat.minutes} min read</span>
            </div>
          </A>
        )}
        <div className="chips" role="group" aria-label="Filter essays">
          {['All', ...cats].map(c => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c} {c === 'All' ? essays.length : essays.filter(e => e.category === c).length}
            </button>
          ))}
        </div>
        <div className="cards">
          {shown.map(e => (
            <A key={e.slug} href={`/essays/${e.slug}`} className="card">
              {e.cover ? <img src={e.cover} alt="" loading="lazy" /> : <span className="card-blank sea" aria-hidden="true"><span className="seal" style={{ background: 'var(--paper)' }}>澳門</span></span>}
              <Stamp date={e.date} size={62} />
              <span className="card-body">
                <span className="card-cat">{e.category}</span>
                <span className="card-title">{e.title}</span>
                {e.subtitle && <span className="card-sub">{e.subtitle}</span>}
                <span className="card-meta">{formatDate(e.date).long} · {e.minutes} min</span>
              </span>
            </A>
          ))}
        </div>
      </div>
    </main>
  );
}
