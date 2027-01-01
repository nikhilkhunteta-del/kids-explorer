'use strict';
/* Each stop: the place, 1 a dare to find (three levels), 2 a dare to do (away from the phone), 3 the secret (30 seconds), 4 one thing for the walk. Nothing to collect: any stop can be skipped. */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-dares';
const NEW=()=>({v:'start',i:0,at:{},name:''});
let S=NEW(),AU=null;try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));for(const k of['charge','missions'])for(const e of['','-pics'])localStorage.removeItem('kids-8-12-'+k+e);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const me=()=>S.at[STOPS[S.i].id]||(S.at[STOPS[S.i].id]={}),isDone=s=>!!(S.at[s.id]||{}).done;
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`,lnks=(...l)=>`<div class="lnks">${l.filter(Boolean).join('')}</div>`;
const photo=(src,alt,c='')=>`<button class="ph ${c}" data-a="zoom" data-src="${src}" aria-label="See the whole photo: ${esc(alt)}"><img src="${src}" alt="${esc(alt)}"><span>Tap to zoom</span></button>`;
const pics=(q,a,bad)=>`<div class="opts ${q.length>2?'one':'two'}">${q.map((t,i)=>`<button data-a="${a}" data-n="${i}" ${bad===i?'class="bad"':''}>${esc(t)}</button>`).join('')}</div>`;
const snap=(t,c='lnk')=>`<label class="${c}"><span>${t}</span><input type="file" accept="image/*" capture="environment" data-k="${STOPS[S.i].id}"></label>`;
const dare=(t,small='')=>`<div class="job"><p>I dare you to</p><h1>${esc(t)}</h1>${small?`<p class="more">${esc(small)}</p>`:''}</div>`;
const hint=()=>S.name?'Now copy it onto paper. No paper? Draw it on your hand with a finger.':'Kings had their names in a ring.';
const eyes='<p class="eyes">Phone down. Eyes up.</p>';
/* names in picture writing */
const clean=t=>t.normalize('NFD').replace(/[^a-zA-Z]/g,'').toUpperCase().slice(0,14),sign=c=>c==='X'?'𓎡𓋴':[...(SIGNS.find(k=>k[0].includes(c))||['',''])[1]][0]||'',hiero=t=>[...clean(t)].map(sign).join('');
const ring=t=>`<div class="ringname"><span>${t||'&nbsp;'}</span></div>`;
/* the ring: as big as fits */
const fit=()=>app.querySelectorAll('.ringname').forEach(r=>{let z=56;const s=r.firstChild;do r.style.fontSize=z+'px';while(s.offsetWidth>r.parentNode.clientWidth-76&&(z-=2)>12);});
if(document.fonts)document.fonts.load('30px Hi','𓃭').then(fit,()=>{});
/* sounds, made in the page */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();}catch(e){}return AC;};
function tone(f,at,len,vol=.18,type='sine'){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(c.destination);o.start(t);o.stop(t+len+.05);}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}},ding=()=>{tone(880,0,.5);tone(1320,.12,.7);},nope=()=>{tone(200,0,.25);buzz(40);},ping=()=>{tone(1180,0,.18,.09);tone(1570,.09,.22,.07);};
function stop(){if(AU){AU.onended=null;AU.pause();AU=null;}}
const STEP={pick:1,find:1,found:1,doit:2,secret:3,hear:3,words:3,walk:4};
function draw(main,act,top=1){const n=STEP[S.v];app.innerHTML=`${top?`<div class="top"><button class="bk" data-a="back" aria-label="Back"><svg viewBox="0 0 12 18" width="11" height="17" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${n?`<div class="tabs" aria-label="Step ${n} of 4">${['Find it','Do it','Secret','The walk'].map((t,i)=>`<i class="${i+1<n?'was':i+1===n?'now':''}">${t}</i>`).join('')}</div>`:''}</div>`:''}<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;}
const V={
 start(){const d=STOPS.some(isDone);draw(`<div style="display:grid;gap:12px;padding-top:max(20px,env(safe-area-inset-top))"><p class="kick">Kids Explorer · Ages 8 to 12 · Test page</p><h1>I dare you</h1><p class="say">Two dares and a secret at every stop. Most of the time, the phone stays down.</p></div>
  <ol class="steps"><li class="hot"><b>Find it</b><span>Easy, hard or nearly impossible. You choose.</span></li><li class="hot"><b>Do it</b><span>Phone down, and off you go.</span></li><li><b>Hear the secret</b><span>Half a minute. Don't tell the grown-ups.</span></li><li><b>For the walk</b><span>A quiz, a joke or a trick to play on them.</span></li></ol>
  <details><summary>For the grown-up trying this out</summary><p>It should take about a minute of phone at each stop. While they look, the phone can come back to you. Keep them where you can see them.</p><p>Any order works, and any stop can be skipped. There's nothing to collect.</p><p>At the Rosetta Stone, paper and a pencil help.</p><p>The voice is a computer voice, just for this test.</p></details>`,
  big(d?'Carry on':"I'm ready",'list')+(d?lnk('Start again from zero','zero'):''),0);},
 list(){const n=STOPS.filter(isDone).length;draw(`<h1>Where are you?</h1>${STOPS.map((s,i)=>`<button class="row ${isDone(s)?'done':''}" data-a="stop" data-i="${i}"><img src="${s.photo}" alt=""><span><h3>${esc(s.name)}</h3><small>${isDone(s)?'✓ You know the secret':esc(s.place)}</small></span></button>`).join('')}<p class="sub">Any order. Skip any you like.</p>`,n?big('See my certificate','cert'):'');},
 place(s){draw(`<div><p class="kick">${esc(s.place)}</p><h1>${esc(s.name)}</h1></div>${photo(s.photo,s.name)}<div class="look"><h3>Lead the way</h3><p>${esc(s.look)}</p></div>`,big("We're here",'go','data-v="pick"'));},
 pick(s){const f=me().f||{};draw(`<h1>How brave are your eyes?</h1><div class="levels">${s.find.map((q,i)=>`<button data-a="level" data-n="${i}" class="l${i}"><b>${LEVEL[i]}</b><i aria-hidden="true">${f[i]===1?'✓':'●'.repeat(i+1)}</i></button>`).join('')}</div><p class="sub">One is enough. Do more if you like.</p>`,Object.keys(f).length?big('Next dare','go','data-v="doit"'):'');},
 find(s){const m=me(),q=s.find[m.l||0];draw(`<p class="kick">${LEVEL[m.l||0]}</p>${dare(q.d)}${m.cl?`<p class="tell">${esc(q.clue)}</p>${q.pic?photo(q.pic,'A clue',q.pic==='img/ring.jpg'?'wide':''):''}`:eyes}${m.bad!=null?`<p class="tell" aria-live="polite">${esc(q.no)}</p>`:''}`,(q.pick?pics(q.pick,'answer',m.bad):big('Found it!','got'))+lnks(m.cl?'':lnk('A clue, please','clue'),lnk('I give up','miss')));if(m.cl||m.bad!=null)down();},
 found(s){const m=me(),q=s.find[m.l||0],ok=(m.f||{})[m.l||0]===1;draw(`<div class="stage"><h1>${ok?['Sharp eyes!','Very sharp eyes!','Hardly anybody finds that!'][m.l||0]:'Never mind!'}</h1><p class="tell">${esc(q.yes)}</p></div>`,big('Next dare','go','data-v="doit"')+lnk('Find another one','go','data-v="pick"'));},
 doit(s){const d=s.doit,p=PIC[s.id],m=me();
  if(d.kind==='name'){draw(`${dare(d.d)}<input id="nm" class="name" maxlength="14" placeholder="Type your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><div id="rg">${S.name?ring(hiero(S.name)):''}</div>${m.abc?`<p class="say">Write a secret word. Can a grown-up decode it?</p><div class="keys">${SIGNS.map(([a,x])=>`<div><i>${x}</i><b>${a.split('').join(' ')}</b></div>`).join('')}</div><p class="sub">This is how visitors do it today. Real Egyptian writers often left the vowels out!</p>`:`<p class="say" id="nt">${hint()}</p>`}${p?`<img class="shot" src="${p}" alt="Your photo">`:''}`,big(d.done,'did')+lnks(m.abc?'':lnk('See every letter','abc'),snap(p?'Take it again':'Take a photo of it')));return;}
  const then=d.kind==='then';draw(`${dare(d.d,d.more)}${then?(p?`<div class="then"><figure><img src="img/square-1844.jpg" alt="The square in 1844"><figcaption>1844</figcaption></figure><figure><img src="${p}" alt="Your photo"><figcaption>Today</figcaption></figure></div>`:photo('img/square-1844.jpg','Trafalgar Square in 1844','tall')):p?`<img class="shot" src="${p}" alt="Your photo">`:eyes}${m.cl2?`<p class="tell">${esc(d.clue)}</p>`:''}`,big(d.done,'did')+lnks(d.clue&&!m.cl2?lnk('A clue, please','clue2'):'',snap(p?'Take it again':'Take a photo')));if(m.cl2)down();},
 secret(){draw(`<div class="stage"><svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#ffd84d" stroke-width="2.6"/><rect x="4" y="10" width="16" height="11" rx="2.5" fill="#ffd84d"/><circle cx="12" cy="15.5" r="1.9" fill="#101c36"/></svg><h1>You've earned a secret</h1><p class="say">Don't tell the grown-ups. Hold the phone close.</p></div>`,big('Hear the secret','hear')+lnk("I'd rather read it",'go','data-v="words"'));},
 hear(s){app.innerHTML=`<div class="dark"><div class="bar"><i id="ck"></i></div><p class="say">${esc(s.eyes)}</p>${lnk('Read it instead','go','data-v="words"')}</div>`;},
 words(s){draw(`<h1>The secret</h1><div class="tell words">${s.secret.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`,big('Got it','walk')+lnk('Hear it','hear'));},
 walk(s){const w=s.walk;draw(`<div><p class="kick">For the walk</p><h1>${w.kind}</h1></div>${w.list?`<ol class="three">${w.lines.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><div class="look"><p class="kick">Only you know this</p><p class="say">${esc(w.answers[0])}</p></div>`:w.lines.map((t,i)=>`<div class="tell qa"><p>${esc(t)}</p><p class="ans">${esc(w.answers[i])}</p></div>`).join('')}<p class="say">${esc(w.tip)}</p>`,big('Got it. Phone away!','list')+lnk('Hear the secret again','hear'));},
 cert(){const l=STOPS.filter(isDone);draw(`<div class="cert"><p style="font-weight:700">Did the dares. Kept the secrets.</p><input id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><div id="rg">${S.name?ring(hiero(S.name)):''}</div><ul>${l.map(s=>{const f=S.at[s.id].f||{},b=[2,1,0].find(i=>f[i]===1);return`<li>${PIC[s.id]?`<img src="${PIC[s.id]}" alt="">`:''}<span><b>${esc(s.name)}</b><br><small>${b==null?'Secret: kept':`Dare done: ${LEVEL[b].toLowerCase()}`}</small></span></li>`;}).join('')}</ul></div>
  <details><summary>For the grown-up: what to tell Claude</summary><p>1. Did they look more at the place, or at the phone?</p><p>2. Which dare did they like best? Which one fell flat?</p><p>3. Did they try the quiz, the joke or the trick on you?</p><p>4. Could you enjoy the place while they were busy?</p></details><details><summary>Who took the photos</summary><p>Trafalgar Square, April 1844: William Henry Fox Talbot, The Museum of Fine Arts, Houston, public domain.</p><p>The other photos are credited in the London trails.</p></details>`,big('Back to the stops','list')+lnk('Start again from zero','zero'));}
};
const down=()=>{const m=$('.main'),f=()=>{m.scrollTop=m.scrollHeight;};f();m.querySelectorAll('img').forEach(i=>{if(!i.complete)i.onload=f;});};
/* photos: small copies, on this phone only */
let PIC={};try{PIC=JSON.parse(localStorage.getItem(KEY+'-pics')||'{}');}catch(e){}
function shrink(f,k){const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;c.getContext('2d').drawImage(im,0,0,c.width,c.height);PIC[k]=c.toDataURL('image/jpeg',.78);try{localStorage.setItem(KEY+'-pics',JSON.stringify(PIC));}catch(e){}URL.revokeObjectURL(u);ding();render();if(S.v==='doit')down();};im.onerror=()=>URL.revokeObjectURL(u);im.src=u;}
function render(){stop();(V[S.v]||V.start)(STOPS[S.i]);fit();save();}
let POP=false;
function go(v,i){S.v=v;if(i!=null)S.i=i;if(!POP)try{history.pushState({v:S.v,i:S.i},'');}catch(e){}render();}
addEventListener('popstate',e=>{const z=document.getElementById('zoom');if(z){z.remove();return;}const t=e.state;let v=t?t.v:'start';if(v==='hear')v='secret';POP=true;go(v,t?t.i:0);POP=false;});
function play(s){const a=AU=new Audio(`audio/${s.id}.mp3?4`);a.ontimeupdate=()=>{const c=document.getElementById('ck');if(c&&a.duration)c.style.width=100*a.currentTime/a.duration+'%';};a.onended=()=>{buzz([80,60,80]);ping();A.walk();};a.onerror=()=>{if(AU===a)go('words');};a.play().catch(()=>{});}
const A={
 list(){go('list');},cert(){go('cert');},go(b){go(b.dataset.v);},
 stop(b){S.i=+b.dataset.i;S.at[STOPS[S.i].id]={done:me().done,f:me().f};go('place',S.i);},
 level(b){const m=me();m.l=+b.dataset.n;m.cl=0;m.bad=null;go('find');},clue(){me().cl=1;ping();render();},clue2(){me().cl2=1;ping();render();},abc(){me().abc=1;render();down();},
 got(){A.res(1);},miss(){A.res(2);},res(v){const m=me();m.f=m.f||{};if(m.f[m.l]!==1)m.f[m.l]=v;v===1?ding():ping();go('found');},
 answer(b){const m=me(),n=+b.dataset.n;if(n===STOPS[S.i].find[m.l||0].right)return A.res(1);m.bad=n;nope();render();},
 did(){ding();go('secret');},hear(){go('hear');play(STOPS[S.i]);},walk(){me().done=1;go('walk');},
 back(){if(history.state)history.back();else go('start');},
 zero(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear everything';return;}S=NEW();PIC={};try{localStorage.removeItem(KEY+'-pics');}catch(e){}go('start');},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','The whole photo');z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(z);
  const im=z.firstChild,fit=()=>{const k=Math.max(z.clientHeight/im.naturalHeight,z.clientWidth/im.naturalWidth);im.style.height=Math.round(im.naturalHeight*k)+'px';z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;};im.complete?fit():im.onload=fit;try{history.pushState({v:S.v,i:S.i},'');}catch(e){}},
 unzoom(){history.back();}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('change',e=>{if(e.target.dataset.k&&e.target.files[0])shrink(e.target.files[0],e.target.dataset.k);});
document.addEventListener('input',e=>{if(e.target.id==='nm'){S.name=e.target.value.trim();save();$('#rg').innerHTML=S.name?ring(hiero(S.name)):'';const n=$('#nt');if(n)n.textContent=hint();fit();}});
if(S.v==='hear')S.v='secret';if(!V[S.v])S.v='start'; // opened again in the middle of a secret
if(S.v!=='start')try{history.replaceState({v:S.v,i:S.i},'');}catch(e){}
render();
