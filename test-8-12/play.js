'use strict';
/* One stop, one story: n1, spot it, n2, a dare, n3, true or lie, the photo, the end. The voice leads; every screen has a photo. */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-story';
const NEW=()=>({v:'start'});let S=NEW(),AU=null,ID='';
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));for(const k of['charge','missions','dares'])for(const e of['','-pics'])localStorage.removeItem('kids-8-12-'+k+e);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5l12 7-12 7z"/></svg>',PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>';
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`,lnks=(...l)=>`<div class="lnks">${l.filter(Boolean).join('')}</div>`;
const card=(src,cap,pos='50% 50%',c='')=>`<button class="ph ${c}" data-a="zoom" data-src="${src}" aria-label="See the whole picture: ${esc(cap)}"><img src="${src}" alt="${esc(cap)}" style="object-position:${pos}"><span>${esc(cap)}</span></button>`;
const snap=(t,c)=>`<label class="${c}">${c==='big'?CAM:''}<b>${t}</b><input type="file" accept="image/*" capture="environment"></label>`;
/* sounds, made in the page */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();}catch(e){}return AC;};
function tone(f,at,len,vol=.18,type='sine'){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(c.destination);o.start(t);o.stop(t+len+.05);}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}},ding=()=>{tone(880,0,.5);tone(1320,.12,.7);},nope=()=>{tone(200,0,.25);buzz(40);},ping=()=>{tone(1180,0,.18,.09);tone(1570,.09,.22,.07);};
function stop(){if(AU){AU.onended=AU.ontimeupdate=AU.onerror=null;AU.pause();AU=null;}}
const TAB={n1:1,spot:1,n2:2,dare:2,n3:3,lie:3,truth:3,photo:4};
function draw(main,act,top=1){const n=TAB[S.v];app.innerHTML=`${top?`<div class="top"><button class="bk" data-a="back" aria-label="Back"><svg viewBox="0 0 12 18" width="11" height="17" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${n?`<div class="tabs" aria-label="Part ${n} of 4">${['Who is he?','The battle','The square','Photo'].map((t,i)=>`<i class="${i+1<n?'was':i+1===n?'now':''}">${t}</i>`).join('')}</div>`:''}</div>`:''}<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;}
/* the voice. a part with pictures changes them as the story goes on */
function play(id,done){stop();ID=id;const a=AU=new Audio(`audio/${id}.mp3?5`);let last=-1;
  a.ontimeupdate=()=>{if(AU!==a)return;const b=$('#bar');if(b&&a.duration)b.style.width=100*a.currentTime/a.duration+'%';const t=TIMES[id];let k=0;while(k+1<t.length&&a.currentTime>=t[k+1]-.15)k++;if(k!==last){last=k;part(id,k);}};
  a.onended=()=>{if(AU!==a)return;AU=null;done();};a.onerror=()=>{if(AU===a){AU=null;S.read=1;if($('#rd'))words();}};a.play().catch(()=>icon());a.onplay=a.onpause=icon;}
function part(id,k){const s=PARTS[id].say[k];if(s[1]&&$('#pics')){const f=$('#pics');if(f.dataset.src!==s[1]){f.dataset.src=s[1];const o=f.querySelector('img:last-of-type'),n=document.createElement('img');n.src=s[1];n.alt=s[2];n.style.objectPosition=s[3];n.className='in';f.insertBefore(n,f.querySelector('span'));setTimeout(()=>o&&o.remove(),700);f.querySelector('span').textContent=s[2];f.setAttribute('aria-label','See the whole picture: '+s[2]);}}
  app.querySelectorAll('[data-k]').forEach(e=>e.classList.toggle('now',+e.dataset.k===k));}
function icon(){const b=$('.pp');if(b){const on=AU&&!AU.paused;b.innerHTML=on?PAUSE:PLAY;b.setAttribute('aria-label',on?'Pause':'Play');}}
function words(){const r=$('#rd');r.hidden=!S.read;$('#rt').textContent=S.read?'Hide the words':'Read it instead';}
function story(id,next){const s=PARTS[id],f=s.say[0];draw(`<button id="pics" class="ph tall" data-a="zoom" data-src="${f[1]}" aria-label="See the whole picture: ${esc(f[2])}"><img src="${f[1]}" alt="${esc(f[2])}" style="object-position:${f[3]}"><span>${esc(f[2])}</span></button><h1>${s.title}</h1><div class="player"><button class="pp" data-a="pp" aria-label="Pause">${PAUSE}</button><div class="bar"><i id="bar"></i></div><button class="b10" data-a="b10" aria-label="Back 10 seconds">−10</button></div><div id="rd" class="words" hidden>${s.say.map((x,k)=>`<p data-k="${k}">${esc(x[0])}</p>`).join('')}</div>`,lnks(`<button class="lnk" id="rt" data-a="read">Read it instead</button>`,lnk('Skip to the next bit','go',`data-v="${next}"`)));words();
  s.say.forEach(x=>{new Image().src=x[1];});play(id,()=>{ping();go(next);});}
const V={
 start(){draw(`<div class="hero"><img src="${T}traf-2.jpg" alt="Nelson’s Column and a lion"><div><p class="kick">Ages 8 to 12 · Test page</p><h1>The man on the column</h1><p class="say">Trafalgar Square, London</p></div></div><p class="say">A true story in three parts. Listen, look around, and find the things it tells you about.</p>
  <details><summary>For the grown-up trying this out</summary><p>Your child can do this alone, with headphones or with the phone close to one ear. The voice says everything. It takes about two minutes of listening, plus the looking.</p><p>At home, the pictures stand in for the real place.</p><p>It's a computer voice, just for this test.</p></details>
  <details><summary>Who made the pictures</summary>${[['Nelson’s Column, statue','see the London Big Sights credits'],['Napoleon, 1812','Jacques-Louis David, public domain'],['Nelson, about 1800','Lemuel Francis Abbott, public domain'],['The Battle of Trafalgar, 1822 to 1824','J. M. W. Turner, public domain'],['The bronze picture by J. E. Carew','photo by Eluveitie, CC BY-SA 3.0, Wikimedia Commons (cropped)'],['Trafalgar Square, 1844','William Henry Fox Talbot, The Museum of Fine Arts, Houston, public domain'],['Edwin Landseer and his lions, about 1865','John Ballantyne, public domain']].map(c=>`<p><b>${c[0]}:</b> ${c[1]}.</p>`).join('')}</details>`,big(S.done?'Listen again':"I'm here. Tell me!",'begin'),0);},
 n1(){story('n1','spot');},n2(){story('n2','dare');},n3(){story('n3','lie');},
 spot(){const b=S.bad;draw(`${card(T+'traf-close.jpg','Nelson’s statue. Tap to zoom','50% 30%','tall')}<div><p class="kick">Spot it</p><h1>${SPOT.q}</h1></div>${b!=null?`<p class="tell" aria-live="polite">${SPOT.no}</p>`:''}`,`<div class="opts">${SPOT.pick.map((t,i)=>`<button data-a="pick" data-n="${i}" ${b===i?'class="bad"':''}>${t}</button>`).join('')}</div>`);},
 dare(){draw(`${S.clue?card('img/death.jpg','This is what you’re looking for','50% 50%','mid'):card(T+'traf.jpg','The bottom of the column','100% 30%','mid')}<div class="job"><p>I dare you to</p><h1>${DARE.q}</h1></div>${S.clue?`<p class="tell">${DARE.clue}</p>`:'<p class="say">Put the phone down and walk round the bottom of the column. Stay on the square.</p>'}`,big('Found it!','go','data-v="n3"')+lnks(S.clue?'':lnk('A clue, please','clue'),lnk("I can't find it",'go','data-v="n3"')));},
 lie(){const b=S.lb||[];draw(`${card(T+'traf.jpg','One of the four lions','60% 20%','mid low')}<div><p class="kick">True or lie?</p><h1>Which one is the lie?</h1></div><div class="lies">${LIES.map((t,i)=>`<button data-a="lie" data-n="${i}" data-k="${i+1}" class="${b.includes(i)?'bad':''}"><i>${i+1}</i><b>${t}${b.includes(i)?`<small>${NOLIE[i]}</small>`:''}</b></button>`).join('')}</div>`,lnks(lnk('Hear them again','lies')));if(!b.length)play('lie',()=>{});},
 truth(){const f=PARTS.truth.say[0];draw(`${card(f[1],f[2],f[3],'tall')}<h1>${PARTS.truth.title}</h1><p class="say">He never wore a patch.</p>`,big('Next: your photo','go','data-v="photo"'));play('truth',()=>{});},
 photo(){draw(`${PIC?then():card('img/square-1844.jpg','The square in 1844. Tap to zoom','40% 50%',S.clue2?'mid':'tall')}<div><p class="kick">Photo challenge</p><h1>${PIC?'Nearly 200 years apart!':'Take the same photo today'}</h1></div>${PIC?'':S.clue2?`<p class="tell">${SNAP.clue}</p>`:'<p class="say">Stand where the photographer stood. Stay on the square, never in the road.</p>'}`,PIC?big('I’m done','finish')+snap('Take it again','lnk'):snap('Take the photo','big')+lnks(S.clue2?'':lnk('A clue, please','clue2'),lnk('Skip the photo','finish')));if(!PIC&&!S.clue2)play('then',()=>{});},
 end(){draw(`${PIC?then():card('img/battle.jpg','The Battle of Trafalgar, 1805','55% 50%','tall')}<h1>Now you know who he is.</h1><div class="look"><p class="kick">For the walk</p><p class="say">Try it on a grown-up. The barrel, the eye patch, the dead lion: do they know which one is the lie?</p></div><details><summary>For the grown-up: what to tell Claude</summary><p>1. Ask: who was Nelson, and why is he up there? How much came back?</p><p>2. Was the story too long, too short, or right? Was anything unclear?</p><p>3. Did they look at the place, or at the phone?</p><p>4. Which bit did they like best: spot it, the dare, the lie or the photo?</p></details>`,big('Hear the story again','begin')+lnk('Clear everything on this phone','zero'));}
};
const then=()=>`<div class="then"><figure><img src="img/square-1844.jpg" alt="The square in 1844"><figcaption>1844</figcaption></figure><figure><img src="${PIC}" alt="Your photo"><figcaption>Today</figcaption></figure></div>`;
/* the photo: a small copy, on this phone only */
let PIC='';try{PIC=localStorage.getItem(KEY+'-pic')||'';}catch(e){}
function shrink(f){const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;c.getContext('2d').drawImage(im,0,0,c.width,c.height);PIC=c.toDataURL('image/jpeg',.8);try{localStorage.setItem(KEY+'-pic',PIC);}catch(e){}URL.revokeObjectURL(u);ding();render();};im.onerror=()=>URL.revokeObjectURL(u);im.src=u;}
function render(){stop();(V[S.v]||V.start)();save();}
let POP=false;
function go(v){S.v=v;S.bad=null;S.clue=S.clue2=0;S.lb=[];if(!POP)try{history.pushState({v},'');}catch(e){}render();}
addEventListener('popstate',e=>{const z=document.getElementById('zoom');if(z){z.remove();return;}POP=true;go(e.state?e.state.v:'start');POP=false;});
const A={
 begin(){go('n1');},go(b){if(b.textContent==='Found it!')ding();go(b.dataset.v);},
 pp(){if(!AU)return play(S.v,()=>{ping();go({n1:'spot',n2:'dare',n3:'lie'}[S.v]);});AU.paused?AU.play():AU.pause();},b10(){if(AU)AU.currentTime=Math.max(0,AU.currentTime-10);},read(){S.read=S.read?0:1;save();words();},
 pick(b){const n=+b.dataset.n;if(n===SPOT.right){ding();go('n2');}else{S.bad=n;nope();render();}},
 clue(){S.clue=1;ping();render();},clue2(){S.clue2=1;ping();render();},
 lies(){S.lb=[];render();},lie(b){const n=+b.dataset.n;if(n===1){ding();go('truth');}else{if(!S.lb.includes(n))S.lb.push(n);nope();render();}},
 finish(){S.done=1;ding();go('end');},
 back(){if(history.state)history.back();else go('start');},
 zero(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear everything';return;}S=NEW();PIC='';try{localStorage.removeItem(KEY+'-pic');}catch(e){}go('start');},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','The whole photo');z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(z);
  const im=z.firstChild,fit=()=>{const k=Math.max(z.clientHeight/im.naturalHeight,z.clientWidth/im.naturalWidth);im.style.height=Math.round(im.naturalHeight*k)+'px';z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;};im.complete?fit():im.onload=fit;try{history.pushState({v:S.v,i:S.i},'');}catch(e){}},
 unzoom(){history.back();}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('change',e=>{if(e.target.type==='file'&&e.target.files[0])shrink(e.target.files[0]);});
if(!V[S.v]||PARTS[S.v]||S.v==='photo')S.v='start'; // opened again in the middle: a phone only lets sound start after a tap
if(S.v!=='start')try{history.replaceState({v:S.v},'');}catch(e){}
render();
