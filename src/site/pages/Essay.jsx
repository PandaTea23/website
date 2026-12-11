import { useEffect } from 'react';
import A from '../Link.jsx';
import essays from '../data/essays.json';
import { formatDate } from '../plate.js';

export default function Essay({ slug }) {
  const i = essays.findIndex(e => e.slug === slug);
  const e = essays[i];
  useEffect(() => { document.title = e ? `${e.title} · Vincent Wu` : 'Essay not found · Vincent Wu'; }, [e]);
  if (!e) {
    return (
      <main className="reader">
        <h1 className="display">Not here</h1>
        <p>That essay isn't on this site. <A href="/essays">See all essays</A>.</p>
      </main>
    );
  }
  const newer = essays[i - 1], older = essays[i + 1];
  // Substack shows the cover as the first image; skip it here since it heads the page.
  const body = e.body[0]?.t === 'img' && e.cover ? e.body.slice(1) : e.body;
  const items = [];
  body.forEach((b, k) => {
    if (b.t === 'li') {
      const last = items[items.length - 1];
      if (last && last.t === 'ul') last.items.push(b.text); else items.push({ t: 'ul', items: [b.text], k });
    } else items.push({ ...b, k });
  });
  return (
    <main>
      <article className="reader">
        <A href="/essays" style={{ fontWeight: 700 }}>← All essays</A>
        <span className="eyebrow" style={{ color: 'var(--cobalt)' }}>{e.category}</span>
        <h1 className="display">{e.title}</h1>
        {e.subtitle && <p className="sub">{e.subtitle}</p>}
        <div className="meta">
          <span>{formatDate(e.date).long}</span><span>{e.minutes} min read</span>
          <a href={e.url} target="_blank" rel="noopener noreferrer">Read on Substack →</a>
        </div>
        {e.cover && <img src={e.cover} alt="" style={{ width: '100%', border: '2px solid var(--ink)', display: 'block' }} />}
        <div className="body">
          {items.map(b => {
            if (b.t === 'img') return <img key={b.k} src={b.src} alt="" loading="lazy" />;
            if (b.t === 'h') return <h2 key={b.k}>{b.text}</h2>;
            if (b.t === 'quote') return <blockquote key={b.k}>{b.text}</blockquote>;
            if (b.t === 'ul') return <ul key={b.k}>{b.items.map((t, j) => <li key={j}>{t}</li>)}</ul>;
            return <p key={b.k}>{b.text}</p>;
          })}
        </div>
        <div className="reader-foot">
          {older ? <A href={`/essays/${older.slug}`}>← {older.title}</A> : <span />}
          {newer ? <A href={`/essays/${newer.slug}`}>{newer.title} →</A> : <span />}
        </div>
        <a className="btn btn-red" style={{ alignSelf: 'flex-start' }} href="https://gtea23.substack.com/subscribe" target="_blank" rel="noopener noreferrer">Get the next one on Substack →</a>
      </article>
    </main>
  );
}
