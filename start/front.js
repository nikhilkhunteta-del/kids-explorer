'use strict';
/* The front page. First visit: it shows what this is. Once a trail has been started: "Carry on" comes first. */
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),$=s=>document.querySelector(s);
const saved=t=>{try{const d=JSON.parse(localStorage.getItem(t.key)||'null');return d?{n:Object.keys(d.done||{}).length,met:!!d.met||Object.keys(d.done||{}).length>0,at:d.at||0,name:d.name||''}:null;}catch(e){return null;}};
const stamps=n=>`${n} stamp${n===1?'':'s'}`;
// a drawn skyline: a minaret, a domed museum, a bell tower, a round tower and palms
const SKY='<svg class="sky" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#c97a2b" opacity=".55"><path d="M0 190V120h26V92h8V70l8-12 8 12v22h8v28h40v-14c0-26 60-26 60 0v14h24V96l14-10V48l10-16 10 16v38l14 10v24h34v-22h10v-20h6V60l8-8 8 8v8h6v20h10v22h38v80z"/></g><g fill="#8a4a1f" opacity=".8"><path d="M0 190v-38h70l10-14h60l10 14h90v-12h50l10 12h100v38z"/><path d="M350 152c0-26-2-40-6-56 6 14 10 34 11 56z"/><path d="M344 98c-14-10-26-6-32 4 10-4 20-5 32-4zm0 0c-4-14-16-20-26-16 10 2 18 7 26 16zm0 0c4-16 16-20 28-14-10 0-20 5-28 14zm0 0c14-6 26 0 30 12-8-8-18-12-30-12z"/></g></svg>';
function home(){const L=TRAILS.map(t=>({t,s:saved(t)})),on=L.filter(x=>x.s&&x.s.met).sort((a,b)=>b.s.at-a.s.at)[0],nm=(APP.get().name||(on&&on.s.name)||'').trim();
  const cities=[...new Set(TRAILS.map(t=>t.city))];
  const list=cities.map(c=>{const T=L.filter(x=>x.t.city===c);return `<p class="city">${esc(c)}</p>${T.map(({t,s})=>`<a class="trail" href="${t.url}"><span class="ph"><img src="${t.photo}" alt="" style="object-position:${t.pos}"></span><img class="ch" src="${t.char}" alt=""><span class="tx"><h3>${esc(t.name)}</h3><p>${esc(t.tease)}</p><span class="go">${s&&s.met?'Carry on':`Explore with ${esc(t.guide)}`} →${s&&s.n?`<i>${stamps(s.n)}</i>`:''}</span></span></a>`).join('')}`;}).join('');
  const why=`<section><h2>Why explore this way?</h2><ul class="why">${WHY.map(([i,h,p])=>`<li><img src="${i}" alt="" loading="lazy"><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ul></section>`;
  const gang=`<div class="bub" id="bub" aria-live="polite"><span>Hello! Tap one of us. <b>We talk!</b></span></div><div class="gang ${on?'':'hint'}">${TRAILS.slice(0,4).map((t,i)=>`<button data-g="${i}" data-n="${esc(t.guide)}" aria-label="Hear ${esc(t.guide)}"><img src="${t.char}" alt=""></button>`).join('')}</div>`;
  $('#home').innerHTML=on?
   `<header class="hero"><h1 style="font-size:36px">Welcome back${nm?', '+esc(nm):''}!</h1><a class="cont" href="${on.t.url}"><img src="${on.t.photo}" alt="" style="object-position:${on.t.pos}"><div><h2>${esc(on.t.name)}</h2><p>${on.s.n?`${stamps(on.s.n)} so far. `:''}${esc(on.t.guide)} is waiting for you.</p><span class="big">Carry on exploring</span></div></a>${SKY}${gang}</header>
    <section id="trails"><h2>Or explore somewhere else</h2>${list}</section>${why}${foot()}`:
   `<header class="hero"><span class="ages">For ages 5 to 8</span><h1>Turn sightseeing into your child's adventure</h1><p class="lead">A cheeky guide who talks, secrets to find, and challenges to win. No reading needed.</p><button class="big" data-go="trails">Choose an adventure</button>${SKY}${gang}</header>
    ${why}<section id="trails"><h2>Where are you exploring today?</h2>${list}</section>${foot()}`;}
const foot=()=>`<div class="band"><h2>New here?</h2><p>One short page for grown-ups, and you're ready to go.</p><button class="big" data-go="how">How it works</button></div><footer class="foot"><p>No adverts and no sign-up. Photos and stamps stay on your phone.</p></footer>`;
/* tap a guide: they say hello */
const AU=new Audio();let CUR=null;
function hush(){AU.pause();document.querySelectorAll('.gang .on').forEach(b=>b.classList.remove('on'));CUR=null;}
function hear(b){const t=TRAILS[+b.dataset.g],same=CUR===b;hush();const g=$('.gang').getBoundingClientRect(),r=b.getBoundingClientRect(),u=$('#bub'),q=u.getBoundingClientRect();u.style.setProperty('--at',Math.max(26,Math.min(q.width-26,r.left+r.width/2-q.left))+'px');if(same)return;
  u.innerHTML=esc(t.say);b.classList.add('on');CUR=b;if(!t.voice){setTimeout(()=>{if(CUR===b)hush();},2600);return;}AU.src=t.voice;AU.onended=AU.onerror=hush;AU.play().catch(hush);}
function show(){const h=location.hash==='#how';$('#how').hidden=!h;$('#home').hidden=h;hush();if(h){$('#how').innerHTML=APP.guide()+'<button class="big" data-go="back">Back</button>';scrollTo(0,0);}else home();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)return hear(b);const a=e.target.closest('[data-go]');if(!a)return;const w=a.dataset.go;
  if(w==='how')location.hash='how';else if(w==='back'){if(history.length>1&&FROM)history.back();else location.hash='';}else document.getElementById(w).scrollIntoView();});
let FROM=false;addEventListener('hashchange',()=>{FROM=location.hash==='#how';show();});addEventListener('pageshow',e=>{if(e.persisted)show();});addEventListener('pagehide',hush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();});
show();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
