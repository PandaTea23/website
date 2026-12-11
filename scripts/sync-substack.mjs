// Pulls every post from the Substack (gtea23.substack.com) into src/site/data/essays.json,
// so the Essays pages can show them. Run it after publishing a new post:
//   node scripts/sync-substack.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = 'https://gtea23.substack.com';
const OUT = path.join(root, 'src/site/data/essays.json');
const headers = { 'User-Agent': 'Mozilla/5.0 (personal site sync)' };

// Categories are hand-picked; a new post with no entry lands in "Life".
const CATEGORY = {
  'food-review-milli-by-metric': 'Reviews', 'food-review-apolonia': 'Reviews', 'food-review-kasama': 'Reviews',
  'food-review-oliang': 'Reviews', 'catfished-at-purple-pig': 'Reviews', 'the-macncheese-danish-that-got-away': 'Reviews',
  'restaurant-takes-dont-order-things': 'Restaurant takes', 'restaurants-taking-a-risk': 'Restaurant takes',
  'defacto-first-date-dinner': 'Restaurant takes', 'gatekept-third-spaces': 'Restaurant takes',
  'what-do-these-sandwiches-look-like': 'Restaurant takes', 'whats-for-lunch': 'Restaurant takes',
  'why-are-there-fries-in-my-satay-beef': 'Food & home', 'food-comfort-but-why': 'Food & home',
  'how-do-you-like-the-food': 'Food & home', 'writing-made-me-actually-taste-my': 'Food & home', '10-miles-for-a-pastry': 'Food & home',
  'food-startups-how-did-i-end-up-here': 'Life', 'lost-at-sea': 'Life', 'i-found-an-island': 'Life', 'postmortem-startup-f26': 'Life',
};

const decode = (s) => s
  .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/[ \t]+/g, ' ').trim();

// Substack HTML -> a flat list of blocks the site renders itself (no raw HTML on the page).
function blocks(html) {
  const out = [];
  const re = /<(p|h[1-4]|blockquote|li)\b[^>]*>([\s\S]*?)<\/\1>|<img\b[^>]*?src="([^"]+)"[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    if (m[3]) {
      if (!out.length || out[out.length - 1].src !== m[3]) out.push({ t: 'img', src: m[3] });
      continue;
    }
    const tag = m[1].toLowerCase();
    if (tag === 'blockquote') { const text = decode(m[2]); if (text) out.push({ t: 'quote', text }); continue; }
    if (/<img\b/i.test(m[2])) continue; // image paragraphs are picked up by the img branch
    const text = decode(m[2]);
    if (!text) continue;
    if (/^subscribe|^share$|^leave a comment/i.test(text)) continue;
    out.push({ t: tag.startsWith('h') ? 'h' : tag === 'li' ? 'li' : 'p', text });
  }
  // A blockquote's own <p> children were matched too: drop paragraphs repeated right after a quote.
  return out.filter((b, i) => !(b.t === 'p' && out[i - 1]?.t === 'quote' && out[i - 1].text.includes(b.text)));
}

async function json(url) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

const list = [];
let cursor = null;
do {
  const page = await json(`${PUB}/api/v1/archive?sort=new${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
  const posts = Array.isArray(page) ? page : page.posts;
  list.push(...posts);
  cursor = posts.length && !Array.isArray(page) ? page.nextCursor : null;
} while (cursor);

const essays = [];
for (const p of list) {
  if (p.audience && p.audience !== 'everyone') continue;
  const full = await json(`${PUB}/api/v1/posts/${p.slug}`);
  essays.push({
    slug: p.slug,
    title: p.title.trim(),
    subtitle: (p.subtitle || '').trim(),
    date: p.post_date.slice(0, 10),
    cover: p.cover_image || null,
    minutes: Math.max(1, Math.ceil((p.wordcount || 200) / 230)),
    category: CATEGORY[p.slug] || 'Life',
    url: p.canonical_url,
    body: blocks(full.body_html || ''),
  });
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(essays, null, 1));
console.log(`Saved ${essays.length} essays to ${path.relative(root, OUT)}`);
