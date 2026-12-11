import { useMemo, useState } from 'react';
import A from '../Link.jsx';
import { usePlate, METRICS, metricByKey, TIERS, tierOf, headline, ranked, flagSrc } from '../plate.js';

function initialStat() {
  const s = new URLSearchParams(window.location.search).get('stat');
  return metricByKey[s] ? s : 'health';
}

function Tag({ rank }) {
  const t = tierOf(rank);
  return <span className="tag" style={{ background: t.bg, color: t.fg }}>{t.t}</span>;
}

export default function Rankings() {
  const { data, error } = usePlate('summary.json');
  const [stat, setStat] = useState(initialStat);
  const [showAll, setShowAll] = useState(false);
  const m = metricByKey[stat];

  const pick = key => {
    setStat(key);
    const url = key === 'health' ? window.location.pathname : `${window.location.pathname}?stat=${key}`;
    window.history.replaceState({}, '', url);
  };

  const view = useMemo(() => {
    if (!data) return null;
    const list = ranked(data).sort((a, b) => a.rank[stat] - b.rank[stat]);
    const tiers = TIERS.map(t => ({ ...t, rows: list.filter(c => tierOf(c.rank[stat]) === t) }));
    return { list, tiers, head: headline(data, stat), unranked: data.countries.filter(c => !c.ranked) };
  }, [data, stat]);

  if (error) return <main className="wrap loading">Couldn't load the rankings. Refresh to try again.</main>;
  if (!view) return <main className="wrap loading">Loading the rankings…</main>;
  const { list, tiers, head, unranked } = view;
  const total = list.length;
  const rows = showAll ? list : list.slice(0, 10);

  return (
    <main>
      <section className="night" style={{ borderBottom: '2px solid var(--line)' }}>
        <div className="wrap pc-head">
          <div className="pc-head-text">
            <span className="eyebrow" style={{ color: 'var(--yellow)' }}>Plate Charts · Season 1 · December 2026</span>
            <h1 className="display">World cuisine power rankings</h1>
            <p>
              {data.totals.dishes.toLocaleString()} dishes from {data.totals.countries} countries, each scored for nutrition.
              {' '}{total} cuisines with at least {data.totals.minRanked} dishes are ranked. Pick a stat to re-seed the ladder.
            </p>
          </div>
          <div className="pc-callout">
            <span className="eyebrow" style={{ color: 'var(--yellow)' }}>The headline · {m.tab}</span>
            <b>{head.title}.</b>
            <span>{head.note}</span>
          </div>
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 32 }}>
        <div className="pc-tabs" role="group" aria-label="Rank by">
          {METRICS.map(x => (
            <button key={x.key} type="button" className="chip chip-dark" aria-pressed={stat === x.key} onClick={() => pick(x.key)}>{x.tab}</button>
          ))}
        </div>
      </div>

      <section className="wrap ladder" style={{ paddingTop: 0 }} aria-label={`Tier list: ${m.tab.toLowerCase()}`}>
        {tiers.map(t => (
          <div key={t.t} className="tier" style={{ borderColor: t.bg, background: t.t === 'S' ? '#1A2950' : 'var(--night-3)' }}>
            <div className="tier-letter" style={{ background: t.bg, color: t.fg }}>
              <b>{t.t}</b><span>{t.label}</span>
            </div>
            <div className="tier-body">
              {t.t === 'S' && t.rows.map(c => (
                <A key={c.iso3} href={`/plate-charts/${c.iso3}`} className="portrait">
                  <span className="pic"><img src={flagSrc(c.iso2)} alt="" /><span className="rk">#{c.rank[stat]}</span></span>
                  <span className="nm">{c.name}</span>
                  <span className="vl">{m.fmt(c.avg[stat])} {m.unit}</span>
                </A>
              ))}
              {t.t === 'A' && t.rows.map(c => (
                <A key={c.iso3} href={`/plate-charts/${c.iso3}`} className="mini" title={`#${c.rank[stat]} ${c.name}: ${m.fmt(c.avg[stat])} ${m.unit}`}>
                  <img src={flagSrc(c.iso2)} alt="" loading="lazy" />
                  <span>{c.name}</span>
                </A>
              ))}
              {t.t !== 'S' && t.t !== 'A' && t.rows.map(c => (
                <A key={c.iso3} href={`/plate-charts/${c.iso3}`} className="rchip">
                  {c.name} <em>{m.fmt(c.avg[stat])}</em>
                </A>
              ))}
            </div>
          </div>
        ))}
        <p className="pc-note">
          Not ranked (fewer than {data.totals.minRanked} dishes):{' '}
          {unranked.map((c, i) => (
            <span key={c.iso3}>{i > 0 && ', '}<A href={`/plate-charts/${c.iso3}`}>{c.name}</A></span>
          ))}.
        </p>
      </section>

      <section className="wrap pc-sect" aria-labelledby="standings">
        <div className="sect-head">
          <h2 id="standings" className="display">{showAll ? `All ${total}` : 'The top 10'}</h2>
          <span className="hint">Ranked by {m.label.toLowerCase()}{m.key === 'health' ? ' (higher is healthier)' : `, ${m.unit} per dish`}</span>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col" className="num">Rank</th>
                <th scope="col">Cuisine</th>
                <th scope="col">Tier</th>
                <th scope="col" className="num">{m.label}</th>
                <th scope="col">Signature dish</th>
                <th scope="col">Scouting note</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(c => (
                <tr key={c.iso3}>
                  <td className="num" style={{ fontFamily: 'var(--display)', fontSize: 24, color: 'var(--cream)' }}>{c.rank[stat]}</td>
                  <th scope="row">
                    <A href={`/plate-charts/${c.iso3}`} className="who">
                      <img src={flagSrc(c.iso2)} alt="" loading="lazy" />
                      <span><span className="n">{c.name}</span><small>{c.subregion || c.region} · {c.n} dishes</small></span>
                    </A>
                  </th>
                  <td><Tag rank={c.rank[stat]} /></td>
                  <td className="num" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{m.fmt(c.avg[stat])} <span style={{ fontWeight: 400, color: 'var(--nmuted)', fontSize: 13 }}>{m.unit}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{c.top?.[0]}</td>
                  <td style={{ fontSize: 14, lineHeight: 1.45, color: '#C9D1E0', minWidth: 280 }}>{c.blurb}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="chip chip-dark" style={{ alignSelf: 'flex-start' }} onClick={() => setShowAll(v => !v)} aria-expanded={showAll}>
          {showAll ? 'Show the top 10 only' : `Show all ${total}`}
        </button>
      </section>

      <section className="wrap method" aria-label="How it works">
        <div>
          <h3>The dishes</h3>
          <span>Up to 100 of each country's best-known dishes, no filler. Small countries get fewer. Nutrition is estimated per typical serving.</span>
        </div>
        <div>
          <h3>The health score</h3>
          <span>Each dish gets an A–E grade from the Nutri-Score 2023 formula, per 100 g: points off for calories, sugar, saturated fat and salt, back for protein, fiber, fruit and vegetables. The 0–100 score maps the same points.</span>
        </div>
        <div>
          <h3>The tiers</h3>
          <span>S is the top 10, A is #11–40, B is #41–90, C is #91–140, D is the rest. Every stat re-seeds the ladder. Estimates compiled with Claude, not lab results. Flags from flag-icons.</span>
        </div>
      </section>
    </main>
  );
}
