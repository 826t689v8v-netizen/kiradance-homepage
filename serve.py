"""키라댄스 홈페이지 로컬 서버.

정적 파일을 그대로 보여 주고, /news.json 은 네이버 블로그 RSS에서
'공지'가 들어간 카테고리 글만 골라 만든다(10분마다 새로 받음).
/videos.json 은 유튜브 채널 최신 가로 영상 4개(쇼츠 제외).
/reviews.json 은 네이버 플레이스 방문자 리뷰 최신 3개(강사 실명은 활동명으로 바꿈).
python3 serve.py --update  → 두 json 만 새로 쓰고 끝냄(배포 서버의 cron용).
"""
import functools, html, http.client, http.server, json, os, re, sys, time, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

HERE = os.path.dirname(os.path.abspath(__file__))
NEWS = os.path.join(HERE, 'news.json')
RSS = 'https://rss.blog.naver.com/kiradance-.xml'
TTL = 600
LABEL = {'공지': 'Notice', '오디션 공지': 'Audition'}
REVIEWS = os.path.join(HERE, 'reviews.json')
PLACE = 'https://m.place.naver.com/place/1716925460/review/visitor'
# 강사 실명은 홈페이지에 내지 않는다 → 활동명으로
NAMES_FILE = os.path.join(HERE, 'names.json')  # 실명→활동명 표. 저장소에 올리지 않는다(.gitignore)
NAMES = json.load(open(NAMES_FILE, encoding='utf-8')) if os.path.exists(NAMES_FILE) else {}


def clean(s):
    s = re.sub(r'<[^>]+>', ' ', html.unescape(s or ''))
    return re.sub(r'\s+', ' ', s).strip()


def build(xml_bytes, limit=6):
    out = []
    for it in ET.fromstring(xml_bytes).iter('item'):
        cat = (it.findtext('category') or '').strip()
        if '공지' not in cat:
            continue
        title = re.sub(r'^\s*(\[[^\]]*\]\s*)?(평촌댄스학원\s*키라댄스\s*\|?\s*)?', '', clean(it.findtext('title')))
        head, _, sub = title.replace('｜', ' | ').partition(' | ')
        head, sub = head.strip(), sub.strip()
        d = parsedate_to_datetime(it.findtext('pubDate'))
        desc = clean(it.findtext('description'))
        out.append({
            'label': LABEL.get(cat, cat),
            'title': head,
            'desc': f"{d:%Y.%m.%d} · " + (sub or (desc[:80] + ('…' if len(desc) > 80 else ''))),
            'link': (it.findtext('link') or '').split('?')[0],
        })
        if len(out) == limit:
            break
    return out


def build_reviews(page, limit=3):
    m = re.search(r'window\.__APOLLO_STATE__\s*=\s*(\{.*?\});\s*\n', page, re.S)
    out = []
    for k, v in json.loads(m.group(1)).items() if m else []:
        body = (v.get('body') or '').strip() if k.startswith('VisitorReview:') else ''
        if not body or v.get('status') != 'ACTIVE':
            continue
        for real, stage in NAMES.items():
            body = body.replace(real, stage)
        when = (v.get('representativeVisitDateTime') or '')[:10].replace('-', '.')
        media = (v.get('media') or [{}])[0]
        out.append({'date': when, 'body': body, 'id': v.get('id', ''),
                    'thumb': (media.get('thumbnail') or '').split('?')[0], 'video': media.get('type') == 'video'})
    out.sort(key=lambda r: r['date'], reverse=True)
    return out[:limit]


def fetch(url, ua='Mozilla/5.0'):
    req = urllib.request.Request(url, headers={'User-Agent': ua})
    for i in range(3):  # 네이버가 가끔 중간에 끊겨서 다시 받음
        try:
            return urllib.request.urlopen(req, timeout=10).read()
        except http.client.IncompleteRead:
            if i == 2:
                raise


def save(path, items):
    if items:  # 비어 있으면 예전 파일을 그대로 둔다
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(items, f, ensure_ascii=False, indent=1)


def update_news():
    save(NEWS, build(fetch(RSS)))


def update_reviews():
    items = build_reviews(fetch(PLACE, 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)').decode('utf-8'))
    os.makedirs(os.path.join(HERE, 'img', 'reviews'), exist_ok=True)
    for n, r in enumerate(items, 1):  # 네이버 사진은 다른 사이트에서 바로 못 띄울 수 있어 내려받아 둠(r1~r3 덮어쓰기)
        url, r['thumb'] = r.pop('thumb'), ''
        if url:
            try:
                with open(os.path.join(HERE, 'img', 'reviews', f'r{n}.jpg'), 'wb') as f:
                    f.write(fetch(url + '?type=w1500_60_sharpen'))
                r['thumb'] = f'img/reviews/r{n}.jpg?v={r["id"]}'
            except Exception:
                pass
    save(REVIEWS, items)


VIDEOS = os.path.join(HERE, 'videos.json')
YT = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCp_8tQrOXxrn096f-KtW-vA'  # @KIRADANCE-


def build_videos(xml_bytes, limit=4):
    ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
    out = []
    for e in ET.fromstring(xml_bytes).findall('a:entry', ns):
        link = e.find('a:link', ns).get('href')
        if '/shorts/' in link:  # 쇼츠는 가로 영상과 같은 내용이라 뺀다
            continue
        title = re.sub(r'#\S+', '', re.sub(r'^\s*\[[^\]]*학원[^\]]*\]\s*', '', e.findtext('a:title', '', ns))).strip()
        vid = e.findtext('yt:videoId', '', ns)
        out.append({'title': title, 'link': link, 'thumb': f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg',
                    'date': e.findtext('a:published', '', ns)[:10].replace('-', '.')})
        if len(out) == limit:
            break
    return out


def update_videos():
    save(VIDEOS, build_videos(fetch(YT)))


FEEDS = {'/videos.json': (VIDEOS, update_videos), '/news.json': (NEWS, update_news), '/reviews.json': (REVIEWS, update_reviews)}


class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        feed = FEEDS.get(self.path.split('?')[0])
        if feed:
            path, update = feed
            if not os.path.exists(path) or time.time() - os.path.getmtime(path) > TTL:
                try:
                    update()
                except Exception as e:  # 네트워크가 안 되면 저장된 파일로 보여 줌
                    self.log_message('%s update failed: %s', path, e)
        super().do_GET()


if __name__ == '__main__':
    if '--update' in sys.argv:
        update_news()
        update_reviews()
        update_videos()
        sys.exit()
    sample = b'''<rss><channel><item><category>\xea\xb3\xb5\xec\xa7\x80</category>
<title>\xed\x8f\x89\xec\xb4\x8c\xeb\x8c\x84\xec\x8a\xa4\xed\x95\x99\xec\x9b\x90 \xed\x82\xa4\xeb\x9d\xbc\xeb\x8c\x84\xec\x8a\xa4 | A | B</title>
<pubDate>Tue, 01 Dec 2026 14:36:54 +0900</pubDate><link>https://x/1?a=b</link><description>d</description></item>
<item><category>k-pop</category><title>x</title><pubDate>Tue, 01 Dec 2026 14:36:54 +0900</pubDate></item></channel></rss>'''
    assert build(sample) == [{'label': 'Notice', 'title': 'A', 'desc': '2026.12.01 · B', 'link': 'https://x/1'}]
    page = 'x\nwindow.__APOLLO_STATE__ = {"VisitorReview:1":{"body":"가나쌤 최고","status":"ACTIVE","representativeVisitDateTime":"2026-12-05T04:35:11.000Z"},"VisitorReview:2":{"body":null}};\n'
    NAMES['가나'] = 'TEST'
    assert build_reviews(page) == [{'date': '2026.12.05', 'body': 'TEST쌤 최고', 'id': '', 'thumb': '', 'video': False}]
    del NAMES['가나']
    yt = '''<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">
<entry><yt:videoId>s1</yt:videoId><title>x</title><link href="https://www.youtube.com/shorts/s1"/><published>2026-12-04T00:00:00</published></entry>
<entry><yt:videoId>v1</yt:videoId><title>[안양 댄스학원] CAP T "Wo" #tag</title><link href="https://www.youtube.com/watch?v=v1"/><published>2026-12-04T00:00:00</published></entry></feed>'''
    assert build_videos(yt.encode()) == [{'title': 'CAP T "Wo"', 'link': 'https://www.youtube.com/watch?v=v1', 'thumb': 'https://i.ytimg.com/vi/v1/hqdefault.jpg', 'date': '2026.12.04'}]
    http.server.ThreadingHTTPServer(('', 8765), functools.partial(H, directory=HERE)).serve_forever()
