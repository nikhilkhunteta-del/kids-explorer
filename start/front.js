'use strict';
/* Page 1, for the grown-up: what it is, why, how it works, and what makes it easy. One button, always at the bottom of the screen. Page 2 (#places): where are you going today? The same for everyone. */
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),$=s=>document.querySelector(s);
$('#home').innerHTML=`<header><div class="bar"><b>Kids Explorer</b><span>Ages 5 to 8</span></div><h1>Turn sightseeing into your child’s adventure</h1>
  <p>A talking animal guide on your phone, with stories and challenges at every stop.</p><p class="cities">${CITIES.map(esc).join(' · ')}</p>
  <div class="why">${WHY.map(([i,h,p,c])=>`<div style="background:${c}"><h2>${esc(h)}</h2><p>${esc(p)}</p><img src="${i}" alt=""></div>`).join('')}</div></header>
  <section id="how"><h2>How it works</h2>${APP.how()}</section>
  <section id="easy"><h2>Easy for you</h2>${EASY.map(([i,h,p])=>`<div><img src="${i}" alt=""><div class="t"><h3>${esc(h)}</h3><p>${esc(p)}</p></div></div>`).join('')}<p class="fine">No adverts. Photos and stamps stay on your phone.</p></section>
  <div class="pick"><a class="big" href="#places">Choose a place</a><p>Free to try · No sign-up needed</p></div>`;
function places(){$('#places').innerHTML=`<a class="back" href="#" data-back><svg viewBox="0 0 12 18" width="10" height="16" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Back</a>
  <h1>Where are you going today?</h1><div class="grid">${TRAILS.map(t=>`<a href="${t.url}"><span class="ph"><img src="${t.photo}" alt=""><img class="ch" src="${t.char}" alt=""></span><b>${esc(t.city)}: ${esc(t.name)}</b></a>`).join('')}<div class="more">More places on the way</div></div>`;}
let IN=false; // came here from page 1: "Back" then goes back, instead of adding a step to the phone's back button
function show(){const p=location.hash==='#places';$('#home').hidden=p;$('#places').hidden=!p;if(p)places();document.title=p?'Where are you going today? Kids Explorer':"Kids Explorer: turn sightseeing into your child's adventure";
  if(location.hash==='#how')$('#how').scrollIntoView();else if(p)scrollTo(0,0);}
addEventListener('hashchange',e=>{IN=location.hash==='#places'&&!/#(places)?$/.test(e.oldURL)||IN;show();});
addEventListener('pageshow',e=>{if(e.persisted)show();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-back]');if(!b)return;e.preventDefault();if(IN){IN=false;history.back();}else{history.replaceState(null,'',location.pathname);show();scrollTo(0,0);}});
// whoever has seen the six steps here doesn't get them again before the first trail
if('IntersectionObserver' in window)new IntersectionObserver((L,o)=>{if(L.some(x=>x.isIntersecting)){APP.set({how:1});o.disconnect();}},{threshold:.6}).observe($('.howto'));
show();
// the saved copy opens first; when a newer version has arrived, the page shows it straight away
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload();had=true;});navigator.serviceWorker.register('sw.js').catch(()=>{});}
