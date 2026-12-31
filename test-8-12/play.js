'use strict';
/* Screens: start, list, then for each stop: find, story, vote, truth, rest, argue. At the end: the score. */
const app=document.getElementById('app'),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-test';
let S={v:'start',i:0,vote:{},won:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const TEAMS=[['kids','Kids'],['big','Grown-ups']],sum=t=>Object.values(S.won).filter(w=>w[t]).length,done=()=>STOPS.filter(s=>S.won[s.id]).length;
const plain=L=>L.join(' ').replace(/\[(\d):([^\]]+)\]/g,'Number $1. $2');
const mark=t=>esc(t).replace(/\[(\d):([^\]]+)\]/g,'<mark><span class="n">$1</span>$2</mark>');
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a)=>`<button class="lnk" data-a="${a}">${t}</button>`;
const photo=(src,alt,t='Tap to zoom')=>`<button class="ph" data-a="zoom" data-src="${src}" aria-label="See the whole photo: ${esc(alt)}"><img src="${src}" alt="${esc(alt)}"><span>${t}</span></button>`;
function draw(main,act,top=1){hush();app.innerHTML=`${top?`<div class="top"><button class="bk" data-a="back" aria-label="Back"><svg viewBox="0 0 12 18" width="11" height="17" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="sc">${TEAMS.map(([k,n])=>`<span>${n} <b>${sum(k)}</b></span>`).join('')}</div></div>`:''}<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;}
const V={
 start(){draw(`<div class="hero" style="padding-top:max(20px,env(safe-area-inset-top))"><p class="kick">Kids Explorer · Ages 8 to 12 · Test page</p><h1>One of these is a lie</h1>
   <p class="sub">Warm up: tap the one that's made up.</p><div class="ex">${WARM.short.map((t,i)=>`<button data-a="warm" data-n="${i+1}"><span class="n">${i+1}</span><span class="t">${esc(t)}</span></button>`).join('')}</div><p id="wr" aria-live="polite" hidden></p></div>
   <h2>How to play</h2><ol class="steps"><li><b>One reads, the rest look</b>A true story, with one lie hidden in it.</li><li><b>Find the lie</b>Look at the real thing. Argue. Then vote, kids against grown-ups.</li><li><b>Hear what really happened</b>The truth, and the best part of the story.</li><li><b>Phone away</b>One question to argue about on the way.</li></ol>
   <details><summary>For the grown-up trying this out</summary><p>You can test it at home: tap the photos to zoom in. It takes about 6 minutes a stop.</p><p>You play too, so you don't get the answers first.</p><p>Watch for two things. Do they really argue? And an hour later, can they tell you the story?</p></details>`,
   big(done()?'Carry on':'Start','list')+(done()?lnk('Start again from zero','zero'):''),0);},
 list(){const n=STOPS.find(s=>!S.won[s.id]);draw(`<h1>${n?done()?'Where next?':'Three stops':'All three done!'}</h1>${STOPS.map((s,i)=>`<button class="row ${S.won[s.id]?'done':''}" data-a="stop" data-i="${i}"><img src="${s.photo}" alt=""><span><h3>${esc(s.name)}</h3><small>${S.won[s.id]?'✓ Lie found out':esc(s.place)}</small></span></button>`).join('')}<p class="sub">Any order works.</p>`,n?'':big('See who won','end'));},
 find(s){draw(`<div><p class="kick">${esc(s.place)}</p><h1>${esc(s.name)}</h1></div>${photo(s.photo,s.name)}<div class="look"><h3>Find it first</h3><p>${esc(s.find)}</p></div>`,big("We're in front of it",'go','data-v="story"'));},
 story(s){draw(`<div class="who"><b>One person reads this aloud</b><span class="sub">Everybody else: look at the real thing, not the phone. One of the numbered lines is a lie.</span></div><div class="story">${s.story.map(p=>`<p>${mark(p)}</p>`).join('')}</div>`,big('Find the lie','go','data-v="vote"')+lnk('Nobody wants to read? Listen','say'));},
 vote(s){const v=S.vote[s.id]||{},ok=v.kids&&v.big;draw(`<h2>Which one is the lie?</h2><div class="cl">${s.short.map((t,i)=>`<div><span class="n">${i+1}</span><span class="t">${esc(t)}</span></div>`).join('')}</div>
   <div class="look"><h3>A clue</h3><p>${esc(s.clue)}</p></div>${photo(s.look,s.name+', close up')}
   <h3>Count down: 3, 2, 1, point!</h3><div class="vote">${TEAMS.map(([k,n])=>`<b>${n}</b>${[1,2,3].map(x=>`<button class="v" data-a="vote" data-t="${k}" data-n="${x}" aria-pressed="${v[k]===x}" aria-label="${n} say number ${x}">${x}</button>`).join('')}`).join('')}</div>`,
   big(ok?'Show the truth':'Both teams vote first','reveal',ok?'':'disabled'));},
 truth(s){const v=S.vote[s.id]||{};draw(`<h2>Number ${s.lie} is the lie!</h2><div class="cl">${s.short.map((t,i)=>i+1===s.lie?`<div class="lie"><span class="n">${i+1}</span><s class="t">${esc(t)}</s><em>LIE</em></div>`:`<div class="ok"><span class="n">${i+1}</span><span class="t">${esc(t)}</span><em>TRUE</em></div>`).join('')}</div>
   <div class="story"><p>${esc(s.truth)}</p></div><div class="res">${TEAMS.map(([k,n])=>{const h=v[k]===s.lie;return `<div class="${h?'hit':''}"><b>${n}</b><span>${h?'Found it: 1 point':`Said ${v[k]}: fooled!`}</span></div>`;}).join('')}</div>`,big('So what really happened?','go','data-v="rest"'));},
 rest(s){draw(`<div class="who"><b>Swap: somebody else reads</b><span class="sub">No more lies. Everything here is true.</span></div><div class="story">${s.rest.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`,big('Done','go','data-v="argue"')+lnk('Listen instead','say'));},
 argue(s){const more=STOPS.some(x=>!S.won[x.id]);draw(`<div class="argue"><p>Read this out. Then put the phone in a pocket.</p><h2>${esc(s.argue)}</h2></div><p class="sub">There's no right answer. Argue about it on the way.</p>`,big(more?'Next stop':'See who won','next'));},
 end(){const a=sum('kids'),b=sum('big');draw(`<h1>${a>b?'The kids win!':a<b?'The grown-ups win. This time.':"It's a draw!"}</h1><div class="fin"><div>Kids<b>${a}</b></div><div>Grown-ups<b>${b}</b></div></div>
   <div class="argue"><p>One last challenge, for tonight</p><h2>Tell the best of these stories to somebody who wasn't there. And hide one lie in it.</h2></div>
   <details><summary>For the grown-up: what to tell Claude</summary><p>1. Did they argue about the lies, or just guess?</p><p>2. Which lie was too easy, and which was unfair?</p><p>3. Did anybody get bored while the story was being read?</p><p>4. An hour later, which story could they still tell?</p></details>`,big('Back to the stops','list')+lnk('Start again from zero','zero'));}
};
const STOPV=['find','story','vote','truth','rest','argue'];
function render(){const f=V[S.v]||V.start;f(STOPS[S.i]);save();}
let POP=false;
function go(v,i){S.v=v;if(i!=null)S.i=i;if(!POP)try{history.pushState({v:S.v,i:S.i},'');}catch(e){}render();}
addEventListener('popstate',e=>{if(document.getElementById('zoom')){unzoom();return;}const t=e.state;let v=t?t.v:'start';POP=true;
  // once the truth is out, "back" never opens the vote again
  if(t&&v==='vote'&&S.won[STOPS[t.i].id])v='truth';go(v,t?t.i:0);POP=false;});
/* the phone's own voice, for when nobody wants to read */
function hush(){try{speechSynthesis.cancel();}catch(e){}}
function say(b){if(!('speechSynthesis' in window))return;if(speechSynthesis.speaking){hush();b.textContent='Listen again';return;}
  const s=STOPS[S.i],u=new SpeechSynthesisUtterance(S.v==='story'?plain(s.story):s.rest.join(' ')),L=speechSynthesis.getVoices();u.voice=L.find(x=>/en.GB/i.test(x.lang))||L.find(x=>/^en/i.test(x.lang))||null;u.lang='en-GB';u.rate=.95;u.onend=()=>{if(b.isConnected)b.textContent='Listen again';};b.textContent='Stop';speechSynthesis.speak(u);}
function unzoom(){const z=document.getElementById('zoom');if(z)z.remove();}
const A={
 warm(b){const ok=+b.dataset.n===WARM.lie,w=document.getElementById('wr');b.className=ok?'lie':'ok';w.hidden=false;w.textContent=ok?WARM.truth:'No, that one is true! Try again.';},
 list(){go('list');},stop(b){go('find',+b.dataset.i);},go(b){go(b.dataset.v);},end(){go('end');},say,
 vote(b){const id=STOPS[S.i].id;S.vote[id]={...(S.vote[id]||{}),[b.dataset.t]:+b.dataset.n};const y=app.querySelector('.main').scrollTop;render();app.querySelector('.main').scrollTop=y;const n=app.querySelector(`.v[data-t="${b.dataset.t}"][data-n="${b.dataset.n}"]`);if(n)n.focus({preventScroll:true});},
 reveal(){const s=STOPS[S.i],v=S.vote[s.id];if(!v||!v.kids||!v.big)return;S.won[s.id]={kids:v.kids===s.lie,big:v.big===s.lie};go('truth');},
 next(){go(STOPS.every(s=>S.won[s.id])?'end':'list');},
 back(){if(history.state)history.back();else go('start');},
 zero(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear the score';return;}S={v:'start',i:0,vote:{},won:{}};go('list');},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','The whole photo');z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(z);
  const im=z.firstChild,fit=()=>{const k=Math.max(z.clientHeight/im.naturalHeight,z.clientWidth/im.naturalWidth);im.style.height=Math.round(im.naturalHeight*k)+'px';z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;};im.complete?fit():im.onload=fit;try{history.pushState({v:S.v,i:S.i,z:1},'');}catch(e){}},
 unzoom(){history.back();}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
if(STOPV.includes(S.v)||S.v==='list'||S.v==='end')try{history.replaceState({v:S.v,i:S.i},'');}catch(e){}
render();
