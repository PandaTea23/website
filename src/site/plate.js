import { useEffect, useState } from 'react';

// ---- data loading (public/plate, copied in by scripts/sync-plate-charts.mjs) ----
const cache = new Map();
export function loadJSON(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(`/plate/${path}`).then(r => {
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return r.json();
    }).catch(err => { cache.delete(path); throw err; }));
  }
  return cache.get(path);
}
export function usePlate(path) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    if (!path) return undefined;
    let live = true;
    setState({ data: null, error: null });
    loadJSON(path).then(data => live && setState({ data, error: null }), error => live && setState({ data: null, error }));
    return () => { live = false; };
  }, [path]);
  return state;
}
export const flagSrc = iso2 => `/plate/flags/${iso2.toLowerCase()}.svg`;

// ---- metrics: every rank in summary.json counts down from "most" ----
export const METRICS = [
  { key: 'health', tab: 'Healthiest', label: 'Health score', unit: '/ 100', most: 'healthiest', least: 'least healthy', fmt: v => Math.round(v) },
  { key: 'protein', tab: 'Most protein', label: 'Protein', unit: 'g', most: 'most protein', least: 'least protein', fmt: v => v.toFixed(1) },
  { key: 'fiber', tab: 'Most fiber', label: 'Fiber', unit: 'g', most: 'most fiber', least: 'least fiber', fmt: v => v.toFixed(1) },
  { key: 'plant', tab: 'Most plant-based', label: 'Plant-based', unit: '% of dishes', most: 'most plant-based', least: 'least plant-based', fmt: v => Math.round(v) },
  { key: 'kcal', tab: 'Most calories', label: 'Calories', unit: 'kcal', most: 'most calories', least: 'fewest calories', fmt: v => Math.round(v) },
  { key: 'fat', tab: 'Most fat', label: 'Fat', unit: 'g', most: 'most fat', least: 'least fat', fmt: v => v.toFixed(1) },
  { key: 'carbs', tab: 'Most carbs', label: 'Carbs', unit: 'g', most: 'most carbs', least: 'fewest carbs', fmt: v => v.toFixed(1) },
  { key: 'sugar', tab: 'Sweetest', label: 'Sugar', unit: 'g', most: 'sweetest', least: 'least sweet', fmt: v => v.toFixed(1) },
  { key: 'sodium', tab: 'Saltiest', label: 'Salt', unit: 'mg', most: 'saltiest', least: 'least salty', fmt: v => Math.round(v).toLocaleString() },
];
export const metricByKey = Object.fromEntries(METRICS.map(m => [m.key, m]));

// ---- tiers by rank ----
export const TIERS = [
  { t: 'S', max: 10, label: 'Top 10', bg: '#F4C542', fg: '#121D38' },
  { t: 'A', max: 40, label: '#11–40', bg: '#CFA95A', fg: '#121D38' },
  { t: 'B', max: 90, label: '#41–90', bg: '#A3946F', fg: '#121D38' },
  { t: 'C', max: 140, label: '#91–140', bg: '#7E7D7A', fg: '#FFFFFF' },
  { t: 'D', max: Infinity, label: '#141 and below', bg: '#5E6577', fg: '#FFFFFF' },
];
export const tierOf = rank => TIERS.find(x => rank <= x.max);

export const GRADE = {
  A: { bg: '#038141', fg: '#FFFFFF' }, B: { bg: '#85BB2F', fg: '#121D38' }, C: { bg: '#FECB02', fg: '#121D38' },
  D: { bg: '#EE8100', fg: '#121D38' }, E: { bg: '#E63E11', fg: '#FFFFFF' },
};
export const MACRO = { p: '#EC4647', fat: '#F2A600', c: '#257DE0' };

// "7th saltiest" or "6th least plant-based", whichever end is closer.
export function rankPhrase(m, rank, total) {
  return rank <= (total + 1) / 2 ? `${ordinal(rank)} ${m.most}` : `${ordinal(total + 1 - rank)} ${m.least}`;
}

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
const ADJ = { Africa: 'African', Asia: 'Asian', Europe: 'European', Americas: 'from the Americas', Oceania: 'from Oceania' };
export function regionPhrase(region) { return ADJ[region] || `from ${region}`; }

export function ranked(summary) { return summary.countries.filter(c => c.ranked); }

export function headline(summary, key) {
  const list = ranked(summary).sort((a, b) => a.rank[key] - b.rank[key]);
  const top = list.slice(0, 10);
  const counts = {};
  top.forEach(c => { counts[c.region] = (counts[c.region] || 0) + 1; });
  const [region, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const m = metricByKey[key];
  const title = n === 10 ? `All 10 S-tier cuisines are ${regionPhrase(region)}`
    : n >= 6 ? `${n} of the 10 S-tier cuisines are ${regionPhrase(region)}`
      : `${list[0].name} is #1`;
  const last = list[list.length - 1];
  return { title, first: list[0], last, note: `${list[0].name} leads at ${m.fmt(list[0].avg[key])} ${m.unit}. ${last.name} comes last.` };
}

// Cuisines whose nine averages sit closest to this one's (z-scores).
export function nearest(summary, iso3, n = 4) {
  const list = ranked(summary);
  const keys = METRICS.map(m => m.key);
  const stats = keys.map(k => {
    const v = list.map(c => c.avg[k]);
    const mean = v.reduce((a, b) => a + b, 0) / v.length;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length) || 1;
    return [mean, sd];
  });
  const z = c => keys.map((k, i) => (c.avg[k] - stats[i][0]) / stats[i][1]);
  const me = summary.countries.find(c => c.iso3 === iso3);
  const mz = z(me);
  return list.filter(c => c.iso3 !== iso3)
    .map(c => ({ c, d: Math.hypot(...z(c).map((v, i) => v - mz[i])) }))
    .sort((a, b) => a.d - b.d).slice(0, n).map(x => x.c);
}

// Strengths and weaknesses, picked by how far each rank sits from the middle.
export function scouting(country, dishes, total) {
  const r = country.rank, a = country.avg;
  const low = k => total + 1 - r[k]; // 1 = the least of anyone
  const S = [], W = [];
  const top = (k, cut = 45) => r[k] <= cut;
  const bottom = (k, cut = 45) => low(k) <= cut;
  if (bottom('satfat')) S.push([low('satfat'), 'Lean.', `${a.satfat} g of saturated fat a dish, ${ordinal(low('satfat'))} lowest.`, 'satfat']);
  if (bottom('sodium')) S.push([low('sodium'), 'Easy on salt.', `${Math.round(a.sodium)} mg a dish, ${ordinal(low('sodium'))} least salty.`, 'sodium']);
  if (top('fiber')) S.push([r.fiber, 'Fiber-rich.', `${a.fiber} g a dish, ${ordinal(r.fiber)} most.`, 'fiber']);
  if (top('plant')) S.push([r.plant, 'Plant-forward.', `${a.plant}% of dishes are vegetarian or vegan, ${ordinal(r.plant)} most.`, 'plant']);
  if (top('protein')) S.push([r.protein, 'Protein-heavy.', `${a.protein} g a dish, ${ordinal(r.protein)} most.`, 'protein']);
  if (bottom('sugar')) S.push([low('sugar'), 'Not sweet.', `${a.sugar} g of sugar a dish, ${ordinal(low('sugar'))} lowest.`, 'sugar']);
  if (bottom('kcal')) S.push([low('kcal'), 'Light.', `${a.kcal} kcal a dish, ${ordinal(low('kcal'))} lightest.`, 'kcal']);
  if (top('sodium')) W.push([r.sodium, 'Salt.', `${ordinal(r.sodium)} saltiest in the world, ${Math.round(a.sodium).toLocaleString()} mg a dish.`, 'sodium']);
  if (top('sugar')) W.push([r.sugar, 'Sweet tooth.', `${a.sugar} g of sugar a dish, ${ordinal(r.sugar)} most.`, 'sugar']);
  if (top('satfat')) W.push([r.satfat, 'Rich.', `${a.satfat} g of saturated fat a dish, ${ordinal(r.satfat)} most.`, 'satfat']);
  if (top('kcal')) W.push([r.kcal, 'Heavy.', `${a.kcal} kcal a dish, ${ordinal(r.kcal)} most.`, 'kcal']);
  if (bottom('fiber')) W.push([low('fiber'), 'Low fiber.', `${a.fiber} g a dish, ${ordinal(low('fiber'))} lowest.`, 'fiber']);
  if (bottom('plant')) W.push([low('plant'), 'Few veggie plates.', `${a.plant}% plant-based, ${ordinal(low('plant'))} lowest.`, 'plant']);
  const best = dishes.filter(d => d.grade === 'A').sort((x, y) => y.p - x.p)[0];
  if (best) S.push([46, `${best.name} is an A.`, `${best.kcal} kcal and ${best.p} g of protein.`, null]);
  const salty = [...dishes].sort((x, y) => y.na - x.na)[0];
  if (salty && salty.na >= 2000 && top('sodium')) {
    const w = W.find(x => x[1] === 'Salt.');
    w[2] += ` One ${salty.name.toLowerCase()}: ${salty.na.toLocaleString()} mg.`;
  }
  const pick = arr => arr.sort((x, y) => x[0] - y[0]).slice(0, 3).map(([, title, text, key]) => ({ title, text, key }));
  return { strengths: pick(S), weaknesses: pick(W) };
}

export function formatDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return {
    day: d.toLocaleDateString('en-US', { day: '2-digit' }),
    mon: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    year: d.getFullYear(),
    long: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  };
}
