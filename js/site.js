// 화면 높이를 고정해 둔다: 인스타 앱 등에서 스크롤로 도구 막대가 사라질 때 사진·버튼이 커지거나 튀지 않게.
// 높이는 줄어들 때만 따라간다(카톡 앱처럼 열 때 막대가 늦게 자리 잡는 경우). 가로 폭이 바뀌면(회전) 새로 잰다
{let w=0,m=0;const s=()=>{const h=innerHeight;if(innerWidth!==w){w=innerWidth;m=h}else if(h<m)m=h;else return;document.documentElement.style.setProperty('--vh',m/100+'px')};s();addEventListener('resize',s);addEventListener('load',s);setTimeout(s,500);setTimeout(s,1500)}
// [요일, 시간, 수업, 강사, K=K-POP/S=스트릿, 대상 kids|adult|'']
// [요일, 줄(시간대), 시간, 수업, 강사, 사진, K/S/P, 대상 kids|adult|''] - 키노트 시간표 배치 기준
// 시간표를 바꾸면 timetable.html의 글자 시간표(#tt-text)와 llms.txt도 같이 고친다
// 사진: 카드는 얼굴 크기·위치를 맞춰 자른 tt/c-*, 안내 창은 원본 구도 tt/k-*
const T=[
["TUE",1,"AM 10:00–11:00","K-POP DANCE","NANA","tt/c-nana-a","K","adult"],["THU",1,"AM 10:00–11:00","K-POP DANCE","NANA","tt/c-nana-a","K","adult"],["SAT",1,"AM 11:30–PM 1:00","CHOREO","RIBO","tt/c-ribo","S",""],
["MON",2,"PM 5:00–6:00","K-POP KIDS DANCE","NANA","tt/c-nana-b","K","kids"],["TUE",2,"PM 5:00–6:00","K-POP DANCE","NANA","tt/c-nana-a","K","kids"],["WED",2,"PM 5:00–6:00","K-POP KIDS DANCE","NANA","tt/c-nana-b","K","kids"],["THU",2,"PM 5:00–6:00","K-POP DANCE","NANA","tt/c-nana-a","K","kids"],["FRI",2,"PM 4:30–6:00","AUDITION CLASS","NANA","tt/c-nana-c","K",""],
["THU",3,"PM 6:00–7:00","KIDS TEAM","WON K","tt/c-wonk-a","S","kids"],["SAT",3,"PM 3:30–5:00","K-POP DANCE","JUANA","tt/c-juana","K","kids"],
["SAT",4,"PM 5:00–6:30","K-POP DANCE","JUANA","tt/c-juana","K","kids"],
["MON",5,"PM 7:00–8:00","GIRLS CHOREO","GYURI","tt/c-gyuri","S",""],["TUE",5,"PM 7:00–8:00","HIPHOP","WON K","tt/c-wonk-b","S",""],["WED",5,"PM 7:00–8:00","GIRLS HIPHOP","ROYE","tt/c-roye","S",""],["THU",5,"PM 7:00–8:00","HIPHOP","WOOJIN","tt/c-woojin","S",""],["FRI",5,"PM 6:00–7:30","ADVANCED CLASS","CAP T · RYUNG<br>WON K · RIBO","tt/k-advanced","S",""],
["MON",6,"PM 8:00–9:00","HOUSE CHOREO","ONE","tt/c-one","S",""],["TUE",6,"PM 8:00–9:00","LOCKING","WOOGIE","tt/c-woogie","S",""],["WED",6,"PM 8:00–9:00","CHOREO","WON K","tt/c-wonk-c","S",""],["THU",6,"PM 8:00–9:00","GIRLISH","CAP T","tt/c-capt-a","S",""],["FRI",6,"PM 8:00–9:00","WAACKING","CAP T","tt/c-capt-b","S",""],
["FRI",7,"PM 9:00–10:00","POPPING","RYUNG T","tt/c-ryung","S",""],
["MON",7,"PM 9:00–10:00","CHOREO","WAANO","tt/c-waano","S",""],["WED",7,"PM 9:00–10:00","","POP-UP","tt/k-popup-kr","P",""],["TUE",7,"PM 9:00–10:00","K-POP DANCE","JUANA","tt/c-juana","K","kids adult"],["THU",7,"PM 9:00–10:00","K-POP DANCE","JUANA","tt/c-juana","K","kids adult"]];
// 주2회 짝: 같은 수업·강사·시간이 다른 평일에도 있으면 함께 듣는 주 2회 수업
const pair=r=>T.filter(x=>x!==r&&x[0]!=='SAT'&&r[0]!=='SAT'&&x[2]===r[2]&&x[3]===r[3]&&x[4]===r[4]).map(x=>x[0]);
const KO={MON:'월',TUE:'화',WED:'수',THU:'목',FRI:'금',SAT:'토'};
const D=["MON","TUE","WED","THU","FRI","SAT"],tt=document.getElementById('tt');
if(tt)tt.innerHTML=D.map((d,i)=>`<h4 class="${d==='SAT'?'sat':''}" style="grid-column:${i+1};grid-row:1">${d}</h4>`).join('')+
  // 휴대폰에서는 요일 순서로 보이도록 정렬
  T.slice().sort((x,y)=>D.indexOf(x[0])-D.indexOf(y[0])||x[1]-y[1]).map(([d,row,time,cls,who,img,k,t])=>`<div class="cls" role="button" tabindex="0" aria-label="${cls} ${who.replace('<br>',' ')} 수업 안내" data-i="${T.indexOf(T.find(r=>r[0]===d&&r[1]===row))}" data-d="${d}" data-p="${pair(T.find(r=>r[0]===d&&r[1]===row)).join(' ')}" data-t="${k==='P'?'S P':k} ${t}" style="grid-column:${D.indexOf(d)+1};grid-row:${row+1}">
    <img src="img/${img}.jpg?v=2" alt=""><i>${k}</i><small data-d="${d}">${cls}</small><b class="${who.length>8?'long':''}">${who}</b><span>${time}</span></div>`).join('');
// 종류 필터와 요일 필터를 함께 적용한다
let F='all',DAY='';
function apply(){
  document.querySelectorAll('.filters [data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===F));
  document.querySelectorAll('.filters [data-day]').forEach(b=>b.classList.toggle('on',b.dataset.day===DAY));
  tt.querySelectorAll('h4').forEach(h=>h.classList.toggle('dim',!!DAY&&h.dataset.day!==DAY));
  tt.querySelectorAll('.cls').forEach(c=>{const t=c.dataset.t.split(' ');
    // 성인: 성인 표시 수업 + 키즈가 아닌 스트릿 수업
    const okF=F==='all'||t.includes(F)||(F==='adult'&&t[0]==='S'&&t[1]!=='kids');
    const okD=!DAY||c.dataset.d===DAY||c.dataset.p.split(' ').includes(DAY);
    c.classList.toggle('hide',!(okF&&okD))});
}
const filt=f=>{F=f;apply()};
document.querySelectorAll('.filters [data-f]').forEach(el=>el.addEventListener('click',()=>filt(el.dataset.f)));
document.querySelectorAll('.filters [data-day]').forEach(el=>el.addEventListener('click',()=>{DAY=el.dataset.day;apply()}));
// 다른 페이지에서 timetable.html?f=kids 처럼 넘어오면 그 필터로 연다
if(tt){tt.querySelectorAll('h4').forEach((h,i)=>{h.dataset.day=D[i];h.setAttribute('role','button');h.tabIndex=0;
  h.onclick=()=>{DAY=DAY===D[i]?'':D[i];apply()};
  h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.onclick()}}});
  filt(new URLSearchParams(location.search).get('f')||'all');}
// 수강료 링크로 이동하면 표를 펼친다
const openFee=()=>{const f=document.querySelector('.feebox');if(f&&location.hash==='#tuition')f.open=true};
addEventListener('hashchange',openFee);openFee();

// 시간표 카드를 누르면 그 반의 안내 창을 연다
function fee([d,,,cls,,,k]){
  if(k==='P')return '팝업 클래스 · 수강료는 학원 문의';
  if(cls==='AUDITION CLASS')return '오디션반(전문반2) 260,000원';
  if(cls==='ADVANCED CLASS')return '댄스 전문반(전문반1) 260,000원';
  if(cls==='KIDS TEAM')return '키즈크루(전문반3) 160,000원';
  if(d==='SAT')return k==='K'?'주말 K-POP 주 1회(4회) 140,000원':'주말 스트릿 주 1회(4회) 160,000원';
  return k==='K'?'K-POP 주 2회(8회) 150,000원':'스트릿 주 2회(8회) 180,000원';
}
const WHO={kids:'키즈','adult':'성인','kids adult':'키즈·성인'};
const dlg=document.createElement('dialog');dlg.className='clsinfo';document.body.append(dlg);
function showCls(i){
  const r=T[i],[d,,time,cls,who,img,k,t]=r;
  const same=T.filter(x=>x!==r&&x[3]===cls&&x[4]===who).map(x=>`${KO[x[0]]} ${x[2]}`);
  dlg.innerHTML=`<button class="x" aria-label="닫기" onclick="this.closest('dialog').close()">×</button>
  <img src="img/${img.replace('/c-','/k-')}.jpg?v=2" alt="">
  <div class="body"><div class="eyebrow">${k==='K'?'K-POP':k==='S'?'STREET':'POP-UP'} CLASS</div>
  <h3 class="wide">${cls||who}</h3><b>${cls?who:''}</b>
  <dl><dt>시간</dt><dd>${KO[d]}요일 ${time}${pair(r).length?` · <em class="w2">주2회 ${[d,...pair(r)].sort((a,b)=>D.indexOf(a)-D.indexOf(b)).map(x=>KO[x]).join('·')}</em>`:''}</dd>
  ${same.length?`<dt>같은 수업</dt><dd>${same.join(' / ')}</dd>`:''}
  <dt>대상</dt><dd>${WHO[t]||(k==='S'?'청소년·성인':'학원 문의')}</dd>
  <dt>수강료</dt><dd>${fee(r)} <a href="#tuition" onclick="this.closest('dialog').close()">수강료 표 ⟶</a></dd></dl>
  <div class="btns"><a href="https://talk.naver.com/ct/wkkvv9b" target="_blank" rel="noopener">체험 수업 신청</a><a href="tel:050714787882">전화 상담</a></div></div>`;
  dlg.showModal();
}
if(tt){
  tt.addEventListener('click',e=>{const c=e.target.closest('.cls');if(c)showCls(+c.dataset.i)});
  tt.addEventListener('keydown',e=>{const c=e.target.closest('.cls');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showCls(+c.dataset.i)}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
}

// 오른쪽 아래 떠 있는 채팅 상담 버튼 (shortcut: 네이버 톡톡 주소를 받기 전까지 인스타 DM)
(document.querySelector('.bar')||document.body).insertAdjacentHTML('beforeend','<a class="pill talk" href="https://talk.naver.com/ct/wkkvv9b" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M12 4c4.97 0 9 3.13 9 7s-4.03 7-9 7c-.9 0-1.77-.1-2.6-.3L5 20l1.2-3.4C4.2 15.3 3 13.3 3 11c0-3.87 4.03-7 9-7z"/></svg>톡상담</a>');
// 첫 화면: 스크롤하면 헤더 배경을 채운다
if(document.body.classList.contains('home')){const f=()=>document.body.classList.toggle('scrolled',scrollY>40);addEventListener('scroll',f,{passive:true});f()}
// 메뉴 바깥(어두운 부분)을 누르거나 ESC를 누르면 메뉴를 닫는다
document.addEventListener('click',e=>{if(document.body.classList.contains('menu-open')&&!e.target.closest('.menu,.burger'))document.body.classList.remove('menu-open')});
addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('menu-open')});
// 지금 보고 있는 페이지를 헤더 메뉴에 표시
{const p=location.pathname.replace(/\/$/,'/index.html');document.querySelectorAll('.gnav a').forEach(a=>{if(a.pathname===p&&!a.hash)a.classList.add('on')})}
// 스크롤 등장 효과: 화면에 들어올 때 .seen. 지원 안 하는 브라우저는 그냥 보임
if('IntersectionObserver' in window){
  const els=document.querySelectorAll('section:not(.panel) .wrap>*:not(.ttbox):not(.filters),.poster,.who a,.dancers a,.panel .in,.passvids a,.steps3>div');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  els.forEach(el=>{if(el.closest('.rv')||el.getBoundingClientRect().top<innerHeight)return; // 처음 화면에 보이는 것은 바로 보여 줌
  const i=[...el.parentNode.children].indexOf(el)%4;el.style.transitionDelay=i*70+'ms';el.classList.add('rv');io.observe(el)});
}
// 소식: 네이버 블로그 '공지' 글로 채움(serve.py가 news.json을 만든다). 못 받으면 HTML에 적힌 목록을 그대로 둔다.
{const box=document.querySelector('#news .news');if(box)fetch('news.json').then(r=>r.ok?r.json():[]).then(list=>{if(!list.length)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
box.innerHTML=list.map(n=>`<a href="${esc(n.link)}" target="_blank" rel="noopener"><small>${esc(n.label)}</small><div><b>${esc(n.title)}</b><p>${esc(n.desc)}</p></div><span class="arrow"></span></a>`).join('')}).catch(()=>{})}
// 후기: 네이버 플레이스 방문자 리뷰 최신 3개(serve.py가 reviews.json을 만든다)
{const box=document.querySelector('#reviews .reviews');if(box)fetch('reviews.json').then(r=>r.ok?r.json():[]).then(list=>{if(!list.length)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
box.innerHTML=list.map(r=>`<a class="rv-card" href="https://m.place.naver.com/place/1716925460/review/visitor" target="_blank" rel="noopener">${r.thumb?`<span class="rv-media${r.video?' is-video':''}"><img src="${esc(r.thumb)}" alt="" loading="lazy">${r.video?'<i aria-label="영상"></i>':''}</span>`:''}<small>${esc(r.date)} · 네이버 플레이스</small><p>${esc(r.body)}</p></a>`).join('')}).catch(()=>{})}
// 강사진: 타일·프로필 버튼을 누르면 그 강사의 수업과 상담 버튼이 있는 창을 연다
function showTeacher(name,genre,img){
  const mine=T.filter(r=>r[4].replace('<br>',' · ').split(' · ').some(w=>w===name||w===name+' T'));
  const rows={};mine.forEach(r=>{const k=r[2]+'|'+r[3];(rows[k]=rows[k]||[]).push(r[0])});
  const list=Object.entries(rows).sort((a,b)=>D.indexOf(a[1][0])-D.indexOf(b[1][0])).map(([k,ds])=>{const[time,cls]=k.split('|');return `<dt>${ds.map(x=>KO[x]).join('·')}</dt><dd>${cls}<br><small>${time}</small></dd>`}).join('');
  dlg.innerHTML=`<button class="x" aria-label="닫기" onclick="this.closest('dialog').close()">×</button>
  <img src="${img}" alt="">
  <div class="body"><div class="eyebrow">${genre}</div>
  <h3 class="wide">${name}</h3>
  <dl>${list||'<dt>수업</dt><dd>학원 문의</dd>'}</dl>
  <div class="btns"><a href="https://talk.naver.com/ct/wkkvv9b" target="_blank" rel="noopener">체험 수업 신청</a><a href="tel:050714787882">전화 상담</a></div>
  <p class="more"><a href="timetable.html">전체 시간표 ⟶</a></p></div>`;
  dlg.showModal();
}
document.querySelectorAll('.dancers a, .panel .arrow').forEach(a=>{
  const box=a.closest('.dancers a, .panel'),im=box.querySelector('img');
  if(!im||!document.querySelector('.dancers'))return; // 강사진 페이지에서만
  a.addEventListener('click',e=>{e.preventDefault();
    showTeacher(im.alt,(box.querySelector('small, .eyebrow')||{}).textContent||'',im.getAttribute('src'))});
});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
// 수업 영상: 유튜브 채널 최신 가로 영상 4개(serve.py가 videos.json을 만든다). 못 받으면 HTML 목록 유지
{const box=document.querySelector('#videos .vids');if(box)fetch('videos.json').then(r=>r.ok?r.json():[]).then(list=>{if(!list.length)return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
box.innerHTML=list.map(v=>`<a href="${esc(v.link)}" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="${esc(v.thumb)}" alt="" width="480" height="360"><span class="play">▶</span><p><small>${esc(v.date)}</small>${esc(v.title)}</p></a>`).join('')}).catch(()=>{})}

// 첫 화면: PC는 마우스 위치(-1~1), 휴대폰은 스크롤 정도를 --mx·--my에 넣는다 → CSS가 사진·그래픽 층을 깊이별로 움직임. '동작 줄이기' 설정이면 하지 않는다
{const h=document.querySelector('.hero2'),v=(x,y)=>{h.style.setProperty('--mx',x);h.style.setProperty('--my',y)};
if(h&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
h.addEventListener('pointermove',e=>{const r=h.getBoundingClientRect();v(((e.clientX-r.left)/r.width*2-1).toFixed(3),((e.clientY-r.top)/r.height*2-1).toFixed(3))});
h.addEventListener('pointerleave',()=>v(0,0))}
// 휴대폰: 첫 화면 안에서 내린 거리(px)를 --sy에 넣는다 → 점·원·조명·사진이 층마다 다른 비율로 따라 내려온다
else addEventListener('scroll',()=>h.style.setProperty('--sy',Math.round(Math.min(Math.max(scrollY,0),h.offsetHeight))),{passive:true})}}

// 메뉴 열림 상태를 화면낭독기에 알림(열고 닫는 곳이 여러 군데라 body class를 지켜봄)
{const b=document.querySelector('.burger');if(b)new MutationObserver(()=>b.setAttribute('aria-expanded',document.body.classList.contains('menu-open'))).observe(document.body,{attributes:true,attributeFilter:['class']})}

