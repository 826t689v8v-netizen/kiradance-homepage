// 소식: 네이버 블로그 RSS에서 '공지' 카테고리 글만 골라 JSON으로(serve.py의 build()와 같은 규칙). Vercel이 10분 캐시.
const RSS = 'https://rss.blog.naver.com/kiradance-.xml';
const LABEL = { '공지': 'Notice', '오디션 공지': 'Audition' };
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

const unent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const tag = (it, t) => { const m = it.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)); return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '') : ''; };
const clean = s => unent(unent(s || '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function build(xml, limit = 6) {
  const out = [];
  for (const it of xml.match(/<item>[\s\S]*?<\/item>/g) || []) {
    const cat = clean(tag(it, 'category'));
    if (!cat.includes('공지')) continue;
    const title = clean(tag(it, 'title')).replace(/^\s*(\[[^\]]*\]\s*)?(평촌댄스학원\s*키라댄스\s*\|?\s*)?/, '');
    const [head, ...rest] = title.replace(/｜/g, ' | ').split(' | ');
    const sub = rest.join(' | ').trim();
    const d = tag(it, 'pubDate').match(/(\d{1,2}) (\w{3}) (\d{4})/);
    const date = d ? `${d[3]}.${String(MON[d[2]]).padStart(2, '0')}.${d[1].padStart(2, '0')}` : '';
    const desc = clean(tag(it, 'description'));
    out.push({ label: LABEL[cat] || cat, title: head.trim(),
      desc: `${date} · ` + (sub || desc.slice(0, 80) + (desc.length > 80 ? '…' : '')),
      link: clean(tag(it, 'link')).split('?')[0] });
    if (out.length === limit) break;
  }
  return out;
}

module.exports = async (req, res) => {
  try {
    const xml = await (await fetch(RSS, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=86400');
    res.json(build(xml));
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=60');
    res.json([]); // 못 받으면 빈 목록 → 화면은 HTML에 적힌 목록을 그대로 둔다
  }
};
module.exports.build = build;
