'use strict';
/* Crumb's British Museum trail: words are in content.js, the list of recorded clips in audio.js. Made from the Marrakesh page; no GPS here, because it can't tell rooms apart */
const $=s=>document.querySelector(s),app=$('#app');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CERT=4,ALL=STOPS.length;
const LINES={...SAY};
STOPS.forEach(s=>{const L={story:s.story,story2:s.story2,spot:s.spot.say,spotted:s.spotted,fact:s.fact,here:s.here,back:s.back,pose:s.pose,quiz:s.quiz[0]};if(s.q)L.q=s.q.say;s.steps.forEach((t,i)=>{L['c'+(i+1)]=t.say;if(t.done)L['c'+(i+1)+'done']=t.done;});for(const k in L)LINES[s.id+'-'+k]=L[k];});
const PREVIEW=!/(^|\.)github\.io$|^localhost$/.test(location.hostname); // inside Claude there is no sharing or saving for no signal
/* ---------- saved state ---------- */
const KEY='crumb-british-museum-v1';
const NEW=()=>({ver:1,name:'',voice:true,words:false,done:{},skip:{},shut:{},reach:{},star:{},stars:0,met:false,sleep:false,certseen:false,heard:{},last:null,v:'setup',cur:null,ph:0,ui:{},n:0,at:0});
let S=NEW();
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j)S=Object.assign(S,j);}catch(e){}
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const find=id=>STOPS.find(s=>s.id===id),stop=()=>find(S.cur);
const nDone=()=>STOPS.filter(s=>S.done[s.id]).length;
const who=()=>S.name.trim()||'your child';
/* the child's name: a recording made for that name, else the one that says "explorer", else the phone's voice says it */
const slug=()=>S.name.trim().toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
const text=id=>NAMED[id]?NAMED[id].replace('{n}',S.name.trim()||'explorer'):LINES[id];
const clip=id=>{if(!NAMED[id])return AUDIO.has(id)?id:null;const k=id+'-'+slug();return slug()&&AUDIO.has(k)?k:AUDIO.has(id+'-explorer')?id+'-explorer':null;};
/* ---------- voice: the recorded clip if there is one, otherwise the phone's own voice ---------- */
const AU=new Audio();let QUEUE=[],LAST=[],TOK=0,VO=null;
function pickVoice(){try{const v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));VO=v.find(x=>/en.GB/i.test(x.lang)&&/female|libby|sonia|hazel|kate|serena/i.test(x.name))||v.find(x=>/en.GB/i.test(x.lang))||v[0]||null;}catch(e){}}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
let PAUSED=false;
const IC={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>'};
function talking(on){app.classList.toggle('talk',on);const h=$('#hear');if(h){h.innerHTML=on?IC.pause:IC.play;h.setAttribute('aria-label',(on?'Pause ':'Hear ')+GUIDE);}}
function hush(){TOK++;QUEUE=[];PAUSED=false;try{AU.pause();}catch(e){}try{speechSynthesis.cancel();}catch(e){}talking(false);}
function play(ids){hush();LAST=ids;const q=ids.filter(id=>text(id));if(!S.voice||!q.length)return;QUEUE=q;next(++TOK);}
function next(t){if(t!==TOK)return;const id=QUEUE.shift();if(!id){talking(false);return unlock();}talking(true);cue(id);
  const f=clip(id);if(!f)return phone(id,t);
  let over=false;const end=()=>{if(over)return;over=true;setTimeout(()=>next(t),220);};
  AU.onended=end;AU.onerror=()=>{if(over)return;over=true;phone(id,t);};AU.src=`audio/${f}.mp3`;
  const p=AU.play();if(p)p.catch(e=>{if(e&&e.name==='NotAllowedError'&&t===TOK){over=true;talking(false);}});}
// the story has two parts: the photo and the short words change with the second one
function cue(id){if(!/-story2?$/.test(id)||S.v!=='stop')return;const two=id.endsWith('2'),f=$('.pc[data-n]'),s=stop();if(f){const I=[...f.querySelectorAll('img')],k=I.findIndex(i=>i.classList.contains('on')),n=two?1:0;if(k!==n)slide(f,n-k);}
  if(!S.words){const b=$('.talkrow.st');if(b){b.querySelector('.say').outerHTML=bubble(two?s.box.story2:s.box.story);talking(true);more();}}}
function phone(id,t){if(!('speechSynthesis' in window)||!VO){pickVoice();if(!VO)return talking(false);}
  try{const u=new SpeechSynthesisUtterance(text(id));u.voice=VO;u.lang=VO.lang;u.rate=.92;u.pitch=1.35;u.onend=u.onerror=()=>setTimeout(()=>next(t),150);speechSynthesis.speak(u);}catch(e){talking(false);}}
let AC;function ding(ns){if(!S.voice)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();ns.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.5);});}catch(e){}}
/* ---------- which rooms are open: the closing dates in content.js, and "this room is closed" for today ---------- */
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const nice=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',...(d.slice(0,4)!==day().slice(0,4)?{year:'numeric'}:{})});
function room(s){const t=day();if((S.shut||{})[s.id]===t)return {k:'shut',t:'Closed today'};const c=(CLOSED[s.id]||[]).find(([a,b])=>t>=a&&t<=b);if(!c)return {k:'open'};
  if(c[2]==='maybe')return {k:'maybe',t:s.id==='hoo'?'The treasure may be away in France at the moment.':s.id==='chess'?'Some of the pieces may be away in France. There should still be plenty to see.':'Part of this room may be closed at the moment.'};return {k:'shut',t:`${s.id==='hoo'?'The treasure is in France':'Room closed'} until ${nice(c[1])}`};}
const isShut=s=>room(s).k==='shut'&&!S.done[s.id];
/* ---------- which stop next? the suggested order, starting from where he is ---------- */
const left=()=>ORDER.map(find).filter(s=>!S.done[s.id]&&!S.skip[s.id]&&!isShut(s));
function suggest(){const L=left();if(!L.length)return null;const i=ORDER.indexOf(S.last);return i<0?L[0]:L.find(s=>ORDER.indexOf(s.id)>i)||L[0];}
/* ---------- photos and drawings, kept on this phone only ---------- */
const DB=new Promise((ok,no)=>{try{const r=indexedDB.open('crumb-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no();}catch(e){no();}});DB.catch(()=>{});
const MINE={};
async function mine(id){if(MINE[id])return MINE[id];try{const d=await DB;const b=await new Promise(r=>{const q=d.transaction('p').objectStore('p').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r();});if(b)return MINE[id]=URL.createObjectURL(b);}catch(e){}}
async function put(id,b){MINE[id]=URL.createObjectURL(b);try{const d=await DB;d.transaction('p','readwrite').objectStore('p').put(b,id);}catch(e){}}
async function keep(id,file){const im=new Image(),u=URL.createObjectURL(file);await new Promise(r=>{im.onload=im.onerror=r;im.src=u;});let b=file;
  if(im.width){const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85))||file;}await put(id,b);}
/* ---------- building blocks ---------- */
let AUTO=[];
const MORE='<button class="more" id="more" data-a="more" aria-label="Scroll down to see more" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
function draw(cls,top,main,act){hush();clearInterval(SLT);app.className=cls;app.innerHTML=`<div class="zel"></div>${top}<div class="mid"><div class="main">${main}</div>${MORE}</div>${act?`<div class="act">${act}</div>`:''}`;
  $('.main').addEventListener('scroll',more,{passive:true});more();setTimeout(more,80);slides();}
// the bouncing arrow: there is more to see further down
function more(){const m=$('.main'),b=$('#more');if(m&&b)b.hidden=m.scrollHeight-m.clientHeight-m.scrollTop<=24;}
addEventListener('resize',more);document.addEventListener('load',()=>setTimeout(more,30),true);document.addEventListener('toggle',()=>setTimeout(more,30),true);
const words=(full,box)=>S.words||!S.voice||!box?full:box;
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`;
const lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`;
const cat=(p,c='')=>`<button class="cat ${c}" data-a="hear" aria-label="Hear ${GUIDE} again"><img src="chars/${p}.webp" alt=""></button>`;
const hearB=()=>S.voice?`<button class="hear" id="hear" data-a="hear" aria-label="Hear ${GUIDE}">${IC.play}</button>`:'';
// the play button never sits alone on a line
const bubble=t=>{const k=t.lastIndexOf(' ');return `<div class="say">${esc(t.slice(0,k+1))}<span class="nw">${esc(t.slice(k+1))}${hearB()}</span></div>`;};
const GU=t=>t.replace(/grown-up/g,'<span class="nw">grown-up</span>');
const says=(p,t,c='')=>`<div class="talkrow ${c}">${cat(p)}${bubble(t)}</div>`;
const ZOOM='<i class="zi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20M10.5 8v5M8 10.5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></i>';
const zoomB=(src,cap)=>`<button class="zm" data-a="zoom" data-src="${esc(src)}" data-cap="${esc(cap||'')}" aria-label="See the whole photo">${ZOOM}</button>`;
// the square photo card. o: kick (small line above), title, sub, cap (words in place of the name), tag, step (the four steps on top), pics (more photos that take turns), round (not edge to edge)
function card(p,s,o={}){const L=[p,...(o.pics||[]).filter(x=>x!==p)],t=o.title||o.cap||s.name;
  return `<figure class="pc ${o.round?'rnd':''}${o.step===2?' low':''}" ${L.length>1?'data-n="'+L.length+'"':''} ${o.hold?'data-hold="1"':''}>${L.map((x,i)=>`<img class="${i?'':'on'}" src="photos/${x}.jpg" alt="${esc(t)}" data-p="${x}" style="object-position:${FX[x]||'50% 50%'}">`).join('')}`+
   `<figcaption>${o.kick?`<em>${esc(o.kick)}</em>`:''}${esc(t)}${o.cap||o.sub===0?'':`<small>${esc(s.es)}</small>`}</figcaption>${o.tag||''}${zoomB(`photos/${p}.jpg`,t)}${L.length>1?`<div class="pdots">${L.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}${o.step!=null?strip(o.step):''}</figure>`;}
/* photos that take turns: every 4 seconds, or with a swipe; a touch stops them */
let SLT=0;
function slide(f,d){const I=[...f.querySelectorAll('img')],k=I.findIndex(i=>i.classList.contains('on')),n=(k+d+I.length)%I.length;I.forEach((x,i)=>x.classList.toggle('on',i===n));f.querySelectorAll('.pdots i').forEach((x,i)=>x.classList.toggle('on',i===n));const z=f.querySelector('.zm');if(z)z.dataset.src=`photos/${I[n].dataset.p}.jpg`;}
function slides(){const F=document.querySelectorAll('.pc[data-n]');if(!F.length)return;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&![...F].some(f=>f.dataset.hold))SLT=setInterval(()=>{if(!PIC)F.forEach(f=>slide(f,1));},4000);
  F.forEach(f=>{let x=null;f.style.touchAction='pan-y';f.onpointerdown=e=>{x=e.clientX;clearInterval(SLT);};f.onpointerup=e=>{if(x!=null&&Math.abs(e.clientX-x)>40){slide(f,e.clientX<x?1:-1);f.dataset.sw=Date.now();}x=null;};});}
const stampH=s=>`<div class="stamp"><i>${s.icon}</i>${esc(s.stamp)}</div>`;
const starP=()=>`<span class="pill star" aria-label="${S.stars||0} stars"><b>★</b> ${S.stars||0}</span>`;
const pawP=()=>`<button class="pill" data-a="book" aria-label="My stamps: ${nDone()} of ${ALL}">🐾 ${nDone()}/${ALL}</button>`;
const backP=t=>`<button class="pill bk" data-a="back" aria-label="Back">‹${t?' '+t:''}</button>`;
const childTop=back=>`<div class="top">${back?backP(''):''}${S.met?pawP():''}${S.met?starP():''}<span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`;
const grownTop=t=>`<div class="top">${t}<span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`;
/* the parts of a stop, in order: some stops have one question with a right answer (q) */
const parts=s=>['story','spot','spotted',...(s.q?['q']:[]),...s.steps.map((_,i)=>'c'+i),'win','photo'];
const STEPS=['Story','Spot it','Challenge','Photo'];
const stepOf=p=>p==='story'?0:p[0]==='s'?1:p==='photo'?3:2;
const stepPh=(s,k)=>{const P=parts(s);return k===0?0:k===1?1:k===3?P.length-1:3;};
// how far he has been at this stop: those steps can be tapped again
function strip(i){const s=stop(),R=S.done[s.id]?99:(S.reach||{})[s.id]||0;return `<div class="steps">${STEPS.map((t,k)=>{const ph=stepPh(s,k),ok=k!==i&&ph<=R,dn=k<i||!!S.done[s.id]&&k<3;return `<button class="${k===i?'on':dn?'ok':''}" ${ok?`data-a="step" data-k="${k}"`:'disabled'} ${k===i?'aria-current="step"':''}>${dn&&k!==i?'✓ ':''}${t}</button>`;}).join('')}</div>`;}
/* stars: once for each thing */
function award(key,n){S.star=S.star||{};if(S.star[key])return 0;S.star[key]=n;S.stars=(S.stars||0)+n;save();return n;}
/* ---------- moving between screens: every screen is a step in the phone's history, so its back button goes back one screen ---------- */
const SK='crumb-back';let STACK=[],OVER=false,CLOSING=false;
const snap=()=>({v:S.v,cur:S.cur,ph:S.ph,ui:JSON.parse(JSON.stringify(S.ui||{}))});
const keepStack=()=>{STACK=STACK.slice(-40);try{sessionStorage.setItem(SK,JSON.stringify(STACK));}catch(e){}};
try{if(history.state&&history.state.m)STACK=JSON.parse(sessionStorage.getItem(SK)||'[]');}catch(e){}
function push(){try{if(OVER){OVER=false;history.replaceState({m:1},'');}else history.pushState({m:1},'');return true;}catch(e){return false;}}
const VIEWS={setup:vSetup,welcome:vWelcome,hello:vHello,how:vHow,rules:vRules,map:vMap,walk:vWalk,check:vCheck,asleep:vAsleep,here:vHere,stop:vStop,cert:vCert,rest:vRest,bye:vBye,album:vAlbum,book:vBook,quiz:vQuiz};
const GROWN=['map','walk','check','setup'];
function render(){clearTimeout(LOCKT);LOCK=null;shut();(VIEWS[S.v]||vMap)();lock();}
function go(v,x,o={}){if(CLOSING)return setTimeout(()=>go(v,x,o),40);
  document.querySelectorAll('.conf').forEach(e=>e.remove());dropPic();const e=snap();const same=v===S.v&&!x;
  if(!same&&!o.keep){e.h=push();STACK.push(e);keepStack();}
  Object.assign(S,{v},x||{});if(S.v==='stop'){S.reach=S.reach||{};S.reach[S.cur]=Math.max(S.reach[S.cur]||0,S.ph);}
  save();AUTO=[];WAIT=0;render();const A=AUTO,k=TOK;if(!A.length)return;if(WAIT)setTimeout(()=>{if(TOK===k)play(A);},WAIT);else play(A);}
let WAIT=0;
function restore(){const e=STACK.pop();keepStack();if(!e)return;document.querySelectorAll('.conf').forEach(x=>x.remove());delete e.h;if(e.ui&&e.ui.run)e.ui={};Object.assign(S,e);save();AUTO=[];render();LAST=AUTO;}
addEventListener('popstate',()=>{CLOSING=false;if(OVER){OVER=false;dropPic();shut();return;}dropPic();shut();restore();});
function goBack(){const e=STACK[STACK.length-1];if(!e)return go(GROWN.includes(S.v)?'map':'book',{ui:{}},{keep:1});if(e.h){try{history.back();return;}catch(x){}}restore();}
// a photo or panel opened with a tap is also a step in the history: back closes it
function over(){if(OVER)return;try{history.pushState({m:1,o:1},'');OVER=true;}catch(e){}}
function closeOver(){dropPic();shut();if(OVER&&!CLOSING){CLOSING=true;setTimeout(()=>{CLOSING=false;},600);try{history.back();}catch(e){CLOSING=OVER=false;}}}
// the same screen again, in the same place, after a setting changed
function again(){const y=$('.main')?$('.main').scrollTop:0;AUTO=[];render();LAST=AUTO;const m=$('.main');if(m)m.scrollTop=y;}
/* ---------- listen first: story, spotted and stamp fact, the first time only ---------- */
let LOCK=null,LOCKT=null;
function lockKey(){if(!S.voice||S.v!=='stop'||!stop())return null;const p=parts(stop())[S.ph],k={story:'story',spotted:'spotted',win:'fact'}[p];return k&&!(S.heard||{})[S.cur+':'+k]?S.cur+':'+k:null;}
function lock(){LOCK=lockKey();if(!LOCK)return;const b=$('.act .big');if(!b){LOCK=null;return;}b.dataset.orig=b.innerHTML;b.textContent='🎧 Listen to '+GUIDE+' first…';b.disabled=true;b.classList.add('locked');
  document.querySelectorAll('.steps button:not([disabled])').forEach(x=>{x.disabled=true;x.dataset.lk=1;});
  // never stuck: if the sound can't play, the button opens anyway after the time it would have taken
  const k=LOCK,t=AUTO.filter(i=>text(i)).reduce((a,i)=>a+(AUDIO.get(clip(i))||text(i).length/11),0);LOCKT=setTimeout(()=>{if(LOCK===k)unlock();},(t*1.6+8)*1000);}
function unlock(){if(!LOCK)return;S.heard=S.heard||{};S.heard[LOCK]=1;LOCK=null;clearTimeout(LOCKT);save();const b=$('.act .big.locked');if(b){b.disabled=false;b.classList.remove('locked');b.innerHTML=b.dataset.orig;}document.querySelectorAll('.steps [data-lk]').forEach(x=>{x.disabled=false;delete x.dataset.lk;});}
/* ---------- the grown-ups' panel ---------- */
function shut(){const e=$('#sheet');if(e)e.remove();}
const asked=s=>`<details class="card"><summary>What ${esc(who())} will be asked</summary><ul>${s.answers.map(a=>`<li>${esc(a)}</li>`).join('')}${s.q?`<li>Question: “${esc(s.q.say.replace('Quick question! ',''))}” Answer: ${esc(s.q.opts.find(o=>o[2])[1])}.</li>`:''}</ul></details>`;
const history_=s=>`<details class="card"><summary>The real history</summary>${s.hist.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`;
const togg=()=>`<button class="opt" data-a="voice" aria-pressed="${S.voice}">${S.voice?'☑':'☐'} ${GUIDE}'s voice and sounds</button><button class="opt" data-a="words" aria-pressed="${S.words}">${S.words?'☑':'☐'} Read along: show every word ${GUIDE} says</button>`;
function sheet(){const old=$('#sheet .in'),y=old?old.scrollTop:0;shut();const s=['walk','check','asleep','here','stop','rest'].includes(S.v)?stop():null,d=document.createElement('div');d.id='sheet';
  const cur=s&&S.v!=='rest'&&!S.done[s.id];
  d.innerHTML=`<div class="in" role="dialog" aria-label="For grown-ups"><div class="gh"><h2>For grown-ups</h2><button class="pill" data-a="shut">Close</button></div>
  ${LOCK?`<button class="opt" data-a="unlock">🔓 Unlock Next (skip ${GUIDE}'s talking)</button>`:''}
  ${s?`<div class="card"><h2>Where is it?</h2><p><b>Room ${s.room}.</b> ${esc(s.where)}</p></div>${asked(s)}${history_(s)}`:''}
  <h3>All the stops: tap one to go there</h3><div class="chips">${ORDER.map((i,k)=>{const x=find(i);return `<button class="${S.done[i]?'ok':''} ${s&&s.id===i?'on':''}" data-a="goto" data-id="${i}"><b>${S.done[i]?'✓':k+1}</b><span>${esc(x.short)}<small>${isShut(x)?'Closed':'Room '+x.room}</small></span></button>`;}).join('')}</div>
  <h3>Change of plan</h3>${cur?`<button class="opt" data-a="closed">🚪 This room is closed</button><button class="opt" data-a="skip">⏭️ Skip this stop</button>`:''}${S.v!=='map'?`<button class="opt" data-a="map">🗺️ Choose another stop</button>`:''}
  ${nDone()?`<button class="opt" data-a="endday">🏁 We're done for today<small>You can carry on another day: the stamps are kept.</small></button>`:''}
  <h3>Settings</h3>${togg()}
  <button class="opt" data-a="setup">⚙️ How it works</button></div>`;
  d.onclick=e=>{if(e.target===d)closeOver();};document.body.append(d);d.querySelector('.in').scrollTop=y;}
/* ---------- the whole photo, full screen: pinch, drag or double tap; ✕ or the phone's back button closes it ---------- */
let PIC=null;
function openPic(src,cap){if(PIC)return;const d=document.createElement('div');d.id='pic';d.setAttribute('role','dialog');d.setAttribute('aria-label',cap||'Photo');d.innerHTML=`<img src="${esc(src)}" alt="${esc(cap)}" draggable="false"><p>${esc(cap)}</p><button class="x" data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(d);PIC=d;
  over();
  const im=d.firstChild,P=new Map();let k=1,x=0,y=0,g=null,tap=0,moved=0;
  const set=()=>{const mx=Math.max(0,(im.clientWidth*k-d.clientWidth)/2),my=Math.max(0,(im.clientHeight*k-d.clientHeight)/2);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));im.style.transform=`translate(${x}px,${y}px) scale(${k})`;};
  const mid=()=>{const v=[...P.values()];return v.length>1?{x:(v[0].x+v[1].x)/2,y:(v[0].y+v[1].y)/2,d:Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)}:{x:v[0].x,y:v[0].y,d:0};};
  const from=()=>{g=P.size?{...mid(),k,ox:x,oy:y}:null;};
  // keep the point under the fingers in the same place while the size changes
  const zoomTo=(n,cx,cy,o)=>{n=Math.max(1,Math.min(5,n));const wx=cx-d.clientWidth/2,wy=cy-d.clientHeight/2;x=wx-(o.x-d.clientWidth/2-o.ox)*n/o.k;y=wy-(o.y-d.clientHeight/2-o.oy)*n/o.k;k=n;set();};
  d.onpointerdown=e=>{if(e.target.closest('.x'))return;try{d.setPointerCapture(e.pointerId);}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===1)moved=0;else moved=99;from();};
  d.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const m=mid();moved=Math.max(moved,Math.hypot(m.x-g.x,m.y-g.y));zoomTo(g.d&&m.d?g.k*m.d/g.d:g.k,m.x,m.y,g);};
  d.onpointerup=d.onpointercancel=e=>{if(!P.delete(e.pointerId))return;if(!P.size&&moved<10){const t=Date.now();if(t-tap<320){tap=0;zoomTo(k>1?1:2.5,e.clientX,e.clientY,{x:e.clientX,y:e.clientY,ox:x,oy:y,k});}else tap=t;}from();};}
function dropPic(){if(PIC){PIC.remove();PIC=null;}}
/* ---------- grown-up screens ---------- */
let OFF={ok:false,n:0,t:0,none:false};
const offTxt=()=>OFF.none?'<b>Keep some signal</b>This browser can\'t save the page for use without internet.':OFF.ok?'<b>Ready without signal</b>Everything is saved on this phone.':`<b>Saving for no signal: ${OFF.t?Math.floor(100*OFF.n/OFF.t):0}%</b>Keep this open on Wi-Fi until it says Ready.`;
const gc=(i,b,s)=>`<div class="gc"><i>${i}</i><div><b>${b}</b>${s||''}</div></div>`;
function vSetup(){const p=Math.min(2,Math.max(0,(S.ui||{}).p|0)),n=suggest()||find(ORDER[0]),head=`<div><small class="kick">For the grown-up · ${p+1} of 3</small><h1>${GUIDE}'s British Museum trail</h1><p class="sub">For ages 5 to 8 · 8 stops</p></div>`,dots=`<div class="gdots" aria-label="Page ${p+1} of 3">${[0,1,2].map(k=>`<i class="${k===p?'on':''}"></i>`).join('')}</div>`;
  const top=grownTop(S.met||nDone()?`<button class="pill" data-a="map">‹ Stops</button>`:p?backP(''):'');
  if(p===0)return draw('g',top,head+`<h3>How it works</h3><ol class="gol"><li>${GUIDE} the mouse guides your child to 8 treasures, in any order</li><li>At each stop: a story, something to spot, a challenge and a photo. Some challenges are for the two of you</li><li>Between stops you carry the phone and find the next room. Your child looks at the museum, not the screen</li><li>Four stamps win the certificate. More stamps go on it too</li><li>Stories can't be skipped the first time, so your child really listens</li></ol>${dots}`,big('Next: before you start','spage','data-p="1"'));
  if(p===1)return draw('g',top,head+`<h3>Before you start</h3>${gc('🔉','Sound low, phone close to your child','People are quiet in the museum.')}${gc('🚪','Look for the room numbers','We tell you which room, and show you what to look for. If a room is closed, tap “This room is closed” and you get another stop.')}${gc('🎵','One stop has real mummies','You get a note first, and you can choose another stop instead.')}<div class="gc"><i>📶</i><div id="off">${offTxt()}</div></div>${gc('🙋','“Grown-ups” button at the top','Where the stop is, the answers, the real history, skip, voice on or off.')}${togg()}
    ${S.met||nDone()?lnk('Start again from the beginning','reset'):''}${dots}`,S.met?big('Back to the stops','map'):big('Next: the first stop','spage','data-p="2"'));
  draw('g',top,card(n.photo,n,{kick:`For the grown-up · 3 of 3 · Room ${n.room}`,title:'Find '+n.name.replace(/^The /,'the '),pics:n.pics})+`${roomBox(n)}<div class="card"><h2>Where to go</h2><p>${esc(n.where)}</p></div>${gc('🤝','Keep the phone until you\'re there',`Then your child gets it, and meets ${GUIDE}.`)}<div class="two">${lnk('Start somewhere else','map')}</div>${dots}`,big('We\'re in Room '+n.room,'arrived',`data-id="${n.id}"`));}
const roomBox=s=>`<div class="rm"><b>Room ${s.room}</b><span>${esc(s.gallery)}<small>${s.floor==='g'?'⬇️ Ground floor':'⬆️ Upstairs'}</small></span></div>`;
const noteBox=s=>{const r=room(s);return r.k==='open'||S.done[s.id]?'':`<div class="note">${r.k==='shut'?'🚪':'ℹ️'} ${esc(r.t)}</div>`;};
const rmB=s=>`<span class="km">Room<b>${s.room}</b></span>`;
const thumb=s=>`<img src="photos/${s.photo}.jpg" alt="" style="object-position:${FX[s.photo]||'50% 50%'}">`;
const row=s=>`<button class="row ${S.done[s.id]||isShut(s)?'done':''}" data-a="goto" data-id="${s.id}">${thumb(s)}<span>${esc(s.name)}<small>${S.done[s.id]?'✓ Stamp won':isShut(s)?esc(room(s).t):S.skip[s.id]?'Skipped for now':esc(s.es)}</small></span>${rmB(s)}</button>`;
function vMap(){const n=suggest(),last=S.last&&S.done[S.last]?find(S.last):null,k=nDone();
  draw('g',grownTop(`<button class="pill" data-a="book">🐾 ${k} of ${ALL}</button>`),
  `${S.ui.shut?`<div class="note">🚪 ${esc(S.ui.shut)} is marked as closed for today. Here's another stop.</div>`:''}${last&&!S.ui.shut?`<div class="ask">💬 On the way, ask ${esc(who())}:<br>“${esc(last.ask)}”<br><span style="font-weight:500;font-size:16px">Or: “Tell me the best thing you saw.”</span></div>`:''}
  <h1>${k||S.met?'Where next?':'Where do you start?'}</h1>
  ${n?`<div class="card sel">${thumb(n)}<div><h2>Next: ${esc(n.name)}</h2><p>${esc(n.es)}</p>${roomBox(n)}${big('Go here','goto',`data-id="${n.id}"`)}</div></div>`:`<div class="card"><h2>${k===ALL?'Every stop is done. Bravo!':'That\'s every stop for today. Bravo!'}</h2></div>`}
  <h2 style="margin-top:4px">All the stops</h2>${['g','u'].map(f=>`<h3>${f==='g'?'⬇️':'⬆️'} ${FLOORS[f]}</h3>`+ORDER.map(find).filter(s=>s.floor===f).map(row).join('')).join('')}
  <p class="sub">🗺️ <a href="https://www.britishmuseum.org/visit/museum-map" target="_blank" rel="noopener">The museum's own map</a> (needs signal)</p>
  <div class="seg" style="margin-top:6px"><button data-a="cert">🏅 Certificate</button><button data-a="album">📷 Photos</button></div>${k?`<div class="two">${lnk("We're done for today",'endday')}</div>`:''}`,'');}
function vWalk(){const s=stop(),r=room(s);draw('g',grownTop(`<button class="pill" data-a="map">‹ Stops</button>`),
  `${card(s.photo,s,{kick:nDone()?'Next stop':'Our adventure begins',pics:s.pics})}${roomBox(s)}${noteBox(s)}
  ${s.warn&&!S.done[s.id]?`<div class="card warn"><h2>Before you go in</h2><p>${esc(s.warn)}</p>${lnk('Choose another stop instead','skip')}</div>`:''}
  <div class="card"><h2>Where to go</h2><p>${esc(s.where)}</p><p>Can't find it? Ask a member of staff for Room ${s.room}.</p></div>
  ${asked(s)}${history_(s)}
  <div class="two">${lnk('🚪 This room is closed','closed')}${lnk('Choose a different stop','map')}</div>`,
  big(`We're in Room ${s.room}`,'check'));}
/* are we in the right place? the photo and two things to look for */
function vCheck(){const s=stop();S.ui.t=S.ui.t||{};draw('g',grownTop(backP('Back')),
  `<h1>Are you in the right place?</h1><div><h2>Can you see this?</h2>${card(s.photo,s,{kick:'Room '+s.room})}</div>
  ${s.see.map((t,i)=>`<button class="tk ${S.ui.t[i]?'on':''}" data-a="see" data-k="${i}" aria-pressed="${!!S.ui.t[i]}"><i>${S.ui.t[i]?'✓':''}</i>${esc(t)}</button>`).join('')}
  ${s.tip?`<div class="card">👉 ${esc(s.tip)}</div>`:''}<div class="card d"><b>Not the same?</b> ${esc(s.wrong)}</div><div class="two">${lnk('🚪 It\'s closed, or not here','closed')}</div>`,`<button class="big" id="ck" data-a="herenow"></button>`);checkBtn();}
function checkBtn(){const b=$('#ck');if(!b)return;const s=stop(),all=s.see.every((_,i)=>S.ui.t&&S.ui.t[i]);b.textContent=all?`Yes! Give the phone to ${who()}`:`We're here! Give the phone to ${who()}`;}
/* ---------- child screens: the first time ---------- */
const pgDots=i=>`<div class="pg">${[0,1,2,3].map(k=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>`;
// a mystery voice: the guide only appears on the next screen
function vWelcome(){draw('',`<div class="top"><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`,card('court',STOPS[0],{title:'The British Museum',sub:0,pics:['moai','chess','hoo']})+`<div class="talkrow solo">${bubble(words(LINES.welcome,BOX.welcome))}</div>${pgDots(0)}`,big("Who's talking?",'to','data-v="hello"'));AUTO=['welcome'];}
function vHello(){draw('',childTop(1),`${cat('wave','catbig')}<div class="talkrow solo">${bubble(words(LINES.hello,BOX.hello))}</div><label class="nm"><b>My name is</b><input type="text" id="nm" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Type your name" value="${esc(S.name)}"></label>${pgDots(1)}`,big("That's me!",'named'));AUTO=['hello'];}
function vHow(){const nm=S.name.trim();draw('',childTop(1),`<p class="hi">Hello, ${esc(nm||'explorer')}!</p><div class="how"><div class="s4">${[['📖','Story'],['👀','Spot it'],['🔍','Challenge'],['📷','Photo']].map(([e,t],i)=>`<div><em>${i+1}</em><i>${e}</i><b>${t}</b></div>`).join('')}</div><div class="minis one"><figure class="mini"><div style="background-image:url(frames/cert.webp)"><small>LONDON</small><b>Museum Explorer</b><span>${esc(nm||'You!')}</span></div></figure><p>Four stamps<br><b class="sst">=</b><br>your certificate!</p></div></div>${says('talk',words(LINES.how+' '+LINES.how2,BOX.how))}${pgDots(2)}`,big('Next','to','data-v="rules"'));AUTO=['nice','n-hello','how','how2'];}
function vRules(){draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px">${cat('whisper','catbig')}<div class="talkrow solo">${bubble(words(LINES.rules,BOX.rules))}</div></div>${pgDots(3)}`,big("Tails up, let's go!",'met'));AUTO=['rules'];}
/* ---------- child screens: every stop ---------- */
const night=(t,p,x='')=>`<div style="margin:auto 0;text-align:center"><button class="cat catbig zz" data-a="${x||'hear'}" aria-label="${GUIDE}, asleep"><img src="chars/sleep.webp" alt=""></button><h1 style="margin-top:16px">${t}</h1>${p?`<p style="font-size:20px">${p}</p>`:''}</div>`;
function vAsleep(){draw('n','',night(`Shh! ${GUIDE} is asleep.`,'','wake'),big(S.name.trim()?`${esc(S.name.trim())}, wake ${GUIDE} up!`:`Wake ${GUIDE} up!`,'wake'));}
function vHere(){const s=stop();if(!s)return vMap();const w=S.ui.woke,l=S.ui.back&&S.ui.back!==s.id?find(S.ui.back):null;draw('',childTop(1),card(s.photo,s,{kick:"We're here!",pics:s.pics})+says('wave',(l?l.back+' ':'')+s.here),big("Let's explore!",'start'));AUTO=[...(w?['wake']:[]),...(l?[l.id+'-back']:[]),s.id+'-here'];}
function vRest(){draw('n',`<div class="top"><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`,night(`Give me to ${GU('your grown-up')}! ${hearB()}`,'Eyes up, and stay close.'),big('Grown-up: where next?','map'));AUTO=['handover'];}
function vBye(){const ok=nDone()>=CERT;draw('',childTop(0),`<div style="margin:auto 0;display:grid;gap:14px">${cat('wave','catbig')}<div class="talkrow solo">${bubble(ok?LINES.bye:LINES['bye-early'])}</div></div>`,`<div class="duo"><button class="big w" data-a="cert">🏅 Certificate</button><button class="big w" data-a="album">📷 Photos</button></div>${big('Carry on exploring','map')}`);AUTO=[ok?'bye':'bye-early'];}
const gain=n=>n?`<span class="gain">★ +${n}</span>`:'';
const TWO='<span class="tag two2">👫 For two!</span>';
function vStop(){const s=stop();if(!s)return vMap();const P=parts(s),p=P[S.ph]||'story',u=S.ui=S.ui||{};let top=childTop(1),miss=u.miss?`<div class="note">${esc(LINES.missing)}</div>`:'';
  if(p==='story'){draw('',top,card(s.photo,s,{step:0,pics:[s.pic2||(s.pics||[])[0]||s.close],hold:S.voice})+says('talk',words(s.story+' '+s.story2,s.box.story),'st'),big('What can I spot?','next'));AUTO=[s.id+'-story',s.id+'-story2'];return;}
  if(p==='spot'){draw('',top,card(u.c?s.close:s.photo,s,{step:1,...(u.c?{cap:s.spot.cap}:{})})+says('point',s.spot.say),big(esc(s.spot.btn),'next')+`<div class="two">${u.c?'':`<span id="clue">${lnk('🔎 Show me a picture','clue')}</span>`}${lnk("Can't see it?",'missing')}</div>`);AUTO=[s.id+'-spot'];return;}
  if(p==='spotted'){draw('',top,card(s.close,s,{step:1,tag:`<span class="tag">👀 SPOTTED!${u.g?`<small>★ +${u.g}</small>`:''}</span>`})+says('celebrate',s.spotted,'st'),big(P[S.ph+1]==='q'?'Next':'My challenge!','next'));AUTO=[s.id+'-spotted'];return;}
  if(p==='q'){const W=u.w||[],ok=u.ok;
    draw('',top,card(s.photo,s,{step:2,kick:s.name,title:ok?'You got it!':'Quick question!',sub:0})+miss+says(ok?'celebrate':W.length?'encourage':'think',ok?LINES.right:W.length?LINES.wrong:s.q.say)+(ok?'':`${W.length?`<p class="qh">${esc(s.q.say.replace('Quick question! ',''))}</p>`:''}<div class="qa">${s.q.opts.map(([e,t],i)=>`<button data-a="answer" data-k="${i}" ${W.includes(i)?'disabled':''}><i>${W.includes(i)?'✗':e}</i>${esc(t)}</button>`).join('')}</div>`),ok?big('My challenge!','next'):'');
    AUTO=ok?['right']:W.length?['wrong']:[...(u.miss?['missing']:[]),s.id+'-q'];return;}
  if(p[0]==='c'){const i=+p.slice(1),t=s.steps[i],id=`${s.id}-c${i+1}`;let say=t.say,ids=[id],mid='',act='';const ps=t.pose||'think',cap={step:2,...(t.two?{tag:TWO}:{})};
    if(t.k==='do')act=big(esc(t.btn),'next');
    if(t.k==='pick')mid=`<div class="opts">${t.opts.map(([e,x],k)=>`<button class="o" data-a="pick" data-k="${k}"><i>${e}</i>${esc(x)}</button>`).join('')}</div>`;
    if(t.k==='code'){mid='<canvas class="dr code" id="cv" width="960" height="640" aria-label="Three boxes: draw a picture in each one with your finger"></canvas>';act=big(esc(t.btn),'star')+`<div class="two">${lnk('Swap: a clean page','wipe')}</div>`;}
    if(t.k==='still'){if(u.run){draw('',top,`<div style="margin:auto 0">${cat(ps,'catbig')}<div class="cd" id="cd">${t.secs}</div></div>`,'');return;}act=big('Go!','still');}
    if(u.miss)ids.unshift('missing');
    draw('',top,(t.k==='code'?strip(2):card(t.pic||s.photo,s,cap))+miss+says(ps,say)+mid,act);if(t.k==='code')code();AUTO=ids;return;}
  if(p==='win'){const pic=s.win||s.close,n=nDone();draw('',top,`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(2)}${miss}<div class="prize">${u.g?`<span class="gain big3">★ +${u.g} stars!</span>`:''}<div class="pola" id="mystar"><img src="photos/${pic}.jpg" alt="${esc(s.name)}" style="object-position:${FX[pic]||'50% 50%'}">${zoomB(`photos/${pic}.jpg`,s.name)}</div>${stampH(s)}<p>${n<CERT?`<b>${n} of ${CERT}</b> stamps for the certificate`:`<b>${n}</b> stamps on your certificate`}<br>★ ${S.stars||0} stars</p></div>${says('celebrate',words(s.fact,s.box.fact))}`,big('Photo time!','next'));
    AUTO=[...(u.miss?['missing']:['n-well'+(1+S.n%2)]),S.certseen?'more':'stamp',s.id+'-fact'];if(s.steps[0].k==='code')showStar();return;}
  draw('',top,`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(3)}${says(s.pic||'camera',s.pose)}${s.pnote?`<p class="note">${esc(s.pnote)}</p>`:''}<div class="post"><div id="mine">${postEmpty}</div><div class="lab"><b>${esc(s.name)}</b><small>LONDON</small></div></div>`,photoAct(s,!!MINE['photo-'+s.id]));
  AUTO=[s.id+'-pose'];showMine(s.id);}
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="#fff" stroke-width="2"/></svg>';
const postEmpty=`<div class="pe">${CAM}<span>Your photo goes here</span></div>`;
const take=(c,t,id)=>`<label class="${c}" aria-label="Take a photo">${t}<input type="file" accept="image/*" capture="environment" data-photo="${id}"></label>`;
const photoAct=(s,has)=>has?big('All done!','finish')+`<div class="two">${take('lnk','Take it again',s.id)}</div>`:`<div class="shoot">${lnk('Skip','finish')}${take('shut',CAM,s.id)}${(S.star||{})['p:'+s.id]?'<span></span>':'<span class="gain">★ +1 star</span>'}</div>`;
async function showMine(id){const u=await mine('photo-'+id),el=$('#mine');if(u&&el&&S.cur===id){el.innerHTML=`<img src="${u}" alt="Your photo">${zoomB(u,stop().name)}`;$('.act').innerHTML=photoAct(stop(),true);more();}}
async function showStar(){const u=await mine('star-'+S.cur),el=$('#mystar');if(u&&el)el.innerHTML=`<img src="${u}" alt="My secret code" style="background:#fff;object-fit:contain">${zoomB(u,'My secret code')}`;}
/* ---------- the notebook, photos and the picture of everything ---------- */
function vBook(){const nm=S.name.trim(),n=nDone();draw('',childTop(1),`<div class="bk1">${cat('wave')}<div>${nm?`<p class="hi">${esc(nm)}'s</p>`:''}<h1>Explorer Notebook</h1><p>${n} stamp${n===1?'':'s'} · ★ ${S.stars||0} stars</p><p><b>${n>=CERT?'🏅 You won your certificate!':`🏅 ${CERT-n} more for your certificate`}</b></p></div></div><h3 class="ink">My stamps: tap one to go there</h3><div class="stamps">${ORDER.map((i,k)=>{const s=find(i),d=S.done[i];return `<button class="${d?'d':''}" data-a="goto" data-id="${i}" aria-label="${esc(s.name)}${d?', stamp won':''}">${d?`<b>${esc(s.stamp)}</b><i>${s.icon}</i>`:`<i>${k+1}</i><small>${esc(s.short)}</small>`}</button>`;}).join('')}</div>`,
  `<div class="duo"><button class="big w" data-a="album">📷 My photos</button>${n>=3?`<button class="big w" data-a="quizgo">🎯 Quiz ${GU('my grown-up')}</button>`:`<button class="big w" data-a="cert">🏅 Certificate</button>`}</div>${big('Carry on exploring','carry')}`);}
async function vAlbum(){const nm=S.name.trim();draw('',childTop(1),`<h1>${nm?esc(nm)+"'s":'My'} photo album</h1><p>${nDone()} of ${ALL} stamps · ★ ${S.stars||0} stars. The photos stay on this phone only.</p><div id="al"></div><details class="cr"><summary>About this page, and who took the photos</summary><p>All from Wikimedia Commons, some cropped, with a ring drawn on three hints and two visitors' faces blurred. ${CREDITS.map(c=>`<a href="https://commons.wikimedia.org/wiki/${c[3].replace(/"/g,'%22')}" target="_blank" rel="noopener">${esc(c[0])}</a>: ${esc(c[1])}, ${esc(c[2])}`).join('; ')}.</p><p>History: the British Museum's website, National Museums Scotland and Wikipedia, checked December 2026.</p><p>This page was made by a family. It isn't from the British Museum, and the museum hasn't checked it.</p></details>`,big('🖼️ Make my collage','collage'));
  const g=async k=>{let h='';for(const s of STOPS){const u=await mine(k+s.id);if(u)h+=`<figure><img src="${u}" alt=""><figcaption>${esc(s.name)}</figcaption>${zoomB(u,s.name)}</figure>`;}return h;};
  const a=await g('photo-'),b=await g('star-'),el=$('#al');if(el)el.innerHTML=(a?`<div class="alb">${a}</div>`:'<div class="card">Photos you take at photo time appear here.</div>')+(b?`<h3 class="ink">My drawings</h3><div class="alb">${b}</div>`:'');more();}
const pic=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
const fonts=()=>Promise.all(['500','700','800'].map(w=>document.fonts.load(`${w} 40px B2`))).catch(()=>{});
let COL=null;
async function collage(){await fonts();const L=[];for(const s of STOPS){const u=await mine('photo-'+s.id)||await mine('star-'+s.id);if(u)L.push([s,u]);}
  const W=1080,pad=50,gap=28,cols=L.length>4?3:2,cw=(W-2*pad-gap*(cols-1))/cols,ch=cw*.92+80,rows=Math.ceil(L.length/cols),top=270,sy=top+(rows?rows*(ch+gap):110)+30,H=sy+70+2*250+90,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),F=(w,z)=>{x.font=`${w} ${z}px B2, sans-serif`;};
  x.fillStyle='#fdf3e1';x.fillRect(0,0,W,H);const C=['#27476f','#f3b02c','#b8322c'];for(let i=0;i<W/60;i++){for(const [y,d] of [[0,26],[H,-26]]){x.fillStyle=C[i%3];x.beginPath();x.moveTo(i*60,y);x.lineTo(i*60+60,y);x.lineTo(i*60+30,y+d);x.fill();}}
  try{const m=await pic('chars/wave.webp'),k=200/Math.max(m.width,m.height);x.drawImage(m,pad,50,m.width*k,m.height*k);}catch(e){}
  x.fillStyle='#33201a';F(800,60);x.fillText((S.name.trim()?S.name.trim()+"'s":'My')+' museum',pad+200,120);x.fillText('adventure',pad+200,182);F(500,30);x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),pad+200,228);
  for(let i=0;i<L.length;i++){const [s,u]=L[i],px=pad+(i%cols)*(cw+gap),py=top+Math.floor(i/cols)*(ch+gap);x.save();x.translate(px+cw/2,py+ch/2);x.rotate((i%2?1:-1)*(1.2+(i%3)*.6)*Math.PI/180);x.translate(-cw/2,-ch/2);x.shadowColor='#0003';x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle='#fff';x.fillRect(0,0,cw,ch);x.shadowColor='transparent';
    const b=cw*.04,w=cw-2*b,h=cw*.92-b;try{const m=await pic(u),k=Math.max(w/m.width,h/m.height),sw=w/k,sh=h/k;x.drawImage(m,(m.width-sw)/2,(m.height-sh)/2,sw,sh,b,b,w,h);}catch(e){}
    x.fillStyle='#33201a';x.textAlign='center';let z=cols===3?28:36;do{F(700,z);z-=2;}while(x.measureText(s.name).width>cw-20&&z>12);x.fillText(s.name,cw/2,ch-28);x.restore();}
  if(!L.length){F(500,32);x.fillStyle='#6b5140';x.fillText('(No photos yet: take some at photo time!)',pad,top+50);}
  x.fillStyle='#33201a';F(800,42);x.textAlign='left';x.fillText(`My stamps: ${nDone()} of ${ALL}`,pad,sy+36);x.textAlign='center';
  ORDER.forEach((id,i)=>{const s=find(id),d=S.done[id],cx=pad+122+(i%4)*245,cy=sy+175+Math.floor(i/4)*250;x.beginPath();x.arc(cx,cy,104,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=d?8:4;x.setLineDash(d?[]:[10,9]);x.strokeStyle=d?C[i%3===1?2:i%3]:'#c9ab7c';x.stroke();x.setLineDash([]);x.fillStyle=d?C[i%3===1?2:i%3]:'#9a7f5a';
    if(d){x.font='64px sans-serif';x.fillText(s.icon,cx,cy+8);let z=26;do{F(800,z);z-=2;}while(x.measureText(s.stamp).width>165&&z>12);x.fillText(s.stamp,cx,cy+58);}else{F(800,54);x.fillText(i+1,cx,cy+18);}});
  x.textAlign='left';x.fillStyle='#b8322c';F(800,34);x.fillText(`★ ${S.stars||0} stars`,pad,H-50);x.textAlign='right';x.fillText('explored with '+GUIDE+' 🐾',W-pad,H-50);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.9));}
async function collageUI(){over();shut();const d=document.createElement('div');d.id='sheet';d.innerHTML='<div class="in"><h2>Making your collage…</h2></div>';d.onclick=e=>{if(e.target===d)closeOver();};document.body.append(d);
  try{COL=await collage();}catch(e){COL=null;}if(!d.isConnected)return;
  d.innerHTML=COL?`<div class="in" role="dialog" aria-label="My collage"><div class="gh"><h2>My collage</h2><button class="pill" data-a="shut">Close</button></div>${PREVIEW?'<p>Press and hold the picture to save it.</p>':big('📤 Share or save','sharecol')}<img src="${URL.createObjectURL(COL)}" alt="Collage of the photos and stamps" style="width:100%;border-radius:12px"></div>`:`<div class="in"><h2>Sorry, that didn't work</h2><p>Try again in a moment.</p>${big('Close','shut')}</div>`;}
async function send(b,end){const fn=(S.name.trim().replace(/[^\p{L}\p{N} _-]/gu,'')||'Museum')+' '+end,f=new File([b],fn,{type:b.type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();a.remove();}
/* ---------- quiz your grown-up: three questions from the stops he has done ---------- */
function vQuiz(){const u=S.ui,L=u.l||[];
  if(!L.length){draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px">${cat('point','catbig')}<h1 style="text-align:center">Bonus challenge!</h1><div class="talkrow solo">${bubble(words(LINES.quiz,"Let's quiz your grown-up! Do they know the answers?"))}</div></div>`,big('Start the quiz!','quizstart'));AUTO=['quiz'];return;}
  if(u.i>=L.length){const r=u.r||0;draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px;text-align:center">${cat('celebrate','catbig')}<h1>${GU('Your grown-up')} got ${r} out of ${L.length}!</h1><p style="font-size:20px">${r===L.length?'Were they listening all along?':r?'Not bad for a grown-up.':'You\'ll have to teach them!'}</p></div>`,big('See my certificate','cert'));return;}
  const s=find(L[u.i]),a=u.a;draw('',childTop(1),`<h3 class="ink">Grown-up quiz · ${u.i+1} of ${L.length}</h3>${says(a?(a==='right'?'celebrate':'encourage'):'think',a?LINES['quiz-'+a]:s.quiz[0])}<div class="card"><b>The answer, just for you</b>${u.peek||a?`<p style="font-size:20px">${esc(s.quiz[1])}</p>`:`<button class="big w" data-a="peek">Peek (don't let them see!)</button>`}</div>`,
   a?big(u.i+1<L.length?'Next question':'How did they do?','quiznext'):`<div class="duo"><button class="big gr" data-a="grade" data-k="right">They got it!</button><button class="big rd" data-a="grade" data-k="wrong">They got it wrong!</button></div>`);AUTO=a?['quiz-'+a]:[s.id+'-quiz'];}
/* ---------- the certificate: drawn as one picture, so it can be shared. Four stamps win it; later stamps are added to it ---------- */
const DID=()=>['chess','ship','hoo','rosetta','lion','katebet','moai','ur'].filter(i=>S.done[i]).slice(0,3).map(i=>find(i).did);
async function vCert(){const n=nDone(),ok=n>=CERT,kid=S.ui.kid,D=ok?DID():[],P=(e,t,a)=>`<button class="pill" data-a="${a}">${e} ${t}</button>`;
  if(!ok)return draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:16px;text-align:center">${cat('cert','catbig')}<h1>${CERT-n} more stamp${CERT-n===1?'':'s'} to win your certificate!</h1><div class="four">${Array.from({length:CERT},(_,i)=>{const s=STOPS.filter(x=>S.done[x.id])[i];return `<i class="${s?'d':''}">${s?s.icon:i+1}</i>`;}).join('')}</div></div>`,big('Keep exploring','map'));
  const cele=kid&&!S.ui.seen;if(cele){S.ui.seen=1;WAIT=S.voice?1400:0;}save();
  draw('',childTop(1),`<div class="cw"><canvas id="cert" width="900" height="1200" role="img" aria-label="Certificate for ${esc(who())}: ${n} stamps${D.length?'. '+esc(D.join('. ')):''}"></canvas></div><div class="pills">${hearB()}${P('🎯','Quiz your grown-up','quizgo')}${PREVIEW?'':P('📤','Share','share')}${P('📷','Photos and collage','album')}</div>`,
   kid?big('Give me to your grown-up','rest'):big(left().length?'Keep exploring':'My photos and collage',left().length?'map':'album'));
  AUTO=['n-cert','cert'];
  const im=await pic('frames/cert.webp').catch(()=>null);await fonts();const c=$('#cert');if(!c||!im)return;const x=c.getContext('2d');
  // the clear cream panel runs from x 140 to 725 and y 150 to 1000; the rosette covers its top left corner and the mouse its bottom right
  const paint=k=>{x.clearRect(0,0,900,1200);x.drawImage(im,0,0,900,1200);x.textAlign='center';const M=433;
    const line=(t,y,size,w,col,max=540)=>{let z=size;do{x.font=`${w} ${z}px B2, sans-serif`;z-=2;}while(x.measureText(t).width>max&&z>14);x.fillStyle=col;x.fillText(t,M,y);};
    const R='#b8322c',N='#27476f',K='#2a2430';
    line('LONDON',226,34,800,N,380);line('Museum Explorer',358,64,800,R);line('This certifies that',412,28,500,K);line(S.name.trim()||'Our explorer',496,84,800,N);
    line(`explored the British Museum with ${GUIDE}`,550,30,500,K);line(`and won ${n} stamps!`,592,34,700,K);
    const ic=STOPS.filter(s=>S.done[s.id]).map(s=>s.icon);x.font='42px sans-serif';x.fillStyle=K;const gap=62,x0=M-(ic.length-1)*gap/2;ic.forEach((e,i)=>x.fillText(e,x0+i*gap,660));
    line(`★ ${S.stars||0} stars · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`,714,26,700,K,520);
    x.textAlign='left';D.slice(0,k).forEach((t,i)=>{const y=784+i*46;x.fillStyle='#1f7a4d';x.font='800 34px B2, sans-serif';x.fillText('✓',158,y);let z=30;do{x.font=`700 ${z}px B2, sans-serif`;z-=1;}while(x.measureText(t).width>(i?400:480)&&z>14);x.fillStyle=K;x.fillText(t,192,y);});
    x.fillStyle=K;x.font='500 24px B2, sans-serif';x.fillText('signed,',160,940);x.font='800 40px B2, sans-serif';x.fillStyle=R;x.fillText(GUIDE+' 🐾',160,982);};
  if(!cele)return paint(3);const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;fanfare(1);if(calm)return paint(3);
  paint(0);D.forEach((_,i)=>setTimeout(()=>{if(!c.isConnected)return;paint(i+1);thump();c.classList.remove('th');void c.offsetWidth;c.classList.add('th');},1000+i*450));
  setTimeout(()=>{if(!c.isConnected)return;confetti();$('.cw').classList.add('shine');},1200+D.length*450);}
async function share(){const c=$('#cert');if(!c)return;send(await new Promise(r=>c.toBlob(r,'image/png')),'certificate.png');}
function tone(f,d,l,v,ty='triangle',to){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+.05+d;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l*.8);o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+l*.6);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.start(t);o.stop(t+l+.02);}
function snd(f){if(!S.voice)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();f();}catch(e){}}
const fanfare=g=>snd(()=>[[523,0,.16],[659,.15,.16],[784,.3,.16],[1047,.45,.7],[g?784:659,.45,.7],...(g?[[1319,.62,.6]]:[])].forEach(([f,d,l])=>tone(f,d,l,.14)));
const thump=()=>snd(()=>tone(170,0,.16,.4,'sine',60));
function confetti(g){const d=document.createElement('canvas');d.className='conf';d.setAttribute('aria-hidden','true');document.body.append(d);const W=d.width=innerWidth,H=d.height=innerHeight,c=d.getContext('2d'),C=g?['#f6d36b','#e0b53a','#c9971a','#fff3c4','#ffe08a']:['#f3b02c','#b8322c','#27476f','#5b9bd0','#ffffff'],P=[];
  for(let i=0;i<(g?170:140);i++)P.push({x:W*(.2+Math.random()*.6),y:H*.3,vx:(Math.random()-.5)*9,vy:-4-Math.random()*9,r:Math.random()*6.28,vr:(Math.random()-.5)*.35,w:6+Math.random()*7,h:4+Math.random()*5,c:C[i%C.length],s:g&&i%4===0});
  const t0=performance.now();(function f(now){const t=now-t0;c.clearRect(0,0,W,H);c.globalAlpha=t>3000?Math.max(0,1-(t-3000)/700):1;P.forEach(p=>{p.vy+=.22;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;if(p.s){c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?2.5:9;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.fill();}else c.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*1.7)));c.restore();});if(t<3700&&d.isConnected)requestAnimationFrame(f);else d.remove();})(t0);}
/* ---------- the secret code: three boxes to draw in ---------- */
function code(){const c=$('#cv'),x=c.getContext('2d'),C=['#27476f','#b8322c','#1f7a4d'];let p=null;
  const base=()=>{x.fillStyle='#fffaf0';x.fillRect(0,0,960,640);x.strokeStyle='#d8bd8a';x.lineWidth=5;x.setLineDash([16,14]);for(let i=0;i<3;i++)x.strokeRect(14+i*314,14,304,612);x.setLineDash([]);x.font='800 44px B2, sans-serif';x.fillStyle='#e6d3a8';for(let i=0;i<3;i++)x.fillText(i+1,34+i*314,62);};base();c._base=base;
  x.lineCap=x.lineJoin='round';const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*640/r.height];};
  const seg=(a,b)=>{x.strokeStyle=C[Math.max(0,Math.min(2,Math.floor(a[0]/320)))];x.lineWidth=16;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}p=at(e);seg(p,[p[0]+.1,p[1]]);};
  c.onpointermove=e=>{if(!p)return;const q=at(e);seg(p,q);p=q;};c.onpointerup=c.onpointercancel=()=>{p=null;};}
/* ---------- taps ---------- */
function nextPart(ui){const s=stop(),P=parts(s),to=S.ph+1;let g=0;
  if(P[to]==='spotted')g=award('s:'+s.id,1);
  if(P[to]==='win'){const nw=!S.done[s.id];S.done[s.id]=S.done[s.id]||Date.now();delete S.skip[s.id];S.last=s.id;S.n++;g=award('w:'+s.id,3);if(nw)ding([659,784,988,1319]);}
  go('stop',{ph:to,ui:{...(ui||{}),...(g?{g}:{})}});}
const ACT={
  // a recorded clip stops and carries on from the same word; the phone's own voice can only start again
  hear(){if(PAUSED){PAUSED=false;talking(true);AU.play().catch(()=>play(LAST));return;}
    if(app.classList.contains('talk')){if(!AU.paused){AU.pause();PAUSED=true;talking(false);}else hush();}else play(LAST.length?LAST:AUTO);},
  zoom(b){const f=b.closest('.pc');if(f&&Date.now()-(f.dataset.sw||0)<400)return;openPic(b.dataset.src,b.dataset.cap);},unzoom(){closeOver();},more(){const m=$('.main');const left=m.scrollHeight-m.clientHeight-m.scrollTop,st=m.clientHeight*.7;m.scrollBy({top:left<st*1.4?left:Math.round(st),behavior:'smooth'});},
  sheet(){over();sheet();},shut(){closeOver();},unlock(){unlock();closeOver();},
  words(){grab();S.words=!S.words;save();const o=$('#sheet');again();if(o)sheet();},
  voice(){grab();S.voice=!S.voice;save();if(!S.voice){hush();unlock();}const o=$('#sheet');again();if(o)sheet();},
  spage(b){go('setup',{ui:{p:+b.dataset.p}});},to(b){go(b.dataset.v,{ui:{}});},
  named(){grab();ding([523,784]);go('how',{ui:{}});},met(){S.met=true;S.sleep=false;S.n++;go('here',{ph:0,ui:{}});},
  map(){go('map',{ui:{}});},setup(){go('setup',{ui:{p:0}});},goto(b){go('walk',{cur:b.dataset.id,ph:0,ui:{}});},walk(){go('walk',{ui:{}});},check(){go('check',{ui:{}});},
  pv(b){S.pv=b.dataset.v;save();again();},pin(b){pinTap(b.dataset.id);},book(){go('book',{ui:{}});},carry(){if(STACK.length)goBack();else go('map',{ui:{}});},
  see(b){const k=b.dataset.k;S.ui.t=S.ui.t||{};S.ui.t[k]=!S.ui.t[k];save();const on=S.ui.t[k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'✓':'';checkBtn();},
  arrived(b){go('check',{cur:b.dataset.id,ph:0,ui:{}});},
  // the first time the child meets the guide; after that the guide is only asleep after a hand-over
  herenow(){go(!S.met?'welcome':!S.sleep?'here':'asleep',{ph:0,ui:{}});},
  wake(){ding([523,784]);S.sleep=false;S.n++;go('here',{ph:0,ui:{woke:1,back:S.ask}});S.ask=null;save();},start(){go('stop',{ph:0,ui:{}});},
  step(b){const s=stop();go('stop',{ph:stepPh(s,+b.dataset.k),ui:{}});},
  skip(){S.skip[S.cur]=1;go('map',{cur:null,ui:{}});},
  closed(){const s=stop();S.shut=S.shut||{};S.shut[s.id]=day();const kid=['here','stop'].includes(S.v);if(kid)S.sleep=true;go('map',{cur:null,ui:{shut:s.name}});if(kid)play(['closed']);},
  next(){nextPart();},missing(){const P=parts(stop());if(P[S.ph]==='spot'){return go('stop',{ph:S.ph+2,ui:{miss:1}});}nextPart({miss:1});},
  back(){goBack();},
  clue(){S.ui.c=1;save();const s=stop();$('.main .pc').outerHTML=card(s.close,s,{step:1,cap:s.spot.cap});$('#clue').remove();$('.main').scrollTo({top:0,behavior:'smooth'});},
  answer(b){const k=+b.dataset.k,o=stop().q.opts[k];if(o[2]){ding([660,880]);S.ui.ok=1;}else{ding([300,240]);S.ui.w=[...(S.ui.w||[]),k];}save();const y=$('.main').scrollTop;AUTO=[];render();$('.main').scrollTop=y;play(AUTO);},
  pick(b){ding([660]);b.classList.add('on');setTimeout(()=>nextPart(),350);},
  tick(b){const k=b.dataset.k,s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui.t=S.ui.t||{};const on=S.ui.t[k]=!S.ui.t[k];save();ding([on?740:440]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);$('.act .big').disabled=Object.values(S.ui.t).filter(Boolean).length<t.min;},
  wipe(){$('#cv')._base();},star(){const c=$('#cv');c.toBlob(async b=>{if(b)await put('star-'+S.cur,b);nextPart();},'image/png');},
  still(){countdown();},
  finish(){S.sleep=true;S.ask=S.cur;save();if(nDone()>=CERT&&!S.certseen){S.certseen=true;return go('cert',{ui:{kid:1}});}go('rest',{ui:{}});},
  endday(){S.sleep=true;go('bye',{ui:{}});},
  rest(){go('rest',{ui:{}});},cert(){go('cert',{ui:{}});},album(){go('album',{ui:{}});},share(){share();},collage(){collageUI();},sharecol(){if(COL)send(COL,'collage.jpg');},
  quizgo(){go('quiz',{ui:{}});},quizstart(){const L=STOPS.filter(s=>S.done[s.id]).map(s=>s.id);for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}go('quiz',{ui:{l:L.slice(0,3),i:0,r:0}});},
  peek(b){S.ui.peek=1;save();b.outerHTML=`<p style="font-size:20px">${esc(find(S.ui.l[S.ui.i]).quiz[1])}</p>`;},grade(b){const u=S.ui;u.a=b.dataset.k;if(u.a==='right')u.r=(u.r||0)+1;save();ding(u.a==='right'?[660,880]:[330,280]);AUTO=[];render();play(AUTO);},quiznext(){const u=S.ui;go('quiz',{ui:{l:u.l,i:u.i+1,r:u.r}});},
  reset(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear all the stamps and stars';return;}S=Object.assign(NEW(),{name:S.name,voice:S.voice,words:S.words});go('setup',{ui:{p:0}});}
};
let TMR;function countdown(){clearInterval(TMR);const s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui={run:1};render();let n=t.secs;ding([440]);
  TMR=setInterval(()=>{const el=$('#cd');if(!el)return clearInterval(TMR);n--;if(n<=0){clearInterval(TMR);ding([523,659,784]);S.ui={};nextPart();}else el.textContent=n;},1000);}
function grab(){const n=$('#nm');if(n){S.name=n.value.trim();save();}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACT[b.dataset.a])ACT[b.dataset.a](b);});
document.addEventListener('change',async e=>{const i=e.target;if(i.dataset.photo&&i.files[0]){const id=i.dataset.photo;await keep('photo-'+id,i.files[0]);award('p:'+id,1);const p=$('.pill.star');if(p)p.outerHTML=starP();showMine(id);play(['photo']);}else if(i.id==='nm')grab();});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nm'){e.preventDefault();e.target.blur();ACT.named();}if(e.key==='Escape')closeOver();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();});
/* ---------- works without signal ---------- */
async function offline(){if(OFF.ok||OFF.none)return;try{const l=await (await fetch('assets.json',{cache:'no-store'})).json(),c=await caches.open(l.cache),k=new Set((await c.keys()).map(r=>new URL(r.url).pathname)),b=new URL('./',location.href).pathname;
    OFF.t=l.files.length;OFF.n=l.files.filter(f=>k.has(b+(f==='./'?'':f))).length;OFF.ok=OFF.n>=OFF.t;}catch(e){}const el=$('#off');if(el)el.innerHTML=offTxt();if(!OFF.ok)setTimeout(offline,2000);}
if(!PREVIEW&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(r=>{offline();try{r.update();}catch(e){}}).catch(()=>{OFF.none=true;const el=$('#off');if(el)el.innerHTML=offTxt();});
  let had=!!navigator.serviceWorker.controller,newer=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)newer=true;had=true;});
  setInterval(()=>{if(newer&&['setup','map','album'].includes(S.v)){newer=false;location.reload();}},2000);}else OFF.none=true;
/* ---------- start: the same screen if reopened within 3 hours ---------- */
if(S.at&&Date.now()-S.at>3*3600e3){S.sleep=true;S.ask=null;if(S.met||nDone()){S.v='map';S.ui={};STACK=[];}}
if(!VIEWS[S.v]||((S.v==='stop'||S.v==='walk'||S.v==='check'||S.v==='here'||S.v==='asleep')&&!stop())){S.v='map';S.ui={};}
if(S.ui&&S.ui.run)S.ui={};
try{if(!(history.state&&history.state.m)){STACK=[];history.replaceState({m:1},'');}}catch(e){}
AUTO=[];render();LAST=AUTO;
