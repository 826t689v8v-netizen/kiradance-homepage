// 수업 영상: 유튜브 채널 RSS에서 최신 가로 영상 4개(쇼츠 제외). serve.py의 build_videos()와 같은 규칙.
const YT = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCp_8tQrOXxrn096f-KtW-vA'; // @KIRADANCE-
const unent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function build(xml, limit = 4) {
  const out = [];
  for (const e of xml.match(/<entry>[\s\S]*?<\/entry>/g) || []) {
    const link = (e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
    if (link.includes('/shorts/')) continue; // 쇼츠는 가로 영상과 같은 내용이라 뺀다
    const raw = unent((e.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const title = raw.replace(/^\s*\[[^\]]*학원[^\]]*\]\s*/, '').replace(/#\S+/g, '').trim();
    const vid = (e.match(/<yt:videoId>([^<]+)/) || [])[1] || '';
    const date = ((e.match(/<published>([^<]+)/) || [])[1] || '').slice(0, 10).replace(/-/g, '.');
    out.push({ title, link: unent(link), thumb: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`, date });
    if (out.length === limit) break;
  }
  return out;
}

module.exports = async (req, res) => {
  try {
    const xml = await (await fetch(YT)).text();
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=86400');
    res.json(build(xml));
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=60');
    res.json([]); // 못 받으면 HTML 목록 유지
  }
};
module.exports.build = build;
