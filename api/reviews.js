// 후기: 네이버 플레이스 방문자 리뷰 최신 3개. serve.py의 build_reviews()와 같은 규칙.
// 강사 실명→활동명 표는 공개 저장소에 두지 않고 Vercel 환경변수 NAMES_JSON에 둔다. 없으면 실명이 새지 않게 빈 목록.
const PLACE = 'https://m.place.naver.com/place/1716925460/review/visitor';

function build(page, names, limit = 3) {
  const m = page.match(/window\.__APOLLO_STATE__\s*=\s*(\{.*?\});\s*\n/s);
  const out = [];
  for (const [k, v] of Object.entries(m ? JSON.parse(m[1]) : {})) {
    let body = k.startsWith('VisitorReview:') ? (v.body || '').trim() : '';
    if (!body || v.status !== 'ACTIVE') continue;
    for (const [real, stage] of Object.entries(names)) body = body.split(real).join(stage);
    const media = (v.media || [{}])[0] || {};
    const thumb = (media.thumbnail || '').split('?')[0];
    out.push({ date: (v.representativeVisitDateTime || '').slice(0, 10).replace(/-/g, '.'), body, id: v.id || '',
      thumb: thumb && thumb + '?type=w1500_60_sharpen', video: media.type === 'video' });
  }
  out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return out.slice(0, limit);
}

module.exports = async (req, res) => {
  try {
    const names = JSON.parse(process.env.NAMES_JSON || 'null');
    if (!names) throw new Error('NAMES_JSON 없음');
    const page = await (await fetch(PLACE, { headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)' } })).text();
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
    res.json(build(page, names));
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=60');
    res.json([]); // 못 받으면 HTML에 적힌 후기 카드 유지
  }
};
module.exports.build = build;
