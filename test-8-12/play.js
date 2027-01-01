'use strict';
/* if anything goes wrong on a real phone, say so on the screen instead of showing nothing */
addEventListener('error',e=>{if(!e.message)return;let d=document.getElementById('err');if(!d){d=document.createElement('p');d.id='err';document.body.append(d);}d.textContent='Something went wrong. Please send Claude a screenshot: '+e.message+' ('+(e.lineno||'')+')';});
/* Calls from the past, Trafalgar Square. Tom rings from 1805; the child looks around, and rings back.
   start > quiet > ring1 > c1 > hunt1 > dial1 > c2a (asks) > c2b (cut off) > hunt2 > dial2 (no answer) > ring2 > c3a (asks) > c3b > silence > ring3 > c4 > photo > end */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-calls';
const NEW=()=>({v:'start',at:''});let S=NEW();
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));for(const k of['charge','missions','dares','story'])for(const e of['','-pics','-pic'])localStorage.removeItem('kids-8-12-'+k+e);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const TEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`,lnks=(...l)=>`<div class="lnks">${l.filter(Boolean).join('')}</div>`;
const card=(src,cap,pos='50% 50%',c='')=>`<button class="ph ${c}" data-a="zoom" data-src="${src}" aria-label="See the whole picture: ${esc(cap)}"><img src="${src}" alt="${esc(cap)}" style="object-position:${pos}"><span>${esc(cap)}</span></button>`;
const snap=(t,c)=>`<label class="${c}">${c==='big'?CAM:''}<b>${t}</b><input type="file" accept="image/*" capture="environment"></label>`;
/* sounds, made in the page */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();}catch(e){}return AC;};
function tone(f,at,len,vol=.18,type='sine'){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(c.destination);o.start(t);o.stop(t+len+.05);}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}},ding=()=>{tone(880,0,.5);tone(1320,.12,.7);},nope=()=>{tone(200,0,.25);buzz(40);},ping=()=>{tone(1180,0,.18,.09);tone(1570,.09,.22,.07);};
/* timers of this screen only */
let TM=[];const later=(f,ms)=>TM.push(setTimeout(f,ms)),every=(f,ms)=>TM.push(setInterval(f,ms));
/* keep the screen on, or a waiting call would never ring */
let WL=null;const awake=()=>{try{navigator.wakeLock&&!WL&&navigator.wakeLock.request('screen').then(w=>{WL=w;w.onrelease=()=>{WL=null;};},()=>{});}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.v!=='start'&&S.v!=='end')awake();});
/* the next call comes by the clock, so a phone that pauses the page catches up; a tap brings it at once */
const soon=(v,ms)=>{const d=Date.now()+ms,from=S.v;every(()=>{if(Date.now()>=d&&S.v===from)go(v);},250);};
const ringing=()=>{const r=()=>{for(const a of[0,.45]){tone(440,a,.38,.16);tone(480,a,.38,.16);}buzz([400,150,400]);};r();every(r,2400);},dialling=()=>{const r=()=>{tone(400,0,.4,.07);tone(450,0,.4,.07);tone(400,.6,.4,.07);tone(450,.6,.4,.07);};r();every(r,2200);},dead=()=>{for(let i=0;i<4;i++)tone(480,i*.5,.25,.06);};
/* one sound player for everything: a phone lets it speak later because the first tap started it */
const AU=new Audio();let CUR='';AU.preload='auto';
const src=id=>`audio/${id}.mp3?7`;
function hush(){AU.onended=AU.ontimeupdate=AU.onerror=null;AU.pause();}
function say(id,done){hush();CUR=id;AU.src=src(id);AU.muted=false;KN=0;let last=-1;const C=CLIPS[id];
  AU.ontimeupdate=()=>{const t=TIMES[id];let k=0;while(k+1<t.length&&AU.currentTime>=t[k+1]-.1)k++;if(k!==last){last=k;show(C[k][3],C[k][4]);KN=k;upto();}};
  AU.onended=()=>done();AU.onerror=()=>{KN=99;S.read=1;words(id);const b=$('.acts');if(b&&!$('.opts'))b.innerHTML=big('Go on','skip');};show(C[0][3],C[0][4]);words(id);AU.play().catch(()=>{});}
function show(s,pos){const b=$('.bg');if(!b||b.dataset.src===s+pos)return;b.dataset.src=s+pos;const o=[...b.children],n=document.createElement('img');n.src=s;n.alt='';n.style.objectPosition=pos;n.className='in';b.append(n);setTimeout(()=>o.forEach(x=>x.remove()),900);}
/* the words appear as he says them, so that nothing is given away */
let KN=0;const upto=()=>{const w=$('.says');if(!w)return;[...w.children].forEach((e,i)=>{e.hidden=i>KN;e.classList.toggle('now',i===KN);});w.scrollTop=w.scrollHeight;};
function words(id){const w=$('.says');if(!w)return;w.hidden=!S.read;w.innerHTML=CLIPS[id].map((l,k)=>`<p data-k="${id+k}">${esc(l[0])}</p>`).join('');upto();const r=$('#rt');if(r)r.textContent=S.read?'Hide the words':'Show the words';}
/* screens */
const call=(name,sub,body,acts)=>{app.innerHTML=`<div class="call"><div class="bg"></div><div class="who"><p id="st">${sub}</p><h1>${name}</h1></div><div class="mid">${body}</div><div class="acts">${acts}</div></div>`;};
const page=(main,act)=>{app.innerHTML=`<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;};
const clock=()=>{let s=CALL;const f=()=>{const e=$('#st');if(e)e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};f();every(()=>{s++;CALL=s;f();},1000);};let CALL=0;
const hang=`<div class="says" hidden></div>`,hangB=`<button class="end" data-a="hang" aria-label="Hang up">${TEL}</button><button class="lnk" id="rt" data-a="read">Show the words</button>`;
const incoming=(name,next,bg)=>{call(name,name==='Tom'?'HMS Victory, 1805':'Incoming call','',`<div class="pair"><button class="no" data-a="decline" data-v="${S.v}"><i>${TEL}</i>Not now</button><button class="yes" data-a="go" data-v="${next}"><i>${TEL}</i>Answer</button></div>`);if(bg)show(...bg);CALL=0;ringing();};
const talk=(id,next,name='Tom')=>{call(name,'0:00',hang,hangB);clock();say(id,()=>go(next));};
/* Tom asks, the child taps */
function ask(id){const q=ASK[id];call('Tom','0:00',hang,hangB);clock();const opts=()=>{$('.acts').innerHTML=`<div class="opts ${q.pick.length>2?'one':'two'}">${q.pick.map((t,i)=>`<button data-a="pick" data-n="${i}" data-q="${id}">${t}</button>`).join('')}</div>`;};say(id,opts);later(()=>{if(!$('.opts'))opts();},12000);}
function hunt(v){const h=HUNT[v],c=S.clue===v;app.innerHTML=`<div class="hunt"><div class="bg"><img src="${h.back}" alt="" style="object-position:${h.pos}"></div><div class="task"><h1>${h.t}</h1><p>${c?h.clue:h.n}</p>${c?card(h.pic,'Tap to zoom','50% 30%','low'):''}</div><div class="acts"><button class="yes wide" data-a="go" data-v="${v==='hunt1'?'dial1':'dial2'}"><i>${TEL}</i>${h.btn}</button>${c?'':lnk('I need a clue','clue')}</div></div>`;}
const V={
 start(){S.at='';page(`<div class="hero"><img src="${T}traf-2.jpg" alt="Nelson’s Column and a lion"><div><p class="kick">Test page · For the grown-up</p><h1>Trafalgar Square</h1><p class="say">London</p></div></div><p class="say">Stand in the square, near the big column. Turn the sound up. Then tap the button, give them the phone, and say nothing.</p><p class="sub">Somebody is going to ring them.</p>
  <details><summary>What's going to happen?</summary><p>A boy called Tom rings from 1805. He needs your child to look around the square for him, and ring him back. It takes about ten minutes, with about two and a half minutes of listening.</p><p>Tom is invented. What he tells them is true. It's the story of a battle, and Nelson dies in it. There's nothing gory.</p><p>Headphones work too, and help if the square is noisy. Stay on the square, away from the traffic.</p><p>At home, ask for a clue each time: you'll get a picture to look at.</p><p>It's a computer voice, just for this test.</p></details>
  <details><summary>Who made the pictures</summary>${[['Nelson’s Column, statue, lions','see the London Big Sights credits'],['Napoleon, 1812','Jacques-Louis David, public domain'],['Nelson, about 1800','Lemuel Francis Abbott, public domain'],['The Battle of Trafalgar, 1822 to 1824','J. M. W. Turner, public domain'],['The bronze picture by J. E. Carew','photo by Eluveitie, CC BY-SA 3.0, Wikimedia Commons (cropped)']].map(c=>`<p><b>${c[0]}:</b> ${c[1]}.</p>`).join('')}</details>`,big('Start, and give them the phone','begin'));},
 quiet(){const t=()=>new Date().toTimeString().slice(0,5);app.innerHTML=`<div class="hunt lock" data-a="now" data-v="ring1"><div class="bg"><img src="${HUNT.hunt1.back}" alt="" style="object-position:30% 30%"></div><p class="time" id="tm">${t()}</p><p>Trafalgar Square, London</p></div>`;soon('ring1',3000);},
 ring1(){incoming('Unknown number','c1',[HUNT.hunt1.back,'30% 30%']);},
 c1(){talk('c1','hunt1','Unknown number');},
 hunt1(){hunt('hunt1');},
 dial1(){call('Tom','Calling…','','');show('img/battle.jpg','55% 50%');dialling();later(()=>go('c2a'),3600);},
 c2a(){ask('c2a');},
 c2b(){talk('c2b','cut');},
 cut(){call('Tom','Call lost','','');show('img/battle.jpg','55% 50%');dead();buzz([300,100,300]);later(()=>go('hunt2'),3200);},
 hunt2(){hunt('hunt2');},
 dial2(){call('Tom','Calling…','','');show('img/battle.jpg','55% 50%');dialling();later(()=>go('noans'),7000);},
 noans(){app.innerHTML=`<div class="hunt"><div class="bg"><img src="${HUNT.hunt2.back}" alt="" style="object-position:50% 100%"></div><div class="task"><h1>${SAILOR.t}</h1><p>${SAILOR.n}</p></div><div class="acts">${big('Found him','found')}</div></div>`;dead();soon('ring2',22000);},
 ring2(){incoming('Tom','c3a',['img/battle.jpg','55% 50%']);},
 c3a(){ask('c3a');},
 c3b(){talk('c3b','still');},
 still(){app.innerHTML=`<div class="hunt lock" data-a="now" data-v="ring3"><div class="bg"><img src="img/battle.jpg" alt="" style="object-position:10% 50%"></div><div class="task"><h1>The line has gone quiet.</h1><p>Wait for Tom.</p></div></div>`;soon('ring3',5000);},
 ring3(){incoming('Tom','c4',['img/battle.jpg','10% 50%']);},
 c4(){talk('c4','photo');},
 missed(){app.innerHTML=`<div class="black"><h2>Missed call</h2><p>${S.from==='ring1'?'Unknown number':'Tom'}</p><button class="yes wide" data-a="go" data-v="${({ring1:'c1',ring2:'c3a',ring3:'c4'})[S.from]||'c1'}"><i>${TEL}</i>Call back</button></div>`;},
 photo(){page(`${PIC?`<img class="shot" src="${PIC}" alt="Your photo">`:card(T+'traf-close.jpg','Nelson, up there','50% 30%','tall')}<h1>${PIC?'Tom would love that.':'A picture for Tom'}</h1><p class="say">${PIC?'':'You, with Nelson up there behind you. '}And ask the oldest person here: is there still a king?</p>`,PIC?big('Done','finish')+snap('Take it again','lnk'):snap('Take the picture','big')+lnk('Skip the picture','finish'));},
 end(){page(`${PIC?`<img class="shot" src="${PIC}" alt="Your photo">`:card('img/battle.jpg','The Battle of Trafalgar','55% 50%','mid')}<h1>Was it true?</h1><p class="say">Tom isn't real. But there were 42 boys on that ship, and the youngest was about 12. And what he told you about the battle is true.</p><div class="look"><p class="kick">For the walk: test a grown-up</p>${QUIZ.map(q=>`<p class="qa"><b>${esc(q[0])}</b><br>${esc(q[1])}</p>`).join('')}</div><details><summary>For the grown-up: what to tell Claude</summary><p>1. What did their face do when it rang?</p><p>2. Did they talk to Tom? Did they want to ring him back?</p><p>3. Ask in an hour: who was Nelson, and why is he up there?</p><p>4. Was anything hard to follow, too long, or too sad?</p></details>`,big('From the beginning','begin')+lnk('Clear everything on this phone','zero'));}
};
let PIC='';try{PIC=localStorage.getItem(KEY+'-pic')||'';}catch(e){}
function shrink(f){const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;c.getContext('2d').drawImage(im,0,0,c.width,c.height);PIC=c.toDataURL('image/jpeg',.8);try{localStorage.setItem(KEY+'-pic',PIC);}catch(e){}URL.revokeObjectURL(u);ding();render();};im.onerror=()=>URL.revokeObjectURL(u);im.src=u;}
function render(){TM.forEach(clearTimeout);TM=[];hush();buzz(0);(V[S.v]||V.start)();save();}
function go(v){const a=S.v;S.v=v;if(a==='start'&&v!=='start')try{history.pushState({},'');}catch(e){}render();}
addEventListener('popstate',()=>{const z=document.getElementById('zoom');if(z){z.remove();return;}S.v='start';render();});
const A={
 begin(){ac();awake();AU.src=src('c1');AU.muted=true;const p=AU.play();p&&p.then(()=>{if(S.v==='quiet'){AU.pause();AU.currentTime=0;}},()=>{});S.clue='';S.v='quiet';if(!history.state)try{history.pushState({on:1},'');}catch(e){}TM.forEach(clearTimeout);TM=[];V.quiet();save();},
 go(b){go(b.dataset.v);},skip(){AU.onended&&AU.onended();},
 decline(b){S.from=b.dataset.v;go('missed');},read(){S.read=S.read?0:1;words(CUR);},
 hang(b){if(!b.dataset.sure){b.dataset.sure=1;b.nextElementSibling.textContent='Hang up on him? Tap again';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;words(CUR);}},3000);return;}const n={c1:'hunt1',c2a:'hunt1',c2b:'cut',c3a:'hunt2',c3b:'still',c4:'photo'}[S.v];go(n||'start');},
 pick(b){const q=ASK[b.dataset.q];if(+b.dataset.n===q.right){go(q.next);}else{b.classList.add('bad');b.disabled=true;buzz(40);say(q.wrong,()=>{});}},
 clue(){S.clue=S.v;ping();render();},found(){ding();const b=$('.acts');b.innerHTML='<p>Well spotted.</p>';TM.forEach(clearTimeout);TM=[];soon('ring2',2500);},now(b){go(b.dataset.v);},
 finish(){S.v='end';ding();render();},
 zero(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear everything';return;}S=NEW();PIC='';try{localStorage.removeItem(KEY+'-pic');}catch(e){}render();},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','The whole photo');z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(z);
  const im=z.firstChild,fit=()=>{const k=Math.max(z.clientHeight/im.naturalHeight,z.clientWidth/im.naturalWidth);im.style.height=Math.round(im.naturalHeight*k)+'px';z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;};im.complete?fit():im.onload=fit;try{history.pushState({v:S.v,i:S.i},'');}catch(e){}},
 unzoom(){history.back();}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('change',e=>{if(e.target.type==='file'&&e.target.files[0])shrink(e.target.files[0]);});
if(!['start','hunt1','hunt2','photo','end'].includes(S.v))S.v='start'; // opened again in the middle of a call
render();
