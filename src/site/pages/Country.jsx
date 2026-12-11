import { useEffect, useMemo, useState } from 'react';
import A from '../Link.jsx';
import { usePlate, METRICS, tierOf, ranked, flagSrc, scouting, nearest, rankPhrase, GRADE, MACRO } from '../plate.js';

const COURSE = { main: 'Main', soup: 'Soup', snack: 'Snack', side: 'Side', dessert: 'Dessert', bread: 'Bread', breakfast: 'Breakfast', salad: 'Salad', drink: 'Drink', street: 'Street food' };
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : '');

function Grade({ g }) {
  const c = GRADE[g] || GRADE.C;
  return <span className="grade" style={{ background: c.bg, color: c.fg }} title={`Health grade ${g}`}>{g}</span>;
}

function Macro({ d }) {
  const total = d.p + d.fat + d.c || 1;
  return (
    <div className="macro" role="img" aria-label={`Protein ${d.p} g, fat ${d.fat} g, carbs ${d.c} g`}>
      <span style={{ width: `${(d.p / total) * 100}%`, background: MACRO.p }} />
      <span style={{ width: `${(d.fat / total) * 100}%`, background: MACRO.fat }} />
      <span style={{ width: `${(d.c / total) * 100}%`, background: MACRO.c }} />
    </div>
  );
}

export default function Country({ iso3 }) {
  const summary = usePlate('summary.json');
  const meta = summary.data?.countries.find(c => c.iso3 === iso3);
  const detail = usePlate(meta ? `c/${iso3}.json` : null);
  const [allDishes, setAllDishes] = useState(false);
  useEffect(() => { setAllDishes(false); }, [iso3]);
  useEffect(() => {
    if (meta) document.title = `${meta.name}: scouting report · Plate Charts`;
    else if (summary.data) document.title = 'Not found · Plate Charts';
  }, [meta, summary.data]);

  const view = useMemo(() => {
    if (!summary.data || !meta || !detail.data) return null;
    const total = ranked(summary.data).length;
    const dishes = detail.data.dishes;
    if (!meta.ranked) return { total, dishes };
    const scout = scouting(meta, dishes, total);
    const core = (meta.top || []).map(n => dishes.find(d => d.name === n)).filter(Boolean).slice(0, 3);
    return { total, dishes, scout, core, near: nearest(summary.data, iso3), hot: new Set(scout.weaknesses.map(w => w.key)) };
  }, [summary.data, meta, detail.data, iso3]);

  if (summary.error || detail.error) return <main className="wrap loading">Couldn't load this country. Refresh to try again.</main>;
  if (summary.data && !meta) {
    return (
      <main className="wrap notfound">
        <h1 className="display" style={{ color: 'var(--cream)' }}>No such country</h1>
        <p>Nothing filed under "{iso3}". <A href="/plate-charts">Back to the power rankings</A>.</p>
      </main>
    );
  }
  if (!view) return <main className="wrap loading">Loading the scouting report…</main>;

  const { total, dishes } = view;
  const r = meta.rank, a = meta.avg;
  const tier = meta.ranked ? tierOf(r.health) : null;
  const ringColor = tier ? tier.bg : 'var(--line)';
  const g = meta.grades;
  const gTotal = Object.values(g).reduce((x, y) => x + y, 0) || 1;
  const list = allDishes ? dishes : dishes.slice(0, 10);

  return (
    <main>
      <section className="night" style={{ borderBottom: '2px solid var(--line)' }}>
        <div className="wrap cty-head">
          <A href="/plate-charts" style={{ fontWeight: 700, alignSelf: 'flex-start' }}>← Power rankings</A>
          <div className="cty-row">
            <span className="cty-flag" style={{ borderColor: ringColor }}>
              <img src={flagSrc(meta.iso2)} alt={`Flag of ${meta.name}`} />
              {tier && <b style={{ background: tier.bg, color: tier.fg }} aria-label={`${tier.t} tier`}>{tier.t}</b>}
            </span>
            <div className="cty-title">
              <span className="eyebrow" style={{ color: 'var(--yellow)' }}>Scouting report · {meta.subregion || meta.region} · {meta.n} dishes</span>
              <h1 className="display">{meta.name}</h1>
              {meta.blurb && <p>{meta.blurb}</p>}
            </div>
            <div className="cty-score" style={{ borderColor: ringColor }}>
              <span className="eyebrow" style={{ color: 'var(--nmuted)' }}>Health score</span>
              <b>{Math.round(a.health)}<small> / 100</small></b>
              <span style={{ fontSize: 15, color: 'var(--cream)', fontWeight: 600 }}>
                {meta.ranked ? `#${r.health} of ${total} · ${tier.t} tier` : `Not ranked: fewer than ${summary.data.totals.minRanked} dishes`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {meta.ranked && (
        <div className="wrap cty-grid">
          <section aria-labelledby="stats" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="sect-head" style={{ marginBottom: 8 }}>
              <h2 id="stats" className="display" style={{ fontSize: 40, color: 'var(--cream)' }}>Stat ladder</h2>
              <span style={{ fontSize: 13, color: 'var(--nmuted)' }}>Average per dish. Left end = most of anyone, right end = least.</span>
            </div>
            {METRICS.map(m => {
              const hot = view.hot.has(m.key);
              return (
                <div key={m.key} className="statrow">
                  <span className="l">{m.label}</span>
                  <span className="v">{m.fmt(a[m.key])} <span style={{ color: 'var(--nmuted)', fontSize: 13 }}>{m.unit}</span></span>
                  <span className="track" aria-hidden="true"><i className={hot ? 'hot' : undefined} style={{ left: `${((r[m.key] - 1) / (total - 1)) * 100}%` }} /></span>
                  <span className={hot ? 'p hot' : 'p'}>{m.key === 'health' ? `#${r.health} of ${total}` : rankPhrase(m, r[m.key], total)}</span>
                </div>
              );
            })}
          </section>
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="box" style={{ borderColor: '#2F7D4F' }}>
              <h3 style={{ color: '#7FD69E' }}>Strengths</h3>
              {view.scout.strengths.length ? view.scout.strengths.map(s => <p key={s.title}><strong>{s.title}</strong> {s.text}</p>) : <p>Middle of the pack on every stat.</p>}
            </div>
            <div className="box" style={{ borderColor: '#9C3B2E' }}>
              <h3 style={{ color: '#FFB4A6' }}>Weaknesses</h3>
              {view.scout.weaknesses.length ? view.scout.weaknesses.map(s => <p key={s.title}><strong>{s.title}</strong> {s.text}</p>) : <p>Nothing stands out. Rare.</p>}
            </div>
            <div className="box">
              <h3 style={{ color: 'var(--nmuted)' }}>Grade spread</h3>
              <div className="gbar" role="img" aria-label={Object.entries(g).map(([k, v]) => `${v} ${k}`).join(', ')}>
                {Object.entries(g).filter(([, v]) => v > 0).map(([k, v]) => <span key={k} style={{ width: `${(v / gTotal) * 100}%`, background: GRADE[k].bg }} />)}
              </div>
              <div className="glegend">
                {Object.entries(g).map(([k, v]) => <span key={k}><Grade g={k} /> {v}</span>)}
              </div>
            </div>
          </aside>
        </div>
      )}

      {meta.ranked && view.core.length > 0 && (
        <section className="wrap pc-sect" aria-labelledby="core">
          <div className="sect-head">
            <h2 id="core" className="display">Core build</h2>
            <div className="legend">
              <span><i style={{ background: MACRO.p }} />Protein</span>
              <span><i style={{ background: MACRO.fat }} />Fat</span>
              <span><i style={{ background: MACRO.c }} />Carbs</span>
            </div>
          </div>
          <div className="core">
            {view.core.map(d => (
              <div key={d.name}>
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <span className="eyebrow" style={{ color: 'var(--nmuted)', fontSize: 12 }}>#{d.r} · {COURSE[d.course] || cap(d.course)}</span>
                  <Grade g={d.grade} />
                </span>
                <span className="nm">{d.name}</span>
                <span className="ds">{cap(d.desc)}.</span>
                <Macro d={d} />
                <span style={{ fontSize: 14, color: 'var(--ntext)', fontVariantNumeric: 'tabular-nums' }}>
                  {d.kcal} kcal · {d.p} g protein · {d.fat} g fat · {d.c} g carbs · {d.na.toLocaleString()} mg salt
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap pc-sect" aria-labelledby="dishes">
        <div className="sect-head">
          <h2 id="dishes" className="display">{allDishes || dishes.length <= 10 ? `All ${dishes.length} dishes` : 'Top 10 dishes'}</h2>
          <span className="hint">Per typical serving. Order is how well known each dish is.</span>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col" className="num">#</th>
                <th scope="col">Dish</th>
                <th scope="col">Course</th>
                <th scope="col" className="num">Kcal</th>
                <th scope="col" className="num">Protein</th>
                <th scope="col" className="num">Fat</th>
                <th scope="col" className="num">Carbs</th>
                <th scope="col" className="num">Salt</th>
                <th scope="col">Grade</th>
              </tr>
            </thead>
            <tbody>
              {list.map(d => (
                <tr key={d.r}>
                  <td className="num" style={{ color: 'var(--nmuted)' }}>{d.r}</td>
                  <th scope="row" style={{ minWidth: 220 }}>
                    <span style={{ display: 'block', color: 'var(--cream)' }}>{d.name}</span>
                    <small style={{ display: 'block', fontWeight: 400, fontSize: 13, color: 'var(--nmuted)', lineHeight: 1.4 }}>{cap(d.desc)}</small>
                  </th>
                  <td>{COURSE[d.course] || cap(d.course)}</td>
                  <td className="num">{d.kcal}</td>
                  <td className="num">{d.p} g</td>
                  <td className="num">{d.fat} g</td>
                  <td className="num">{d.c} g</td>
                  <td className="num">{d.na.toLocaleString()} mg</td>
                  <td><Grade g={d.grade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {dishes.length > 10 && (
          <button type="button" className="chip chip-dark" style={{ alignSelf: 'flex-start' }} onClick={() => setAllDishes(v => !v)} aria-expanded={allDishes}>
            {allDishes ? 'Show the top 10 only' : `Show all ${dishes.length}`}
          </button>
        )}
      </section>

      {meta.ranked && (
        <section className="wrap pc-sect" style={{ paddingBottom: 72 }} aria-labelledby="near">
          <div className="sect-head">
            <h2 id="near" className="display">Closest matchups</h2>
            <span className="hint">The cuisines whose nine stats sit nearest to {meta.name}'s.</span>
          </div>
          <div className="match">
            {view.near.map(c => {
              const t = tierOf(c.rank.health);
              return (
                <A key={c.iso3} href={`/plate-charts/${c.iso3}`}>
                  <img src={flagSrc(c.iso2)} alt="" />
                  <span className="t"><b>{c.name}</b><span>#{c.rank.health} · {Math.round(c.avg.health)} / 100 · {c.top?.[0]}</span></span>
                  <span className="tag" style={{ background: t.bg, color: t.fg }}>{t.t}</span>
                </A>
              );
            })}
          </div>
        </section>
      )}
      {!meta.ranked && <div style={{ height: 48 }} />}
    </main>
  );
}
