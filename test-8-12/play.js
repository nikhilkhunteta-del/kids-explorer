'use strict';
/* Each stop: find, then four steps: 1 the secret call, 2 spot it (messages), 3 the mission (code, mood or time), 4 the photo. Every stop gives a clue about the caller. At the end: who is calling, and the certificate. */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-missions';
const NEW=()=>({v:'start',i:0,at:{},name:'',q:false});
let S=NEW(),T=null,AU=null,CALLED=false;try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const me=()=>S.at[STOPS[S.i].id]||(S.at[STOPS[S.i].id]={}),isDone=s=>!!(S.at[s.id]||{}).done;
const TEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.3 1z"/></svg>';
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#ffd84d" stroke-width="1.8" stroke-linejoin="round" d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4" fill="none" stroke="#ffd84d" stroke-width="1.8"/></svg>';
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`,lnks=(...l)=>`<div class="lnks">${l.filter(Boolean).join('')}</div>`;
const photo=(src,alt,c='')=>`<button class="ph ${c}" data-a="zoom" data-src="${src}" aria-label="See the whole photo: ${esc(alt)}"><img src="${src}" alt="${esc(alt)}"><span>Tap to zoom</span></button>`;
/* messages: {t} or {pic,alt} from the caller, {me} from the child, {lv} a line between; the last ones are new */
const chat=(l,fresh=0)=>`<div class="chat">${l.map((m,i)=>{const n=i>=l.length-fresh?` new" style="animation-delay:${(i-l.length+fresh)*.55+.1}s`:'';return m.lv?`<p class="lv${n}">${m.lv}</p>`:m.pic?`<div class="bub pic${n}">${photo(m.pic,m.alt)}</div>`:`<p class="bub${m.me?' me':''}${n}">${esc(m.me||m.t)}</p>`;}).join('')}</div>`;
const pics=(q,a,bad)=>`<div class="opts ${q.length>2&&q.join('').length<32?'':q.length>2?'one':'two'}">${q.map((t,i)=>`<button data-a="${a}" data-n="${i}" ${bad===i?'class="bad"':''}>${esc(t)}</button>`).join('')}</div>`;
const snapBtn=(k,t)=>`<label class="big cambtn">${CAM}<b>${t}</b><input type="file" accept="image/*" capture="environment" data-k="${k}"></label>`;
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
function ringing(){const one=()=>{for(const a of[0,.4])for(const f of[400,450])tone(f,a,.3,.1);buzz([300,150,300]);};one();T=setInterval(one,2400);}
function stop(){clearInterval(T);T=null;if(AU){AU.onended=null;AU.pause();AU=null;}buzz(0);}
/* the screen stays on during a call and a job */
let WL=null;const awake=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{WL=w;},()=>{});}catch(e){}};
const STEP={find:0,call:1,calling:1,called:1,spot:2,code:3,mood:3,time:3,fool:3,snap:4};
const who=()=>S.q?QUEEN:STOPS[S.i],clues=()=>STOPS.filter(isDone);
function draw(main,act,top=1){const n=STEP[S.v];app.innerHTML=`${top?`<div class="top"><button class="bk" data-a="back" aria-label="Back"><svg viewBox="0 0 12 18" width="11" height="17" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${n?`<div class="tabs" aria-label="Step ${n} of 4">${['Secret call','Spot it','Mission','Photo'].map((t,i)=>`<i class="${i+1<n?'was':i+1===n?'now':''}">${t}</i>`).join('')}</div>`:''}</div>`:''}<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;}
const down=()=>{const m=$('.main');m.scrollTop=m.scrollHeight;m.querySelectorAll('img').forEach(i=>{if(!i.complete)i.onload=()=>{m.scrollTop=m.scrollHeight;};});};
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const unknown=`<div class="from"><i>?</i><b>Unknown number</b></div>`;
const V={
 start(){const d=STOPS.some(isDone);draw(`<div style="display:grid;gap:12px;padding-top:max(20px,env(safe-area-inset-top))"><p class="kick">Kids Explorer · Ages 8 to 12 · Test page</p><h1>Secret missions</h1><p class="say">Today, somebody is going to call you. Who? That's for you to find out.</p></div>
  <ol class="steps"><li><b>A secret call</b><span>Only you hear it.</span></li><li><b>Spot it</b><span>Easy, hard, nearly impossible.</span></li><li class="hot"><b>Your mission</b><span>A different one at every stop.</span></li><li><b>Photo</b><span>Send proof that you did it.</span></li></ol>
  <details><summary>For the grown-up trying this out</summary><p>Your child does nearly everything alone, and headphones are fine. You're only needed once, for a minute, at Trafalgar Square.</p><p>You can test it at home with the photos in the messages. It takes about 8 minutes a stop.</p><p>The voice in the calls is a computer voice, just for this test.</p></details>`,
  big(d?'Carry on':"I'm ready",'list')+(d?lnk('Start again from zero','zero'):''),0);},
 list(){const n=clues().length;draw(`<h1>${n===3?'All missions done!':'Where are you?'}</h1>${STOPS.map((s,i)=>`<button class="row ${isDone(s)?'done':''}" data-a="stop" data-i="${i}"><img src="${s.photo}" alt=""><span><h3>${esc(s.name)}</h3><small>${isDone(s)?'✓ '+s.title:esc(s.place)}</small></span></button>`).join('')}
   <button class="row mys ${S.solved?'done':''}" data-a="who"><i>${S.solved?'<img src="img/caller.jpg" alt="">':'?'}</i><span><h3>Who is calling?</h3><small>${S.solved?'✓ Solved':n===3?'You have all 3 clues!':`${n} of 3 clues. One at every stop.`}</small></span></button><p class="sub">Any order works.</p>`,n===3&&!S.solved?big('Who is calling?','who'):n?big('See your certificate','cert'):'');},
 find(s){draw(`<div><p class="kick">${esc(s.place)}</p><h1>${esc(s.name)}</h1></div>${photo(s.photo,s.name)}<div class="look"><h3>Lead the way</h3><p>${esc(s.find)}</p></div>`,big("We're in front of it",'go','data-v="call"'));},
 call(){app.innerHTML=`<div class="call"><p class="sub">Incoming call</p><h1>${S.q?'The chess queen':'Unknown number'}</h1>${S.q?'<div class="ring on face"><img src="img/caller.jpg" alt=""></div>':`<div class="ring on">${TEL}</div>`}${S.q?'':`<ul class="todo"><li><span class="n">1</span>Turn the sound down low</li><li><span class="n">2</span>Tap Answer</li><li><span class="n">3</span>Hold the phone to your ear</li></ul>`}<div class="pair"><button class="no" data-a="${S.q?'after':'find'}"><i>${TEL}</i>Not now</button><button data-a="answer"><i>${TEL}</i>Answer</button></div></div>`;ringing();},
 calling(){const s=who();app.innerHTML=`<div class="call"><p class="sub">${S.q?'It was her all the time!':'Shh. Only you can hear this.'}</p><h1>${S.q?'The chess queen':'Unknown number'}</h1><p class="clock" id="ck">0:00</p>${S.read?`<div class="words">${s.call.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:S.q?'<div class="ring on face"><img src="img/caller.jpg" alt=""></div>':`<div class="ring on">${TEL}</div>`}${lnk(S.read?'Hide the words':'Show the words','read')}<div class="pair"><button class="no" data-a="hang"><i>${TEL}</i><span>Hang up</span></button></div></div>`;},
 called(s){me().heard=1;draw(`<div class="stage"><p class="sub">Call ended</p><h1>You have messages</h1><p class="say">From the same number.</p></div>`,big('Read them','go','data-v="spot"')+lnk('Hear the call again','answer'));ping();},
 /* spot it: three levels, a clue when asked, stop when you like */
 spot(s){const m=me(),r=m.sp||(m.sp=[]),k=r.length,l=[{t:s.intro},{pic:s.look,alt:s.name}];let f=k||m.cl||m.bad!=null?0:3;
  s.spots.forEach((q,i)=>{if(i>k)return;l.push({lv:LEVEL[i]},{t:q.q});if(i<k)l.push({me:r[i]===2?'I can’t find it':q.pick?q.pick[q.right]:'Found it!'},{t:r[i]===2?'Never mind. '+q.yes:q.yes});});
  const q=s.spots[k];if(q){if(k&&!m.cl&&m.bad==null)f=3;if(m.cl){l.push({me:'A clue, please'},{t:q.clue});if(q.pic)l.push({pic:q.pic,alt:'A clue'});}if(m.bad!=null){l.push({me:q.pick[m.bad]},{t:q.no});}if(m.cl||m.bad!=null)f=1;}
  else{const n=r.filter(x=>x!==2).length;l.push({t:n===3?'Three out of three! I’m impressed.':n?'Good. Your eyes will do.':'Hmm. Let’s see if you’re good at this, then.'});f=2;}
  draw(unknown+chat(l,f),q?(q.pick?pics(q.pick,'pick',m.bad):big('Found it!','got'))+lnks(m.cl?'':lnk('A clue, please','clue'),lnk("I can't find it",'miss'),k?lnk('Straight to the mission','tomission'):''):big('Start the mission','tomission'));down();},
 /* mission: the code */
 code(){const m=me(),c=CODE[m.ms||0];if(!c){const t=hiero(S.name);draw(`${chat([{t:S.name?'That’s you, in picture writing. A king would be jealous.':'Last one. Write your own name, in a ring, like a king.'}])}${ring(t)}<input id="nm" class="name" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><p class="sub">This is how visitors do it today. Real Egyptian writers often left the vowels out!</p>`,big('Done','go','data-v="snap"'));return;}
  const w=m.w||0,all=w>=c.word.length,g=[...c.signs];draw(`${chat(all?[{t:c.yes}]:[{t:c.say}],all?1:0)}${all&&c.ring?photo('img/ring.jpg','The king’s name on the stone','wide'):''}<div class="code ${c.ring?'ringed':''}">${g.map((x,i)=>`<span class="${i===w?'now':''}"><i>${x}</i><b>${i<w?c.word[i]:'?'}</b></span>`).join('')}</div>${all?'':`<div class="keys">${SIGNS.map(([a,x],i)=>`<button data-a="key" data-n="${i}" aria-label="Sign for ${a}"><i>${x}</i><b>${a.length>1&&a!=='M'?a.split('').join(' '):a}</b></button>`).join('')}</div>`}`,all?big(c.ring?'Now my name':'Next: the king’s name','nextcode'):lnks(lnk('Help me with this one','keyhelp'),lnk('Skip','nextcode')));},
 /* mission: the moods */
 mood(s){const m=me(),k=m.ms||0,t=s.moods[k];if(!t){const l=s.moods.map((x,i)=>PIC['mood'+i]?`<figure><img src="${PIC['mood'+i]}" alt="${x}"><figcaption>${x}</figcaption></figure>`:'').join('');draw(`${chat([{t:'Good hunting!'},{t:'Now show somebody. Would they choose the same moods?'},{t:'Nobody knows what the carver was thinking. Your guess is as good as anybody’s.'}],3)}${l?`<div class="moods">${l}</div>`:''}`,big('Next: the photo','go','data-v="snap"'));return;}
  const p=PIC['mood'+k];draw(`<p class="kick">${k+1} of 3</p><div class="job"><p>Find somebody who looks</p><h1>${t}</h1></div>${p?`<img class="shot" src="${p}" alt="Your photo">`:`<p class="say">${['Look at the eyes, not only the mouth.','Get down low. Look up at their faces.','Somebody here has had enough of sitting.'][k]}</p>`}`,p?big(k<2?'Next mood':'Done','nextmood')+lnk('Choose somebody else','nomood'):snapBtn('mood'+k,'Take their photo')+lnk('Found one, no photo','nextmood'));},
 /* mission: 1844 */
 time(s){const m=me(),k=Math.min(2,m.ms||0),q=TIME[k],ok=m.tk===k;draw(`${photo(q.pic,q.alt,'tall')}${chat([{t:q.say},...(m.cl3&&q.clue?[{t:q.clue}]:[]),...(m.tb!=null&&!ok&&q.pick?[{me:q.pick[m.tb]},{t:q.no}]:[]),...(ok?[{me:q.pick[q.right]},{t:q.yes}]:[])],m.tb!=null||ok?1:0)}`,q.pick?(ok?big('Next','nexttime'):pics(q.pick,'tpick',m.tb)):big("I'm in the right place",'go','data-v="fool"')+lnks(m.cl3?'':lnk('A clue, please','tclue'),lnk('Skip','go','data-v="fool"')));down();},
 fool(){const o=me().fo;draw(o==null?`<h2>Now find a <span style="white-space:nowrap">grown-up.</span> Can you fool them?</h2><p class="sub" style="font-size:19px">Read these out loud, with a straight face. Two are true, and one is a lie. Which one?</p><ol class="three">${FOOL.map((t,i)=>`<li class="${S.t&&i===1?'lie':''}">${esc(t)}</li>`).join('')}</ol>${S.t?'':lnk('Psst! Which one is the lie?','psst')}`:chat([{me:o?'I fooled them!':'They got it'},{t:o?'Ha! Well done. You’d be good at chess.':'Clever grown-up. Try it on somebody else.'},{t:'Nelson couldn’t see with one eye, but he never wore a patch.'}],2),o==null?`<div class="opts two"><button data-a="fooled" data-n="1">I fooled them!</button><button data-a="fooled" data-n="0">They got it</button></div>${lnk('No grown-up here: skip','go','data-v="snap"')}`:big('Next: the photo','go','data-v="snap"'));},
 snap(s){const p=PIC[s.id],t=s.id==='traf';draw(`${unknown}${chat([{t:s.snap},...(p?[{t:'Perfect. I knew I could count on you.'}]:[])],p?1:0)}${t?`<div class="then"><figure><img src="img/square-1844.jpg" alt="The square in 1844"><figcaption>1844</figcaption></figure>${p?`<figure><img src="${p}" alt="Your photo"><figcaption>Today</figcaption></figure>`:''}</div>`:p?`<img class="shot" src="${p}" alt="Your photo">`:''}${p?'':'<p class="sub">The photo stays on this phone.</p>'}`,p?big('Mission complete','jobdone')+`<label class="lnk">Take it again<input type="file" accept="image/*" capture="environment" data-k="${s.id}"></label>`:snapBtn(s.id,'Take the photo')+lnk('Skip the photo','jobdone'));},
 done(s){const n=clues().length;draw(`<div class="stage"><p class="kick">Mission complete</p><h1>${s.title}!</h1><p class="say">And you have a clue about your caller:</p><p class="tell">“${esc(s.clue)}”</p></div>`,n===3&&!S.solved?big('I have all 3 clues!','who'):big('Next stop','list'));},
 /* who is calling? */
 who(){const n=clues().length,all=n===3||S.t;draw(`<h1>Who is calling?</h1><div class="chat">${STOPS.map(s=>isDone(s)?`<p class="bub">“${esc(s.clue)}”</p>`:`<p class="bub lock">A clue is waiting: ${esc(s.name)}</p>`).join('')}</div>${S.w!=null&&!WHO[S.w].ok&&all?`<p class="tell" aria-live="polite">${esc(WHO[S.w].no)}</p>`:''}`,all?pics(WHO.map(w=>w.t),'guess',S.w):big('Get more clues','list')+(n?lnk("We're going home: I'll guess now",'early'):''));},
 after(){draw(`<div class="stage" style="gap:12px"><img class="queen" src="img/caller.jpg" alt="The chess queen, with one hand on her cheek"><h2>Case closed</h2><p class="tell">Nobody really knows why the queens hold their faces. Worried? Sad? Thinking hard? What do you say?</p></div>`,big('Your certificate','cert')+lnk('Hear her again','answerq'));},
 cert(){draw(`<div class="cert"><p style="font-weight:700">Top secret. This agent can be trusted:</p><input id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><div id="rg">${S.name?ring(hiero(S.name)):''}</div><ul>${clues().map(s=>`<li>${PIC[s.id]?`<img src="${PIC[s.id]}" alt="">`:''}<span><b>${s.title}</b><br><small>${esc(s.name)}</small></span></li>`).join('')}${S.solved?'<li><img src="img/caller.jpg" alt="" style="object-position:50% 12%"><span><b>Found the caller</b><br><small>But don’t tell anybody who it was!</small></span></li>':''}</ul></div>
  <details><summary>For the grown-up: what to tell Claude</summary><p>1. Which mission did they like best, and which one fell flat?</p><p>2. Spot it: too easy, or too hard?</p><p>3. Did they want to know who was calling? Did they guess?</p><p>4. What did they tell you afterwards, without being asked?</p></details><details><summary>Who took the photos</summary><p>Chess king and queen: Paul Hudson, CC BY 2.0, Wikimedia Commons (cropped).</p><p>Trafalgar Square, April 1844: William Henry Fox Talbot, The Museum of Fine Arts, Houston, public domain.</p><p>The other photos are credited in the London trails.</p></details>`,big('Back to the stops','list')+lnk('Start again from zero','zero'));}
};
/* photos: small copies, on this phone only */
let PIC={};try{PIC=JSON.parse(localStorage.getItem(KEY+'-pics')||'{}');}catch(e){}
function shrink(f,k){const u=URL.createObjectURL(f),im=new Image(),mx=k.startsWith('mood')?520:900;im.onload=()=>{const z=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;c.getContext('2d').drawImage(im,0,0,c.width,c.height);PIC[k]=c.toDataURL('image/jpeg',.78);keep();URL.revokeObjectURL(u);ping();render();};im.onerror=()=>URL.revokeObjectURL(u);im.src=u;}
const keep=()=>{try{localStorage.setItem(KEY+'-pics',JSON.stringify(PIC));}catch(e){}};
function render(){stop();(V[S.v]||V.start)(STOPS[S.i]);fit();save();}
let POP=false;
function go(v,i){S.v=v;if(i!=null)S.i=i;S.t=0;if(!POP)try{history.pushState({v:S.v,i:S.i},'');}catch(e){}render();}
addEventListener('popstate',e=>{const z=document.getElementById('zoom');if(z){z.remove();return;}const t=e.state;let v=t?t.v:'start';if(v==='calling'||v==='call')v=S.q?'after':'find';POP=true;go(v,t?t.i:0);POP=false;});
function play(s){awake();AU=new Audio(`audio/${s.id}.mp3?3`);AU.ontimeupdate=()=>{const c=document.getElementById('ck');if(c)c.textContent=clock(AU.currentTime);};
  AU.onended=()=>{buzz([80,60,80]);tone(480,0,.25,.1);tone(480,.4,.25,.1);S.read=false;go(S.q?'after':'called');};AU.onerror=()=>{if(!S.read){S.read=true;V.calling();}};AU.play().catch(()=>{});}
const A={
 list(){S.q=false;go('list');},stop(b){S.i=+b.dataset.i;S.q=false;S.at[STOPS[S.i].id]={done:me().done};go('find',S.i);},go(b){go(b.dataset.v);},find(){go('find');},cert(){go('cert');},after(){go('after');},
 answer(){S.read=false;go('calling');play(who());},answerq(){S.q=true;A.answer();},
 read(){S.read=!S.read;const t=AU;V.calling();AU=t;},
 hang(b){if(!b.dataset.sure){b.dataset.sure=1;b.lastElementChild.textContent='Sure? Tap again';return;}go(S.q?'after':'called');}, // two taps: a cheek can press it
 /* spot it */
 got(){A.next(1);},miss(){A.next(2);},next(v){const m=me();m.sp.push(v);m.cl=0;m.bad=null;v===1?ding():ping();render();},
 clue(){me().cl=1;ping();render();},pick(b){const m=me(),n=+b.dataset.n;if(n===STOPS[S.i].spots[m.sp.length].right)return A.next(1);m.bad=n;nope();render();},
 tomission(){const m=me();m.ms=0;m.w=0;m.tb=null;m.tk=null;m.cl3=0;m.fo=null;for(const k in PIC)if(STOPS[S.i].mission==='mood'&&k.startsWith('mood'))delete PIC[k];go(STOPS[S.i].mission);},
 /* the code */
 key(b){const m=me(),c=CODE[m.ms||0],w=m.w||0,x=[...c.signs][w];if(SIGNS[+b.dataset.n][1].includes(x)){m.w=w+1;m.w===c.word.length?ding():tone(700+w*70,0,.15);const y=$('.main').scrollTop;render();$('.main').scrollTop=m.w===c.word.length?0:y;}else{nope();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');}},
 keyhelp(){const c=CODE[me().ms||0],x=[...c.signs][me().w||0],b=app.querySelectorAll('.keys button')[SIGNS.findIndex(k=>k[1].includes(x))];b.classList.add('hint');b.scrollIntoView({block:'nearest'});},
 nextcode(){const m=me();m.ms=(m.ms||0)+1;m.w=0;render();},
 nextmood(){const m=me();m.ms=(m.ms||0)+1;ding();render();},nomood(){delete PIC['mood'+(me().ms||0)];keep();render();},
 /* 1844 */
 tpick(b){const m=me(),k=m.ms||0,n=+b.dataset.n;if(n===TIME[k].right){m.tk=k;m.tb=null;ding();}else{m.tb=n;nope();}render();},nexttime(){const m=me();m.ms=(m.ms||0)+1;m.tb=null;m.tk=null;render();$('.main').scrollTop=0;},tclue(){me().cl3=1;ping();render();},
 psst(){S.t=1;render();},fooled(b){me().fo=+b.dataset.n;ding();render();},
 jobdone(){me().done=1;ding();go('done');},
 who(){S.w=null;S.q=false;go(S.solved?'after':'who');},early(){S.t=1;render();},guess(b){S.w=+b.dataset.n;if(WHO[S.w].ok){S.solved=1;S.q=true;ding();go('call');}else{nope();render();down();}},
 back(){if(history.state)history.back();else go('start');},
 zero(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear everything';return;}S=NEW();PIC={};try{localStorage.removeItem(KEY+'-pics');}catch(e){}go('start');},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-label','The whole photo');z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(z);
  const im=z.firstChild,fit=()=>{const k=Math.max(z.clientHeight/im.naturalHeight,z.clientWidth/im.naturalWidth);im.style.height=Math.round(im.naturalHeight*k)+'px';z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;};im.complete?fit():im.onload=fit;try{history.pushState({v:S.v,i:S.i},'');}catch(e){}},
 unzoom(){history.back();}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('change',e=>{if(e.target.dataset.k&&e.target.files[0])shrink(e.target.files[0],e.target.dataset.k);});
document.addEventListener('input',e=>{if(e.target.id==='nm'){S.name=e.target.value.trim();save();const g=document.getElementById('rg')||$('.ringname');if(g)g.outerHTML=g.id?`<div id="rg">${S.name?ring(hiero(S.name)):''}</div>`:ring(hiero(S.name));fit();}});
// opened again in the middle of a call: go back to the start of that part
if(S.v==='calling'||S.v==='call')S.v=S.q?'after':'find';if(!V[S.v])S.v='start';S.t=0;
if(S.v!=='start')try{history.replaceState({v:S.v,i:S.i},'');}catch(e){}
render();
