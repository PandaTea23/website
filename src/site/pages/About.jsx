import { useEffect, useState } from 'react';
import A from '../Link.jsx';
import essays from '../data/essays.json';

const PHOTO = essays.find(e => e.slug === 'writing-made-me-actually-taste-my')?.cover;

export default function About() {
  const [spotCount, setSpotCount] = useState(null);
  useEffect(() => {
    fetch('/api/spots').then(r => (r.ok ? r.json() : null)).then(d => Array.isArray(d) && setSpotCount(d.length), () => {});
  }, []);
  return (
    <main className="sea">
      <div className="wrap about">
        {PHOTO && (
          <figure className="polaroid">
            <img src={PHOTO} alt="Vincent crouched outside Bad Butter in Chicago with a box of pastries" />
            <figcaption>Outside Bad Butter, Chicago. Rated 9.5.</figcaption>
          </figure>
        )}
        <div className="about-card">
          <span className="street">Ruínas de São Paulo · 大三巴</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h1 className="display">Vincent Wu</h1>
            <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--cobalt)' }}>Growth &amp; Product · San Francisco</span>
          </div>
          <div className="bio">
            <p>
              I'm Vincent. I was born in the US and spent a lot of my younger years in Macau. Growing up, there was always hot
              food waiting when I got home, and I've been chasing that feeling ever since.
            </p>
            <p>
              I work in startups, write about food, and build tools to find it. The Ledger is my shortlist of Chicago spots
              worth the trip. The essays are where I think out loud about food, culture and everything in between.
            </p>
            <p>
              Most recently I built <A href="/plate-charts">Plate Charts</A>: 8,318 dishes from 196 countries, each scored for
              nutrition, to settle which cuisine eats healthiest. It isn't the one with the pastries.
            </p>
          </div>
          <hr />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="eyebrow" style={{ color: 'var(--red)' }}>Currently</span>
            <ul>
              <li><span>Growth at Haladir, in San Francisco</span></li>
              <li><span>Ranking the world's food on <A href="/plate-charts">Plate Charts</A></span></li>
              <li><span>Writing food essays on <A href="/essays">Substack</A>, {essays.length} so far</span></li>
              <li><span>Keeping <A href="/ledger">the Ledger</A>{spotCount ? `: ${spotCount} Chicago spots` : ''}</span></li>
            </ul>
          </div>
          <hr />
          <blockquote>"Food brings people together, and allows us to share our life experiences in a single bite."</blockquote>
          <hr />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="eyebrow" style={{ color: 'var(--red)' }}>Get in touch</span>
            <div style={{ display: 'flex', gap: '10px 24px', flexWrap: 'wrap', fontSize: 17, fontWeight: 600 }}>
              <a href="mailto:1104vincentwu@gmail.com">1104vincentwu@gmail.com</a>
              <a href="https://linkedin.com/in/vinwu1" target="_blank" rel="noopener noreferrer">LinkedIn →</a>
              <a href="https://gtea23.substack.com" target="_blank" rel="noopener noreferrer">Substack →</a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
