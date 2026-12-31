'use strict';
/* Page 1: why, and how it works. Page 2 (#places): where are you going today? The same for everyone; a trail already started says so on its own picture. */
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),$=s=>document.querySelector(s);
const saved=t=>{try{const d=JSON.parse(localStorage.getItem(t.key)||(t.old&&localStorage.getItem(t.old))||'null');return d?{n:Object.keys(d.done||{}).length,met:!!d.met||Object.keys(d.done||{}).length>0}:null;}catch(e){return null;}};
const so=t=>{const s=saved(t);return !s||!s.met?'':s.n?`${s.n} stamp${s.n===1?'':'s'}, carry on`:'Carry on';};
const PICK='<a class="big" href="#places">Choose a place</a>';
$('#home').innerHTML=`<header><div class="bar"><b>Kids Explorer</b><span>Ages 5 to 8</span></div><h1>Turn sightseeing into your child’s adventure</h1>
  <div class="why">${WHY.map(([i,h,p,c])=>`<div style="background:${c}"><h2>${esc(h)}</h2><p>${esc(p)}</p><img src="${i}" alt=""></div>`).join('')}</div>${PICK}</header>
  <section id="how"><h2>How it works</h2>${APP.how()}${PICK}<p class="fine">No adverts and no sign-up. Photos and stamps stay on your phone.</p></section>`;
function places(){$('#places').innerHTML=`<a class="back" href="#" data-back><svg viewBox="0 0 12 18" width="10" height="16" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Back</a>
  <h1>Where are you going today?</h1><div class="grid">${TRAILS.map(t=>{const m=so(t);return `<a href="${t.url}"><span class="ph"><img src="${t.photo}" alt="">${m?`<i>${esc(m)}</i>`:''}<img class="ch" src="${t.char}" alt=""></span><b>${esc(t.name)}</b><span>${esc(t.city)}, with ${esc(t.guide)}</span></a>`;}).join('')}<div class="more">More places on the way</div></div>`;}
let IN=false; // came here from page 1: "Back" then goes back, instead of adding a step to the phone's back button
function show(){const p=location.hash==='#places';$('#home').hidden=p;$('#places').hidden=!p;if(p)places();document.title=p?'Where are you going today? Kids Explorer':"Kids Explorer: turn sightseeing into your child's adventure";
  if(location.hash==='#how')$('#how').scrollIntoView();else if(p)scrollTo(0,0);}
addEventListener('hashchange',e=>{IN=location.hash==='#places'&&!/#(places)?$/.test(e.oldURL)||IN;show();});
addEventListener('pageshow',e=>{if(e.persisted)show();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-back]');if(!b)return;e.preventDefault();if(IN){IN=false;history.back();}else{history.replaceState(null,'',location.pathname);show();scrollTo(0,0);}});
// whoever has seen the five steps here doesn't get them again before the first trail
if('IntersectionObserver' in window)new IntersectionObserver((L,o)=>{if(L.some(x=>x.isIntersecting)){APP.set({how:1});o.disconnect();}},{threshold:.6}).observe($('.howto'));
show();
// the saved copy opens first; when a newer version has arrived, the page shows it straight away
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload();had=true;});navigator.serviceWorker.register('sw.js').catch(()=>{});}
