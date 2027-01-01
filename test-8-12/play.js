'use strict';
/* Each stop: find, then four steps: 1 the secret call, 2 the proof, 3 you're in charge (job, tool, question), 4 photo or film. At the end: the certificate. */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-charge';
const NEW=()=>({v:'start',i:0,at:{},name:''});
let S=NEW(),T=null,AU=null,CALLED=false;try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const me=()=>S.at[STOPS[S.i].id]||(S.at[STOPS[S.i].id]={}),isDone=s=>!!(S.at[s.id]||{}).done,jobOf=s=>(S.at[s.id]||{}).liar?'Liar':s.job;
const TEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.3 1z"/></svg>';
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#ffd84d" stroke-width="1.8" stroke-linejoin="round" d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4" fill="none" stroke="#ffd84d" stroke-width="1.8"/></svg>';
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`;
const photo=(src,alt)=>`<button class="ph" data-a="zoom" data-src="${src}" aria-label="See the whole photo: ${esc(alt)}"><img src="${src}" alt="${esc(alt)}"><span>Tap to zoom</span></button>`;
const notes=s=>`<div class="notes" aria-label="Your notes">${s.notes.map(n=>`<span>${esc(n)}</span>`).join('')}</div>`;
/* sounds, made in the page */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();}catch(e){}return AC;};
function tone(f,at,len,vol=.18,type='sine'){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(c.destination);o.start(t);o.stop(t+len+.05);}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}},ding=()=>{tone(880,0,.5);tone(1320,.12,.7);},bang=()=>{tone(150,0,.16,.6,'square');tone(70,0,.3,.6);buzz(60);};
function ringing(){const one=()=>{for(const a of[0,.4])for(const f of[400,450])tone(f,a,.3,.1);buzz([300,150,300]);};one();T=setInterval(one,2400);}
function stop(){clearInterval(T);T=null;if(AU){AU.onended=null;AU.pause();AU=null;}buzz(0);}
/* the screen stays on during a call and a job */
let WL=null;const awake=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{WL=w;},()=>{});}catch(e){}};
const STEP={find:0,call:1,calling:1,called:1,proof:2,job:3,court:3,auction:3,live:3,liar:3,ask:3,snap:4};
function draw(main,act,top=1){const n=STEP[S.v];app.innerHTML=`${top?`<div class="top"><button class="bk" data-a="back" aria-label="Back"><svg viewBox="0 0 12 18" width="11" height="17" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${n?`<div class="tabs" aria-label="Step ${n} of 4">${['Secret call','Your proof','In charge','Photo'].map((t,i)=>`<i class="${i+1<n?'was':i+1===n?'now':''}">${t}</i>`).join('')}</div>`:''}</div>`:''}<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;}
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const V={
 start(){const d=STOPS.some(isDone);draw(`<div style="display:grid;gap:12px;padding-top:max(20px,env(safe-area-inset-top))"><p class="kick">Kids Explorer · Ages 8 to 12 · Test page</p><h1>You're in charge</h1><p class="say">Today, the grown-ups follow you.</p></div>
  <ol class="steps"><li><b>A secret call</b><span>Only you hear it.</span></li><li><b>Find your proof</b><span>On the real thing.</span></li><li class="hot"><b>Do the job</b><span>A new one at every stop.</span></li><li><b>Photo or film</b><span>Caught in the act.</span></li></ol>
  <details><summary>For the grown-up trying this out</summary><p>You can test it at home: tap the photos to zoom in. It takes about 7 minutes a stop, and you have a part in every job.</p><p>The voice in the calls is a computer voice, just for this test.</p><p>Watch for two things. Does your child want to do the next job? And can you answer the question at the end of each stop from what they told you?</p></details>`,
  big(d?'Carry on':"Let's go",'list')+(d?lnk('Start again from zero','zero'):''),0);},
 list(){const all=STOPS.every(isDone);draw(`<h1>${all?'All jobs done!':'Where to, boss?'}</h1>${STOPS.map((s,i)=>`<button class="row ${isDone(s)?'done':''}" data-a="stop" data-i="${i}"><img src="${s.photo}" alt=""><span><h3>${esc(s.name)}</h3><small>${isDone(s)?'✓ '+jobOf(s):esc(s.place)}</small></span></button>`).join('')}<p class="sub">Any order works. You choose.</p>`,all?big('See your certificate','cert'):'');},
 find(s){draw(`<div><p class="kick">${esc(s.place)}</p><h1>${esc(s.name)}</h1></div>${photo(s.photo,s.name)}<div class="look"><h3>Lead the way</h3><p>${esc(s.find)}</p></div>`,big("We're in front of it",'go','data-v="call"'));},
 call(){app.innerHTML=`<div class="call"><p class="sub">Incoming call</p><h1>Unknown number</h1><div class="ring on">${TEL}</div><ul class="todo"><li><span class="n">1</span>Turn the sound down low</li><li><span class="n">2</span>Tap Answer</li><li><span class="n">3</span>Hold the phone to your ear</li></ul><div class="pair"><button class="no" data-a="find"><i>${TEL}</i>Not now</button><button data-a="answer"><i>${TEL}</i>Answer</button></div></div>`;ringing();},
 calling(s){app.innerHTML=`<div class="call"><p class="sub">Shh. Only you can hear this.</p><h1>Unknown number</h1><p class="clock" id="ck">0:00</p>${S.read?`<div class="words">${s.call.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:`<div class="ring on">${TEL}</div>`}${lnk(S.read?'Hide the words':'Show the words','read')}<div class="pair"><button class="no" data-a="hang"><i>${TEL}</i><span>Hang up</span></button></div></div>`;},
 called(s){me().heard=1;draw(`<div class="stage"><p class="sub">Call ended</p><h1>Got all that?</h1><p class="say">Don't tell the grown-ups yet. Just say: “Follow me.”</p></div>`,big('Find your proof','go','data-v="proof"')+lnk('Hear the call again','answer'));},
 proof(s){const p=s.proof,a=me().proof,c=p.choose&&a!=null?p.choose[a]:null,ok=p.pick?a===p.right:a!=null;draw(`<h2>${esc(p.say)}</h2>${photo(p.found?s.photo:s.look,s.name)}
   ${p.pick?`<div class="opts">${p.pick.map((t,i)=>`<button data-a="proof" data-n="${i}" aria-pressed="${a===i}">${t}</button>`).join('')}</div>`:p.choose?`<div class="opts two">${p.choose.map(([t],i)=>`<button data-a="proof" data-n="${i}" aria-pressed="${a===i}">${esc(t)}</button>`).join('')}</div>`:a==null?`<div class="opts"><button data-a="proof" data-n="0">${p.found}</button></div><p class="sub">${p.home}</p>`:''}
   ${a!=null?`<p class="tell" aria-live="polite">${esc(c?c[1]:ok?p.yes:p.no)}</p>`:''}`,big(ok?'Start the job':'Look closely first','go',`data-v="job" ${ok?'':'disabled'}`));},
 job(s){const c=s.proof.choose&&me().proof!=null?s.proof.choose[me().proof][0]:'';draw(`<div class="job"><p>You're the</p><h1>${s.job}</h1><p>${esc(s.brief)}</p></div><h3>Your notes</h3>${notes(s)}
   <details><summary>Grown-ups: your part</summary><ul>${s.secret.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details><details><summary>Shy, or in a quiet place?</summary><p>${esc(s.quiet)}</p></details>`,
   big(c?`Sell ${c.toLowerCase()}`:"I'm ready",'tool')+lnk('I want a different job: liar','liarjob'));},
 court(s){const t=S.t||0,R=[['Egypt speaks','Why should it go home?',60],['The museum speaks','Why should it stay?',60],['Egypt: last word','One best reason. Make it count.',20]],r=R[t];if(r){draw(`<div class="stage"><span class="air off">${t+1} of 3</span><h1>${r[0]}</h1><p class="say">${r[1]}</p><p class="clock" id="ck">${clock(r[2])}</p></div>${t!==1?notes(s):''}`,big('Start the clock','tick',`data-s="${r[2]}"`)+lnk('Skip','turn'));}
   else draw(`<h1>Who won?</h1><p class="say">Shake hands first. Then agree on it together.</p><div class="opts two"><button data-a="verdict">It goes to Egypt</button><button data-a="verdict">It stays here</button><button data-a="verdict">They share it</button><button data-a="verdict">We can't agree!</button></div><p class="sub">There's no right answer. Real lawyers are still arguing.</p>`,'');},
 auction(s){const b=S.t||0,w=s.proof.choose[me().proof||0][0].toLowerCase();if(b>=0)draw(`<div class="stage"><p class="say" style="min-height:0">${b?'Who gives me more?':`Ladies and gentlemen: ${esc(w)}!`}</p><p class="bid">£${b.toLocaleString('en-GB')}</p><div class="opts bids" style="width:100%">${[10,100,1000,10000,100000].map(x=>`<button data-a="bid" data-n="${x}">+£${x.toLocaleString('en-GB')}</button>`).join('')}</div><p class="sub" id="gv" aria-live="polite">${b?'No more bids? Hit the hammer, three times.':'Give a reason. When they bid, tap it in.'}</p></div>${notes(s)}`,big('Hammer!','hammer',b?'':'disabled'));
   else draw(`<div class="stage"><p class="sold">SOLD!</p><p class="bid">£${(-b).toLocaleString('en-GB')}</p><p class="tell">The soldier from the drawer? He really sold for £735,000. ${-b>735000?'You beat the real auction!':'Somebody got a bargain today.'}</p></div>`,big('Done','go','data-v="ask"'));},
 live(s){draw(`<div class="stage"><span class="air off" id="air">OFF AIR</span><p class="clock" id="ck">1:15</p><p class="say" id="cue">Microphone ready? Any hand will do.</p></div>${notes(s)}`,big('Go live','air')+lnk('Skip','go','data-v="ask"'));},
 liar(s){draw(`<div class="job"><p>You're the</p><h1>Liar</h1><p>Tell the story to your grown-ups. Hide one lie in it. Can they catch it?</p></div><h3>All of these are true</h3>${notes(s)}<p class="tell">Best trick: change something small. And keep a straight face.</p>`,big('They caught me','lie','data-n="0"')+big('I fooled them!','lie','data-n="1"')+lnk(`Back to ${s.job.toLowerCase()}`,'go','data-v="job"'));},
 ask(s){const o=me().open;draw(`<p class="kick">Grown-ups, this one's for you</p><h1>${esc(s.ask)}</h1>${o?`<p class="tell">${esc(s.answer)}</p>`:`<p class="say">You can only use what ${esc(S.name||'your guide')} told you. No phones, no signs!</p>`}`,o?big('They knew it!','go','data-v="snap"')+lnk("They didn't. I'll explain it again",'go','data-v="snap"'):big('Show the answer','open'));},
 snap(s){const p=PIC[s.id];draw(`<h2>${esc(me().liar?'Show us your most honest face.':s.snap)}</h2>${p?`<img class="shot" src="${p}" alt="Your photo">`:''}<label class="cam" ${p?'style="min-height:0;grid-auto-flow:column"':''}>${CAM}<b style="font-size:22px">${p?'Take it again':'Take the photo'}</b><input type="file" accept="image/*" capture="environment" id="file"></label>${p?'':'<p class="sub">Or film it with your own camera. The photo stays on this phone.</p>'}`,big(p?'Job done':'Skip the photo','jobdone'));},
 cert(){draw(`<div class="cert"><p style="font-weight:700">This is to say that</p><input id="nm" maxlength="18" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><p style="font-weight:700">is not a tourist any more. Jobs done:</p><ul>${STOPS.filter(isDone).map(s=>`<li>${PIC[s.id]?`<img src="${PIC[s.id]}" alt="">`:''}<span><b>${jobOf(s)}</b><br><small>${esc(s.name)}</small></span></li>`).join('')}</ul></div><div class="job"><p>One last job, for tonight</p><h2>Be the guide for somebody who wasn't there.</h2></div>
  <details><summary>For the grown-up: what to tell Claude</summary><p>1. Which job did they like best, and which one fell flat?</p><p>2. Did they listen to the whole call?</p><p>3. Could you answer the three questions?</p><p>4. Did anybody feel silly?</p></details>`,big('Back to the stops','list')+lnk('Start again from zero','zero'));}
};
/* photos: small copies, on this phone only */
let PIC={};try{PIC=JSON.parse(localStorage.getItem(KEY+'-pics')||'{}');}catch(e){}
function shrink(f){const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);PIC[STOPS[S.i].id]=c.toDataURL('image/jpeg',.8);try{localStorage.setItem(KEY+'-pics',JSON.stringify(PIC));}catch(e){}URL.revokeObjectURL(u);render();};im.onerror=()=>URL.revokeObjectURL(u);im.src=u;}
function render(){stop();(V[S.v]||V.start)(STOPS[S.i]);save();}
let POP=false;
function go(v,i){S.v=v;if(i!=null)S.i=i;S.t=0;if(!POP)try{history.pushState({v:S.v,i:S.i},'');}catch(e){}render();}
addEventListener('popstate',e=>{const z=document.getElementById('zoom');if(z){z.remove();return;}const t=e.state;let v=t?t.v:'start';if(v==='calling'||v==='call')v='find';POP=true;go(v,t?t.i:0);POP=false;});
function play(s){awake();AU=new Audio(`audio/${s.id}.mp3`);AU.ontimeupdate=()=>{const c=document.getElementById('ck');if(c)c.textContent=clock(AU.currentTime);};
  AU.onended=()=>{buzz([80,60,80]);tone(480,0,.25,.1);tone(480,.4,.25,.1);S.read=false;go('called');};AU.onerror=()=>{if(!S.read){S.read=true;V.calling(s);}};AU.play().catch(()=>{});}
/* a clock that counts down; each(second left), end() */
function count(n,each,end){clearInterval(T);const t0=Date.now();let last=n;T=setInterval(()=>{const l=n-Math.floor((Date.now()-t0)/1000);if(l===last)return;last=l;const c=document.getElementById('ck');if(c)c.textContent=clock(Math.max(0,l));if(each)each(l);if(l<=0){clearInterval(T);T=null;end();}},200);}
let HAM=0;
const A={
 list(){go('list');},stop(b){S.i=+b.dataset.i;const m=me();delete m.open;delete m.proof;go('find',S.i);},go(b){go(b.dataset.v);},find(){go('find');},cert(){go('cert');},
 answer(){S.read=false;go('calling');play(STOPS[S.i]);},
 read(){S.read=!S.read;const t=AU;V.calling(STOPS[S.i]);AU=t;},
 hang(b){if(!b.dataset.sure){b.dataset.sure=1;b.lastElementChild.textContent='Sure? Tap again';return;}go('called');}, // two taps: a cheek can press it
 proof(b){me().proof=+b.dataset.n;const s=STOPS[S.i],ok=!s.proof.pick||s.proof.right===me().proof;ok?ding():tone(200,0,.3);render();const m=$('.main');m.scrollTop=m.scrollHeight;},
 tool(){me().liar=false;awake();go(STOPS[S.i].tool);},liarjob(){me().liar=true;go('liar');},
 tick(b){b.disabled=true;b.textContent='Speak now!';ding();count(+b.dataset.s,l=>{if(l>0&&l<=5)tone(600,0,.1);},()=>{ding();buzz(200);A.turn();});},
 turn(){S.t=(S.t||0)+1;render();},verdict(){ding();go('ask');},
 bid(b){S.t=(S.t||0)+ +b.dataset.n;if(S.t>1e6){S.t=1e6;}HAM=0;tone(700+Math.min(600,S.t/1500),0,.15);render();if(S.t===1e6)document.getElementById('gv').textContent="That's all their money!";},
 hammer(){bang();HAM++;const g=document.getElementById('gv');if(HAM<3){g.textContent=HAM===1?'Going once…':'Going twice…';g.className='say';return;}HAM=0;S.t=-S.t;render();ding();},
 air(b){b.disabled=true;b.textContent='Get ready…';let n=3;const c=document.getElementById('ck');c.textContent=n;tone(500,0,.15);T=setInterval(()=>{n--;if(n>0){c.textContent=n;tone(500,0,.15);return;}clearInterval(T);tone(900,0,.5);const a=document.getElementById('air');a.textContent='LIVE';a.className='air';b.disabled=false;b.textContent='And cut!';b.dataset.a='cut';const q=document.getElementById('cue'),L=75;q.textContent=CUES[0];c.textContent=clock(L);count(L,l=>{q.textContent=CUES[Math.min(CUES.length-1,Math.floor((L-l)/15))];},A.cut);},1000);},
 cut(){ding();buzz(200);go('ask');},lie(){ding();go('ask');},open(){me().open=1;render();},
 jobdone(){me().done=1;ding();go(STOPS.every(isDone)?'cert':'list');},
 back(){if(history.state)history.back();else go('start');},
 zero(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear everything';return;}S=NEW();PIC={};try{localStorage.removeItem(KEY+'-pics');}catch(e){}go('list');},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','The whole photo');z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(z);
  const im=z.firstChild,fit=()=>{const k=Math.max(z.clientHeight/im.naturalHeight,z.clientWidth/im.naturalWidth);im.style.height=Math.round(im.naturalHeight*k)+'px';z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;};im.complete?fit():im.onload=fit;try{history.pushState({v:S.v,i:S.i},'');}catch(e){}},
 unzoom(){history.back();}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('change',e=>{if(e.target.id==='file'&&e.target.files[0])shrink(e.target.files[0]);});
document.addEventListener('input',e=>{if(e.target.id==='nm'){S.name=e.target.value.trim();save();}});
// opened again in the middle of a call or a job: go back to the start of that part
if(S.v==='calling'||S.v==='call')S.v='find';if(S.v==='live'||S.v==='court'||S.v==='auction')S.v='job';S.t=0;
if(S.v!=='start')try{history.replaceState({v:S.v,i:S.i},'');}catch(e){}
render();
