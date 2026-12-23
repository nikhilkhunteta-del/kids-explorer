'use strict';
/* Mishmish's Marrakesh: words are in content.js, the list of recorded clips in audio.js */
const $=s=>document.querySelector(s),app=$('#app');
const loc=s=>esc(s.es).replace(/ · ([^·]+)$/,' · <bdi>$1</bdi>');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CERT=5,GOLD=8;
const LINES={...SAY};
STOPS.forEach(s=>{LINES[s.id+'-story']=s.story;LINES[s.id+'-spot']=s.spot.say;LINES[s.id+'-spotted']=s.spotted;
  s.steps.forEach((t,i)=>{LINES[`${s.id}-c${i+1}`]=t.say;if(t.done)LINES[`${s.id}-c${i+1}done`]=t.done;});LINES[s.id+'-fact']=s.fact;LINES[s.id+'-pose']=s.pose;});
const CREDITS=[['Koutoubia','Misa.stefanovic.07','CC BY-SA 4.0'],['Koutoubia, the top','JasmineartGallery','CC BY-SA 4.0'],['Giralda','Benjamin Smith','CC BY-SA 4.0'],['Jemaa el-Fna','Jakub Hałun','CC BY 4.0'],['Juice cart, El Badi Palace','Draceane','CC BY-SA 4.0'],['Tea on a tray','Munfarid1','CC BY-SA 4.0'],['Glass of mint tea','Adam Harangozó','CC BY-SA 4.0'],['Bahia Palace garden','Dahbi fatima zahrae','CC BY-SA 4.0'],['Bahia Palace ceilings','Vassia Atanassova (Spiritia)','CC BY-SA 4.0'],['Storks on the nest','Jakub Hałun','CC BY 4.0'],['Storks on the wall','Elgaard','CC BY-SA 4.0'],['Dyers\' souk','Laurenz','CC BY-SA 2.5'],['Red wool','Urbain J. Kinet','no known restrictions'],['Ben Youssef courtyard','Ymblanter','CC BY-SA 4.0'],['Ben Youssef tiles','Elena Tatiana Chis','CC BY-SA 4.0'],['Majorelle blue house','FriedrichFrisch','CC BY-SA 4.0'],['Majorelle cactuses','Thibdx','CC BY 4.0'],['Majorelle pots','Luc Viatour','CC BY-SA 3.0']];
/* ---------- saved state ---------- */
const KEY='mishmish-marrakesh-v1';
let S={name:'',voice:true,loc:null,done:{},skip:{},met:false,certseen:false,goldseen:false,words:false,heard:{},v:'setup',cur:null,ph:0,ui:{},n:0,at:0};
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j)S=Object.assign(S,j);}catch(e){}
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const stop=()=>STOPS.find(s=>s.id===S.cur);
const nDone=()=>STOPS.filter(s=>S.done[s.id]).length;
const who=()=>S.name.trim()||'your child';
const isA=()=>/^ar+ma+n$/i.test(S.name.trim());
/* ---------- voice: the recorded clip if there is one, otherwise the phone's own voice ---------- */
const AU=new Audio();let QUEUE=[],LAST=[],TOK=0,VO=null;
function pickVoice(){try{const v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));VO=v.find(x=>/en.GB/i.test(x.lang)&&/female|libby|sonia|hazel|kate|serena/i.test(x.name))||v.find(x=>/en.GB/i.test(x.lang))||v[0]||null;}catch(e){}}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
let PAUSED=false;
const IC={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>'};
function talking(on){app.classList.toggle('talk',on);const h=$('#hear');if(h){h.innerHTML=on?IC.pause:IC.play;h.setAttribute('aria-label',on?'Pause Mishmish':'Hear Mishmish');}}
function hush(){TOK++;QUEUE=[];PAUSED=false;try{AU.pause();}catch(e){}try{speechSynthesis.cancel();}catch(e){}talking(false);}
// name-* lines are recorded for one name, so they only play for that name
const nameLine=id=>id.startsWith('name-')&&!isA();
function play(ids){hush();LAST=ids;const q=ids.filter(id=>LINES[id]&&!nameLine(id));if(!S.voice||!q.length)return;QUEUE=q;next(++TOK);}
function next(t){if(t!==TOK)return;const id=QUEUE.shift();if(!id){talking(false);return unlock();}talking(true);
  if(!AUDIO.has(id))return phone(id,t);
  let over=false;const end=()=>{if(over)return;over=true;setTimeout(()=>next(t),220);};
  AU.onended=end;AU.onerror=()=>{if(over)return;over=true;phone(id,t);};AU.src=`audio/${id}.mp3`;
  const p=AU.play();if(p)p.catch(e=>{if(e&&e.name==='NotAllowedError'&&t===TOK){over=true;talking(false);}});}
function phone(id,t){if(!('speechSynthesis' in window)||!VO){pickVoice();if(!VO)return talking(false);}
  try{const u=new SpeechSynthesisUtterance(LINES[id]);u.voice=VO;u.lang=VO.lang;u.rate=.92;u.pitch=1.25;u.onend=u.onerror=()=>setTimeout(()=>next(t),150);speechSynthesis.speak(u);}catch(e){talking(false);}}
let AC;function ding(ns){if(!S.voice)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();ns.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.5);});}catch(e){}}
/* ---------- GPS ---------- */
const PREVIEW=!/(^|\.)github\.io$|^localhost$/.test(location.hostname); // inside Claude there is no GPS, sharing or saving for no signal
let POS=null,GERR=PREVIEW?'none':'',WATCH=null,HEAD=null;
const rad=d=>d*Math.PI/180;
function dist(a,b){const x=rad(b[1]-a[1])*Math.cos(rad((a[0]+b[0])/2)),y=rad(b[0]-a[0]);return 6371000*Math.hypot(x,y);}
function bearing(a,b){const y=Math.sin(rad(b[1]-a[1]))*Math.cos(rad(b[0])),x=Math.cos(rad(a[0]))*Math.sin(rad(b[0]))-Math.sin(rad(a[0]))*Math.cos(rad(b[0]))*Math.cos(rad(b[1]-a[1]));return (Math.atan2(y,x)*180/Math.PI+360)%360;}
const DIRS=['north','north-east','east','south-east','south','south-west','west','north-west'];
const mtxt=m=>m<1000?`${Math.max(5,Math.round(m/(m<100?5:10))*(m<100?5:10))} m`:m<20000?`${(m/1000).toFixed(1)} km`:`${Math.round(m/1000).toLocaleString('en-GB')} km`;
const walkT=m=>Math.max(1,Math.round(m*1.35/70)); // lanes twist: about a third longer than the straight line, at a child's pace
const fresh=()=>POS&&Date.now()-POS.t<120000;
function gpsOn(){if(PREVIEW||!('geolocation' in navigator)){GERR='none';return;}
  if(WATCH!=null)return;GERR='';if(POS&&Date.now()-POS.t>15000)POS.old=true;
  WATCH=navigator.geolocation.watchPosition(p=>{POS={ll:[p.coords.latitude,p.coords.longitude],acc:p.coords.accuracy||50,hd:p.coords.speed>.7&&p.coords.heading!=null&&!isNaN(p.coords.heading)?p.coords.heading:null,t:Date.now()};GERR='';if(S.loc!==true){S.loc=true;save();}live();},
    e=>{if(e.code===1){GERR='denied';S.loc=false;save();gpsOff();}else if(!fresh())GERR='wait';live();},{enableHighAccuracy:true,maximumAge:3000,timeout:20000});}
function gpsOff(){if(WATCH!=null){navigator.geolocation.clearWatch(WATCH);WATCH=null;}}
// the compass turns the arrow; without one the direction is given in words
function compass(){const set=h=>{HEAD=(h+360)%360;turn();};
  if('ondeviceorientationabsolute' in window)addEventListener('deviceorientationabsolute',e=>{if(e.alpha!=null)set(360-e.alpha+(screen.orientation?screen.orientation.angle:0));});
  else addEventListener('deviceorientation',e=>{if(e.webkitCompassHeading!=null)set(e.webkitCompassHeading);});}
let CMP=false;function startCompass(tap){if(CMP)return;const D=window.DeviceOrientationEvent;if(D&&D.requestPermission){if(!tap)return;D.requestPermission().then(r=>{if(r==='granted'){CMP=true;compass();}}).catch(()=>{});}else{CMP=true;compass();}}
function askGps(){S.loc=true;save();GERR=PREVIEW?'none':'';gpsOff();startCompass(true);gpsOn();live(true);}
/* what the position says about a stop: ok, mid (close but not sure), other (at another stop), far, none */
function verdict(s){if(!s.ll)return {k:'any'};if(!fresh()||POS.old)return {k:'none'};
  const d=dist(POS.ll,s.ll),a=POS.acc,o=STOPS.filter(x=>x.ll&&x!==s).map(x=>({x,d:dist(POS.ll,x.ll)})).sort((p,q)=>p.d-q.d)[0];
  const r={d,a,b:bearing(POS.ll,s.ll)};
  if(d<=s.r&&a<=60)return {k:'ok',...r};
  if(o&&o.d<=o.x.r&&a<=60&&d>s.r+a)return {k:'other',o:o.x,...r};
  if(d<=s.r+Math.min(a,250))return {k:'mid',...r};
  return {k:'far',...r};}
const ARW='<svg viewBox="0 0 40 40" id="arw" aria-hidden="true"><path d="M20 3 34 35 20 27 6 35z" fill="#137c7b"/></svg>';
function turn(){const el=$('#arw');if(!el||!fresh())return;const s=stop();if(!s||!s.ll)return;const h=HEAD!=null?HEAD:POS.hd;const b=bearing(POS.ll,s.ll);el.style.transform=`rotate(${h!=null?b-h:b}deg)`;const w=$('#dirw');if(w)w.textContent=h!=null?'Follow the arrow.':`Head ${DIRS[Math.round(b/45)%8]} (the arrow assumes the top of your phone points north).`;}
function gpsBox(s,arrive){if(!s.ll)return '';
  const poor=s.gps==='poor'?'<small class="full">⚠️ GPS is often wrong in these narrow streets. Trust the photo more than the dot.</small>':s.gps==='ok'?'':'';
  if(GERR==='none')return `<div class="gps"><span class="ar">📍</span><div><b>No GPS here</b><small>${PREVIEW?'This is the preview inside Claude, where GPS is blocked. It works on the real web page.':'This browser can\'t share a location. Use the photo and the directions.'}</small></div></div>`;
  if(GERR==='denied')return `<div class="gps mid"><span class="ar">📍</span><div><b>Location is switched off</b><small>I need it to check you're in the right place. To allow it: tap the icon left of the web address, then Permissions, Location, Allow. Then tap below.</small></div><button class="lnk full" style="color:var(--teal2)" data-a="gps">I've allowed it: try again</button></div>`;
  if(!S.loc)return `<div class="gps mid"><span class="ar">📍</span><div><b>Turn on location</b><small>So I can check you're in the right place${arrive?'':', and buzz when you arrive'}.</small></div><button class="mapb full" data-a="gps">📍 Turn on location</button></div>`;
  let v=verdict(s);if(v.k==='other'&&!arrive)v={...v,k:'far'};
  if(v.k==='none')return `<div class="gps"><span class="ar">📡</span><div><b>Finding where you are…</b><small>${GERR==='wait'?'No GPS signal yet. It works best outdoors, away from high walls.':'This can take half a minute outdoors.'}</small></div>${poor}</div>`;
  const acc=`GPS is accurate to about ${Math.round(v.a)} m right now.`;
  if(v.k==='ok')return `<div class="gps ok"><span class="ar">✅</span><div><b>You're here!</b><small>GPS says you're at ${esc(s.name)}. ${acc}</small></div>${s.gps==='poor'?'':'<small class="full">GPS knows the place, not the exact spot. The photo shows where to stand.</small>'}${poor}</div>`;
  if(v.k==='other')return `<div class="gps bad"><span class="ar">✋</span><div><b>This looks like ${esc(v.o.name)}</b><small>${esc(s.name)} is ${mtxt(v.d)} away, to the ${DIRS[Math.round(v.b/45)%8]}.</small></div>${S.done[v.o.id]?'':`<button class="lnk full" style="color:var(--teal2)" data-a="goto" data-id="${v.o.id}">Do ${esc(v.o.name)} now instead</button>`}${poor}</div>`;
  if(v.k==='mid')return `<div class="gps mid"><span class="ar">🤏</span><div><b>Close, but GPS isn't sure</b><small>About ${mtxt(v.d)} from the middle of ${esc(s.name)}. ${acc} Use the photo to decide.</small></div>${poor}</div>`;
  const far=v.d>30000;
  return `<div class="gps ${arrive&&!far?'bad':''}"><span class="ar">${far?'✈️':ARW}</span><div><b>${mtxt(v.d)} away${v.d<6000?` · about ${walkT(v.d)} min walk`:''}</b><small ${far?'':'id="dirw"'}>${far?'GPS is working. The arrow starts when you\'re in Marrakesh.':`Head ${DIRS[Math.round(v.b/45)%8]}.`}</small></div>${arrive&&!far?'<small class="full">So this probably isn\'t the right place yet.</small>':''}${poor}</div>`;}
function live(force){ // refresh only the GPS parts, so nothing jumps while someone is reading
  const g=$('#gps');if(g){const s=stop(),h=gpsBox(s,S.v==='check');if(force||g.dataset.h!==h){g.dataset.h=h;g.innerHTML=h;}turn();if(S.v==='check')checkBtn();watchOut();}
  if(S.v==='map'){document.querySelectorAll('[data-km]').forEach(el=>{const s=STOPS.find(x=>x.id===el.dataset.km);el.textContent=s.ll&&near()?(el.tagName==='B'?'· ':'')+mtxt(dist(POS.ll,s.ll)):'';});
    const n=suggest();const q=$('#sug');if(n&&q&&(q.dataset.id!==n.id||q.dataset.near!==(near()?'1':'0'))&&$('.main').scrollTop<200)render();}
  const w=$('#where');if(w)w.innerHTML=whereTxt();}
/* ---------- alerts for the grown-up: you've arrived, or this isn't the place ---------- */
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}};
function alertBox(kind,icon,title,text,btns){if(PIC)shutPic();shut();const d=document.createElement('div');d.id='sheet';d.className='al '+kind;d.innerHTML=`<div class="in" role="alertdialog" aria-label="${esc(title)}"><div class="ic">${icon}</div><h2>${esc(title)}</h2><p>${text}</p>${btns}</div>`;document.body.append(d);}
const placeText=(s,v)=>`${v.k==='other'?`GPS says you're at <b>${esc(v.o.name)}</b>. `:''}<b>${esc(s.name)}</b> is ${mtxt(v.d)} away, to the ${DIRS[Math.round(v.b/45)%8]}.${s.gps==='poor'?' But GPS is often wrong in these narrow streets, so look at the photo too.':''}`;
// only when the stop is further away than the GPS could be wrong by
const wrongPlace=(s,v)=>(v.k==='other'||v.k==='far')&&v.d>s.r+v.a+(s.gps==='poor'?60:0);
let RED='',ASK=0;
function watchOut(){const s=stop();if(!s||!s.ll||!S.loc)return;const v=verdict(s);
  if(S.arr===s.id&&v.d>s.r+v.a+80){S.arr=null;save();}
  if(S.v==='walk'&&v.k==='ok'&&S.arr!==s.id){S.arr=s.id;save();buzz([250,120,250,120,500]);ding([660,880,1175,880,1175]);
    return s.gps==='poor'?alertBox('mid','🤏','You should be there!',`GPS says you're at <b>${esc(s.name)}</b>, but it's often wrong in these narrow streets. Check it against the photo.`,big('Check the photo','check')+lnk('Keep walking','shut'))
      :alertBox('ok','✅',"You've arrived!",`GPS says you're at <b>${esc(s.name)}</b>, the right place.`,big('Show me where to stand','check')+lnk('Keep walking','shut'));}
  if(S.v==='check'){if(ASK&&v.k!=='none')return ACT.here();
    if(v.k==='ok'&&S.arr!==s.id){S.arr=s.id;save();buzz([250,120,250]);ding([660,880,1175]);}
    if(!wrongPlace(s,v))RED='';else if(RED!==s.id){RED=s.id;buzz([500]);ding([440,330]);}}}
function wrongBox(s,v){buzz([500,150,500]);ding([440,330,440,330]);alertBox('bad','✋',v.k==='other'?'Wait! This looks like another place':"Wait! You're not there yet",placeText(s,v),
  (v.k==='other'&&!S.done[v.o.id]?big(`Do ${esc(v.o.name)} now`,'dohere',`data-id="${v.o.id}"`):'')+`<button class="${v.k==='other'&&!S.done[v.o.id]?'big w':'big'}" data-a="walk">Show me the way</button>`+lnk('We are here: carry on','herenow'));}
// the screen stays on while the page is guiding the way, so that it can buzz
let WL=null;async function awake(){const want=(S.v==='walk'||S.v==='check')&&!document.hidden;try{if(want&&!WL&&navigator.wakeLock){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null;});if(!(S.v==='walk'||S.v==='check')){WL.release();}}else if(!want&&WL){const w=WL;WL=null;w.release();}}catch(e){}}
const near=()=>fresh()&&STOPS.some(s=>s.ll&&dist(POS.ll,s.ll)<15000);
function whereTxt(){if(GERR==='denied')return '❌ Location is blocked for this page. Tap the icon left of the web address → Permissions → Location → Allow, then try again.';if(GERR==='none')return PREVIEW?'GPS is blocked in this preview inside Claude. It works on the real web page.':'❌ This browser can\'t share a location.';if(!S.loc)return 'Not switched on yet.';if(!fresh())return '📡 Finding where you are…';
  const n=STOPS.filter(s=>s.ll).map(s=>({s,d:dist(POS.ll,s.ll)})).sort((a,b)=>a.d-b.d)[0];return `✅ <b>GPS works.</b> Nearest stop: ${esc(n.s.name)}, ${mtxt(n.d)} away (accurate to about ${Math.round(POS.acc)} m).`;}
/* ---------- which stop next? nearest one that's probably open; otherwise the suggested order ---------- */
const ORDER=['kout','jemaa','tea','bahia','badi','souk','youssef','maj'];
const left=()=>ORDER.map(i=>STOPS.find(s=>s.id===i)).filter(s=>!S.done[s.id]&&!S.skip[s.id]);
const hour=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60;};
const openNow=s=>{const h=hour();return h>=s.open[0]&&h<=s.open[1];};
function suggest(){const L=left();if(!L.length)return null;let O=L.filter(s=>s.ll&&openNow(s));if(!O.length)O=L.filter(s=>s.ll);if(!O.length)return L[0];
  if(near())return O.slice().sort((a,b)=>dist(POS.ll,a.ll)-dist(POS.ll,b.ll))[0];return O[0];}
/* ---------- photos and drawings, kept on this phone only ---------- */
const DB=new Promise((ok,no)=>{try{const r=indexedDB.open('mishmish-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no();}catch(e){no();}});DB.catch(()=>{});
const MINE={};
async function mine(id){if(MINE[id])return MINE[id];try{const d=await DB;const b=await new Promise(r=>{const q=d.transaction('p').objectStore('p').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r();});if(b)return MINE[id]=URL.createObjectURL(b);}catch(e){}}
async function put(id,b){MINE[id]=URL.createObjectURL(b);try{const d=await DB;d.transaction('p','readwrite').objectStore('p').put(b,id);}catch(e){}}
async function keep(id,file){const im=new Image(),u=URL.createObjectURL(file);await new Promise(r=>{im.onload=im.onerror=r;im.src=u;});let b=file;
  if(im.width){const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85))||file;}await put(id,b);}
/* ---------- building blocks ---------- */
let AUTO=[];
const MORE='<button class="more" id="more" data-a="more" aria-label="Scroll down to see more" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
function draw(cls,top,main,act){hush();app.className=cls;app.innerHTML=`<div class="zel"></div>${top}<div class="mid"><div class="main">${main}</div>${MORE}</div>${act?`<div class="act">${act}</div>`:''}`;
  $('.main').addEventListener('scroll',more,{passive:true});more();setTimeout(more,80);}
// the bouncing arrow: there is more to see further down
function more(){const m=$('.main'),b=$('#more');if(m&&b)b.hidden=m.scrollHeight-m.clientHeight-m.scrollTop<=24;}
addEventListener('resize',more);document.addEventListener('load',()=>setTimeout(more,30),true);document.addEventListener('toggle',()=>setTimeout(more,30),true);
const words=(full,box)=>S.words||!S.voice||!box?full:box;
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`;
const lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`;
const cat=(p,c='')=>`<button class="cat ${c}" data-a="hear" aria-label="Hear Mishmish again"><img src="chars/${p}.webp" alt=""></button>`;
const bubble=t=>`<div class="say">${esc(t)} <button class="hear" id="hear" data-a="hear" aria-label="Hear Mishmish">${IC.play}</button></div>`;
const says=(p,t,c='')=>`<div class="talkrow ${c}">${cat(p)}${bubble(t)}</div>`;
const ZOOM='<i class="zi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20M10.5 8v5M8 10.5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></i>';
const zoomB=(src,cap)=>`<button class="zm" data-a="zoom" data-src="${esc(src)}" data-cap="${esc(cap||'')}" aria-label="See the whole photo">${ZOOM}</button>`;
const card=(p,s,o={})=>`<figure class="pc"><img src="photos/${p}.jpg" alt="${esc(o.cap||s.name)}" style="object-position:${FX[p]||'50% 50%'}">${o.tag?`<span class="tag">${o.tag}</span>`:''}${o.stamp?stampH(s):''}${o.plain?'':`<figcaption>${esc(o.cap||s.name)}${o.cap?'':`<small>${loc(s)}</small>`}</figcaption>`}${zoomB(`photos/${p}.jpg`,o.cap||s.name)}</figure>`;
const stampH=s=>`<div class="stamp"><i>${s.icon}</i>${esc(s.stamp)}</div>`;
const childTop=back=>`<div class="top">${back?'<button class="pill" data-a="back" aria-label="Back">‹</button>':''}<div class="dots" role="img" aria-label="${nDone()} stamps">${[...Array(GOLD)].map((_,i)=>`<i class="${i<nDone()?'on':''}"></i>`).join('')}</div><span class="sp"></span><button class="pill" data-a="sheet">Grown-up</button></div>`;
const strip=i=>`<div class="steps">${['Story','Spot it','Challenge','Photo'].map((t,k)=>`<span class="${k===i?'on':k<i?'ok':''}">${k<i?'✓ ':''}${t}</span>`).join('')}</div>`;
/* the parts of a stop, in order */
const parts=s=>['story','spot','spotted',...s.steps.map((_,i)=>'c'+i),'win','photo'];
const VIEWS={setup:vSetup,meet:vMeet,map:vMap,walk:vWalk,check:vCheck,asleep:vAsleep,stop:vStop,cert:vCert,rest:vRest,album:vAlbum};
function render(){clearTimeout(LOCKT);LOCK=null;clearTimeout(ASK);ASK=0;shut();const gp=['map','walk','check','setup'].includes(S.v);if(gp&&S.loc){startCompass(false);gpsOn();}else if(!gp)gpsOff();(VIEWS[S.v]||vMap)();lock();turn();awake();if(S.v==='walk'||S.v==='check')watchOut();else RED='';}
function go(v,x){document.querySelectorAll('.conf').forEach(e=>e.remove());Object.assign(S,{v},x||{});save();AUTO=[];render();if(AUTO.length)play(AUTO);}
// the same screen again, in the same place, after a setting changed
function again(){const y=$('.main')?$('.main').scrollTop:0;AUTO=[];render();LAST=AUTO;const m=$('.main');if(m)m.scrollTop=y;}
/* ---------- listen first: story, spotted and stamp fact, the first time only ---------- */
let LOCK=null,LOCKT=null;
function lockKey(){if(!S.voice||S.v!=='stop'||!stop())return null;const p=parts(stop())[S.ph],k={story:'story',spotted:'spotted',win:'fact'}[p];return k&&!(S.heard||{})[S.cur+':'+k]?S.cur+':'+k:null;}
function lock(){LOCK=lockKey();if(!LOCK)return;const b=$('.act .big');if(!b){LOCK=null;return;}b.dataset.orig=b.innerHTML;b.textContent='🎧 Listen to Mishmish first…';b.disabled=true;b.classList.add('locked');
  // never stuck: if the sound can't play, the button opens anyway after the time it would have taken
  const k=LOCK,t=AUTO.filter(i=>LINES[i]&&!nameLine(i)).reduce((a,i)=>a+(AUDIO.get(i)||LINES[i].length/11),0);LOCKT=setTimeout(()=>{if(LOCK===k)unlock();},(t*1.6+8)*1000);}
function unlock(){if(!LOCK)return;S.heard=S.heard||{};S.heard[LOCK]=1;LOCK=null;clearTimeout(LOCKT);save();const b=$('.act .big.locked');if(b){b.disabled=false;b.classList.remove('locked');b.innerHTML=b.dataset.orig;}}
/* ---------- the grown-up's panel on the child's screens ---------- */
function shut(){const e=$('#sheet');if(e)e.remove();}
function sheet(){shut();const d=document.createElement('div');d.id='sheet';d.innerHTML=`<div class="in" role="dialog" aria-label="For the grown-up"><h2>For the grown-up</h2>
  ${LOCK?`<button class="opt" data-a="unlock">🔓 Unlock Next (skip Mishmish's talking)</button>`:''}
  <button class="opt" data-a="words" aria-pressed="${S.words}">${S.words?'☑':'☐'} Read along: show every word she says</button>
  <button class="opt" data-a="voice" aria-pressed="${S.voice}">${S.voice?'☑':'☐'} Mishmish's voice and sounds</button>
  <button class="opt" data-a="leave">🗺️ Leave this and go to the stops</button>${big('Carry on','shut')}</div>`;d.onclick=e=>{if(e.target===d)shut();};document.body.append(d);}
/* ---------- the whole photo, full screen: pinch, drag or double tap; ✕ or the phone's back button closes it ---------- */
let PIC=null;
function openPic(src,cap){if(PIC)return;const d=document.createElement('div');d.id='pic';d.setAttribute('role','dialog');d.setAttribute('aria-label',cap||'Photo');d.innerHTML=`<img src="${esc(src)}" alt="${esc(cap)}" draggable="false"><p>${esc(cap)}</p><button class="x" data-a="unzoom" aria-label="Close the photo">✕</button>`;document.body.append(d);PIC=d;
  try{history.pushState({pic:1},'');d.dataset.h=1;}catch(e){}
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
function shutPic(){const h=PIC&&PIC.dataset.h;dropPic();if(h)try{history.back();}catch(e){}}
addEventListener('popstate',dropPic);addEventListener('keydown',e=>{if(e.key==='Escape'){if(PIC)shutPic();else shut();}});
/* ---------- grown-up screens ---------- */
let OFF={ok:false,n:0,t:0,none:false};
const offTxt=()=>OFF.none?'📶 <b>Keep some signal.</b> This browser can\'t save the page for use without internet.':OFF.ok?`✅ <b>Ready without signal.</b> The photos${AUDIO.size?' and voices':''} are saved on this phone.`:`📶 <b>Saving for no signal: ${OFF.t?Math.floor(100*OFF.n/OFF.t):0}%</b><br>Keep this open on Wi-Fi until it says Ready.`;
function vSetup(){draw('g',S.met?`<div class="top"><button class="pill" data-a="map">‹ Stops</button></div>`:'',`<h1 style="margin-top:12px">Mishmish's Marrakesh</h1><p>For the grown-up. Do this on Wi-Fi before you go out.</p>
  <div class="card" id="off">${offTxt()}</div>
  <label><b>Your child's name</b><input type="text" id="nm" maxlength="16" autocomplete="off" placeholder="Type a name" value="${esc(S.name)}"></label>
  <div class="card"><h2>📍 Location</h2><p id="where">${whereTxt()}</p>${lnk(S.loc?'Try again':'Switch on location','gps')}<p style="font-size:15px">Your position stays on this phone.</p></div>
  <div class="card d"><h2>How it works</h2><ul><li>8 stops, in any order. You carry the phone between them.</li><li>With location on, the phone buzzes when you arrive, and stops you if it's the wrong place. Then ${esc(who())} gets the phone.</li><li>At each stop: a story, something to spot, a challenge and a photo.</li><li>Then you get one question to ask on the walk.</li></ul></div>
  <div class="card d"><h2>Before you go</h2><ul><li>Bring cash (dirhams): most tickets are paid at the door.</li><li>Majorelle Garden is online only: tickets.jardinmajorelle.com.</li><li>Street cats and other animals: look, don't touch. Rabies exists in Morocco.</li><li>Bikes ride fast through the narrow streets. Hold hands and keep to the side.</li></ul></div>
  <button class="lnk" style="text-align:left" data-a="voice">${S.voice?'☑':'☐'} Mishmish's voice and sounds</button>
  <button class="lnk" style="text-align:left" data-a="words">${S.words?'☑':'☐'} Read along: show every word she says</button>
  ${S.met?lnk('Start again from the beginning','reset'):''}`,big(S.met?'Back to the stops':'Hand the phone over: meet Mishmish','begin'));}
function vMap(){const n=suggest(),last=S.cur&&S.done[S.cur]?stop():null,A=Object.keys(AREAS);
  draw('g',`<div class="top"><span class="pill">🐾 ${nDone()} of ${GOLD} stamps</span><span class="sp"></span><button class="pill" data-a="setup">Settings</button></div>`,
  `${last?`<div class="ask">💬 On the way, ask ${esc(who())}:<br>“${esc(last.ask)}”<br><span style="font-weight:500;font-size:16px">Or: “Tell me the best thing you saw at ${esc(last.name)}.”</span></div>`:''}
  ${S.loc||GERR?'':lnk('📍 Use my location to find the nearest stop','gps')}
  ${n?`<div class="card" id="sug" data-id="${n.id}" data-near="${near()?1:0}" style="padding:0;overflow:hidden"><img src="photos/${n.photo}.jpg" alt="" style="display:block;width:100%;height:170px;object-fit:cover;object-position:${FX[n.photo]}"><div style="padding:12px 16px 18px"><h2>${near()&&n.ll?'Nearest':'Next'}: ${esc(n.name)}</h2><p>${loc(n)} <b data-km="${n.id}"></b></p>${openNow(n)?'':'<p>🕔 It may be closed at this time of day.</p>'}${big('Go here','goto',`data-id="${n.id}"`)}</div></div>`:'<div class="card"><h2>Every stop is done. Bravo!</h2></div>'}
  <h2 style="margin-top:4px">All the stops</h2>
  ${A.filter(a=>STOPS.some(s=>s.area===a)).map(a=>`<p style="margin:2px 0 -4px"><b>${AREAS[a]}</b></p>`+STOPS.filter(s=>s.area===a).map(s=>`<button class="row ${S.done[s.id]?'done':''}" data-a="goto" data-id="${s.id}"><img src="photos/${s.photo}.jpg" alt="" style="object-position:${FX[s.photo]}"><span>${esc(s.name)}<small>${S.done[s.id]?'✓ Stamp won':S.skip[s.id]?'Skipped for now':loc(s)}</small></span><span class="km" data-km="${s.id}"></span></button>`).join('')).join('')}
  <div class="seg" style="margin-top:6px"><button data-a="cert">🏅 Certificate</button><button data-a="album">📷 Photos</button></div>`,'');live();}
const gmap=s=>s.ll?`<a class="mapb" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.ll[0]},${s.ll[1]}&travelmode=${s.id==='maj'?'driving':'walking'}">🧭 Directions in Google Maps</a>`:'';
function vWalk(){const s=stop();draw('g',`<div class="top"><button class="pill" data-a="map">‹ Stops</button></div>`,
  `<div id="gps">${gpsBox(s)}</div>${card(s.photo,s)}${gmap(s)}${s.ll&&S.loc?'<p class="tip">🔔 The phone buzzes when you arrive, while this page is open. It can\'t while the phone is locked or Google Maps is on top: come back here and it checks again.</p>':''}
  <div class="card"><h2>Where to go</h2><p>${esc(s.where)}</p></div>
  <div class="card d"><h2>Good to know</h2><p>${esc(s.more)}</p></div>
  <details class="card"><summary>What ${esc(who())} will be asked</summary><ul>${s.answers.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></details>`,
  big("We've arrived: check the place",'check')+`<div class="two">${lnk('Closed or too busy: skip it','skip')}</div>`);turn();}
/* are we in the right place? GPS for the building, the photo for the exact spot */
function vCheck(){const s=stop();S.ui.t=S.ui.t||{};draw('g',`<div class="top"><button class="pill" data-a="walk">‹ Back</button></div>`,
  `<h1 id="ckh">Are you in the right place?</h1><div id="gps">${gpsBox(s,1)}</div>
  <div><h2 id="ckq">${s.ll?'Does it look like this?':'You need:'}</h2>${card(s.photo,s)}</div>
  ${s.see.map((t,i)=>`<button class="tk ${S.ui.t[i]?'on':''}" data-a="see" data-k="${i}" aria-pressed="${!!S.ui.t[i]}"><i>${S.ui.t[i]?'✓':''}</i>${esc(t)}</button>`).join('')}
  ${s.wrong?`<div class="card d"><b>Not the same?</b> ${esc(s.wrong)}</div>`:''}`,`<button class="big" id="ck" data-a="here"></button>`);checkBtn();turn();}
function checkBtn(){const b=$('#ck');if(!b)return;const s=stop(),all=s.see.every((_,i)=>S.ui.t&&S.ui.t[i]),v=verdict(s).k,sure=v==='ok'&&s.gps!=='poor';
  // GPS is sure: nothing to tick, one tap hands the phone over
  $('.main').classList.toggle('sure',sure);$('#ckh').textContent=sure?'Yes, this is the right place!':'Are you in the right place?';if(s.ll)$('#ckq').textContent=sure?'Now stand where you can see this:':'Does it look like this?';
  b.textContent=sure?`Give the phone to ${who()}`:all?`Yes! Give the phone to ${who()}`:v==='far'||v==='other'?`We're here anyway: give it to ${who()}`:`We're here! Give the phone to ${who()}`;}
async function vAlbum(){draw('g',`<div class="top"><button class="pill" data-a="map">‹ Stops</button></div>`,`<h1>Photos</h1><p>These stay on this phone only.</p><div id="al" style="display:grid;gap:12px"></div><details class="cr"><summary>Who took the photos in this page</summary><p>All from Wikimedia Commons, some cropped or brightened. ${CREDITS.map(c=>`${esc(c[0])}: ${esc(c[1])}, ${c[2]}`).join('; ')}.</p></details>`,'');
  let h='';for(const s of STOPS){for(const k of ['photo-','star-']){const u=await mine(k+s.id);if(u)h+=`<figure class="pc full"><img src="${u}" alt=""><figcaption>${s.icon} ${esc(s.name)}</figcaption>${zoomB(u,s.name)}</figure>`;}}
  const el=$('#al');if(el)el.innerHTML=h||'<div class="card">No photos yet.</div>';more();}
/* ---------- child screens ---------- */
function vMeet(){const k=S.ui.k||0;
  if(!k){draw('n','',`<div style="margin:auto 0;text-align:center"><button class="cat catbig" data-a="meet" aria-label="Wake Mishmish up"><img src="chars/sleep.webp" alt=""></button><h1 style="margin-top:16px">Shh! Somebody's asleep.</h1><p style="font-size:22px">Tap to wake her up!</p></div>`,'');return;}
  const P=[null,['wave','hello',"Hello!"],['talk','how','What do we do?'],['cert','how2','What do I win?'],['point','cats',"Yalla! Let's go!"]][k];
  draw('',childTop(),`<div style="margin:auto 0;display:grid;gap:14px">${cat(P[0],'catbig')}${bubble(words(LINES[P[1]],BOX[P[1]]))}</div>`,big(P[2],'meet'));AUTO=k===1?['name-hello','hello']:[P[1]];}
function vAsleep(){const s=stop();draw('n','',`<div style="margin:auto 0;text-align:center"><button class="cat catbig" data-a="wake" aria-label="Wake Mishmish up"><img src="chars/sleep.webp" alt=""></button><h1 style="margin-top:16px">Shh! Mishmish is asleep.</h1><p style="font-size:22px">Tap to wake her up!</p></div>`,'');}
function vRest(){draw('n','',`<div style="margin:auto 0;text-align:center"><div class="catbig"><img src="chars/sleep.webp" alt="" style="width:100%"></div><h1 style="margin-top:16px">Give me to your grown-up!</h1><p style="font-size:20px">Eyes up. Hold hands. Watch out for bikes.</p></div>`,big('Grown-up: where next?','map'));AUTO=['handover'];}
function vStop(){const s=stop();if(!s)return vMap();const P=parts(s),p=P[S.ph]||'story',u=S.ui;let top=childTop(1),miss=u.miss?`<div class="note">${esc(LINES.missing)}</div>`:'';
  if(p==='story'){draw('',top+strip(0),card(s.photo,s)+says('talk',words(s.story,s.box.story),'st'),big('What can I spot?','next'));AUTO=[isA()?'name-wake'+(1+S.n%3):'wake',s.id+'-story'];return;}
  if(p==='spot'){draw('',top+strip(1),card(u.c?s.close:s.photo,s,u.c?{cap:s.spot.cap}:{})+says('point',s.spot.say),big(esc(s.spot.btn),'next')+`<div class="two">${u.c?'':`<span id="clue">${lnk('🔎 Show me a picture','clue')}</span>`}${lnk("Can't see it?",'missing')}</div>`);AUTO=[s.id+'-spot'];return;}
  if(p==='spotted'){draw('',top+strip(1),card(s.close,s,{tag:'SPOTTED!'})+says('celebrate',words(s.spotted,s.box.spotted)),big('My challenge!','next'));AUTO=[s.id+'-spotted'];return;}
  if(p[0]==='c'){const i=+p.slice(1),t=s.steps[i],id=`${s.id}-c${i+1}`;let say=t.say,ids=[id],mid='',act='';const ps=t.pose||'think';
    const mb=t.k==='do'?lnk("Can't do it today?",'missing'):'';
    if(t.k==='do')act=big(esc(t.btn),'next');
    if(t.k==='pick')mid=`<div class="opts">${t.opts.map(([e,x],k)=>`<button class="o" data-a="pick" data-k="${k}"><i>${e}</i>${esc(x)}</button>`).join('')}</div>`;
    if(t.k==='list'){u.t=u.t||{};const n=Object.values(u.t).filter(Boolean).length;mid=`<div class="opts o3">${t.items.map(([e,x,ph],k)=>`<button class="o ${ph?'op':''} ${u.t[k]?'on':''}" data-a="tick" data-k="${k}" aria-pressed="${!!u.t[k]}">${ph?`<img src="photos/${ph}.jpg" alt="">`:`<i>${e}</i>`}<b>✓</b>${esc(x)}</button>`).join('')}</div>`;act=big(esc(t.btn),'next',n>=t.min?'':'disabled');}
    if(t.k==='draw'){mid='<canvas class="dr" id="cv" width="800" height="800" aria-label="Star drawing: draw with your finger"></canvas>';act=big(esc(t.btn),'star')+`<div class="two">${lnk('Start again','wipe')}</div>`;}
    if(t.k==='still'){if(u.run){draw('',top+strip(2),`<div style="margin:auto 0">${cat(ps,'catbig')}<div class="cd" id="cd">${t.secs}</div></div>`,'');return;}
      if(u.fin){say=t.done;ids=[id+'done'];act=big('Next','next');}else act=big('Go!','still');}
    if(u.miss)ids.unshift('missing');
    draw('',top+strip(2),miss+card(t.pic,s,t.cap?{cap:t.cap}:{})+says(ps,say)+mid,act+(mb?`<div class="two">${mb}</div>`:''));if(t.k==='draw')star();AUTO=ids;return;}
  if(p==='win'){draw('',top+strip(2),miss+`<div id="mystar">${card(s.win||s.close,s,{plain:1,stamp:1})}</div>${says('celebrate',words(s.fact,s.box.fact))}`,big('Photo time!','next'));
    AUTO=[...(u.miss?['missing']:['name-well'+(1+S.n%3)]),'stamp',s.id+'-fact'];if(s.id==='youssef')showMine('star-youssef','mystar');return;}
  draw('',top+strip(3),`<div id="mine">${card(s.photo,s)}</div>${says('camera',s.pose)}`,`<div class="duo"><label class="big w b" style="position:relative;overflow:hidden">📷 Take a photo<input type="file" accept="image/*" capture="environment" data-photo="${s.id}" style="position:absolute;opacity:0;inset:0"></label>${big('All done!','finish')}</div>`);
  AUTO=[s.id+'-pose'];showMine('photo-'+s.id,'mine');}
async function showMine(id,to){const u=await mine(id),el=document.getElementById(to);if(u&&el)el.innerHTML=`<figure class="pc ${to==='mystar'?'':'full'}"><img src="${u}" alt="Your picture" style="background:#fff">${to==='mystar'?stampH(stop()):''}${zoomB(u,to==='mystar'?'My star':stop().name)}</figure>`;}
/* ---------- certificate: drawn as one picture, so it can be shared ---------- */
async function vCert(){const n=nDone(),g=n>=GOLD,ok=n>=CERT,kid=S.ui.kid;
  draw('',kid?childTop():`<div class="top"><button class="pill" data-a="map">‹ Stops</button></div>`,`<canvas id="cert" width="900" height="1200" role="img" aria-label="${g?'Gold certificate':'Certificate'} for ${esc(who())}: ${n} stamps"></canvas>${ok?'':`<p style="text-align:center">${CERT-n} more stamp${CERT-n===1?'':'s'} to win it.</p>`}`,
   (ok&&!PREVIEW?`<button class="big w" data-a="share">📤 Share the certificate</button>`:'')+(kid?big('Give me to your grown-up','rest'):big('Back to the stops','map')));
  if(kid){AUTO=g?['name-cert','gold']:['name-cert','cert'];confetti();ding([523,659,784,1047]);}
  const im=new Image();im.src=`frames/${g?'gold':'normal'}.webp`;try{await im.decode();await Promise.all(['500','700','800'].map(w=>document.fonts.load(`${w} 40px B2`)));}catch(e){}
  const c=$('#cert');if(!c)return;const x=c.getContext('2d');x.drawImage(im,0,0,900,1200);x.textAlign='center';
  const line=(t,y,size,w,col,max=560,cx=450)=>{let z=size;do{x.font=`${w} ${z}px B2, sans-serif`;z-=2;}while(x.measureText(t).width>max&&z>14);x.fillStyle=col;x.fillText(t,cx,y);};
  const T=g?'#8a5a00':'#a8452c',K='#33201a';
  line(g?'★ GOLD ★':'MARRAKESH',222,34,800,T,400,480);
  line(ok?'Marrakesh Explorer':'Explorer in training',356,62,800,T);line('This certifies that',414,30,500,K);line(S.name.trim()||'Our explorer',500,86,800,'#137c7b');
  line('explored Marrakesh with Mishmish',556,30,500,K);line(`and won ${n} stamp${n===1?'':'s'}!`,596,34,700,K);
  const ic=STOPS.filter(s=>S.done[s.id]).map(s=>s.icon);x.font='46px sans-serif';x.fillStyle=K;const gap=68,x0=450-(ic.length-1)*gap/2;ic.forEach((e,i)=>x.fillText(e,x0+i*gap,672));
  if(g)line('Every secret found!',732,32,800,T,520);else line(ok?`${GOLD-n} more and it turns to gold!`:`${CERT-n} more to earn it!`,732,28,700,T,520);
  x.textAlign='left';x.fillStyle=K;x.font='500 26px B2, sans-serif';x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),172,960);x.font='800 38px B2, sans-serif';x.fillStyle=T;x.fillText('Mishmish 🐾',172,1012);}
async function share(){const c=$('#cert');if(!c)return;const b=await new Promise(r=>c.toBlob(r,'image/png'));const fn=(S.name.trim().replace(/[^\p{L}\p{N} _-]/gu,'')||'Marrakesh')+' certificate.png',f=new File([b],fn,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();a.remove();}
/* ---------- star drawing: every line is repeated eight times and mirrored ---------- */
function star(){const c=$('#cv'),x=c.getContext('2d'),C=['#137c7b','#1f4fa8','#f3b02c','#a8452c','#1f7a4d'];let p=null,n=0;
  const base=()=>{x.clearRect(0,0,800,800);x.save();x.translate(400,400);x.strokeStyle='#eadfc8';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,0);x.lineTo(0,-395);x.stroke();x.rotate(Math.PI/4);}x.restore();};base();c._base=base;
  x.lineCap=x.lineJoin='round';const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*800/r.width-400,(e.clientY-r.top)*800/r.height-400];};
  const seg=(a,b)=>{x.save();x.translate(400,400);x.strokeStyle=C[n%C.length];x.lineWidth=16;for(let i=0;i<8;i++){for(const m of [1,-1]){x.beginPath();x.moveTo(a[0]*m,a[1]);x.lineTo(b[0]*m,b[1]);x.stroke();}x.rotate(Math.PI/4);}x.restore();};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}p=at(e);seg(p,[p[0]+.1,p[1]]);};
  c.onpointermove=e=>{if(!p)return;const q=at(e);seg(p,q);p=q;};c.onpointerup=c.onpointercancel=()=>{if(p)n++;p=null;};}
let TMR;function countdown(){clearInterval(TMR);const s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui={run:1};render();let n=t.secs;ding([440]);
  TMR=setInterval(()=>{const el=$('#cd');if(!el)return clearInterval(TMR);n--;if(n<=0){clearInterval(TMR);ding([523,659,784]);go('stop',{ui:{fin:1}});}else el.textContent=n;},1000);}
function confetti(){const d=document.createElement('div');d.className='conf';d.innerHTML=[...Array(60)].map((_,i)=>`<i style="left:${Math.random()*100}%;background:${['#f3b02c','#a8452c','#137c7b','#1f4fa8'][i%4]};animation-delay:${Math.random()*1.4}s"></i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),5000);}
/* ---------- taps ---------- */
function nextPart(ui){const s=stop(),P=parts(s),to=S.ph+1;if(P[to]==='win'){const nw=!S.done[s.id];S.done[s.id]=S.done[s.id]||Date.now();delete S.skip[s.id];S.n++;if(nw)ding([659,784,988,1319]);}go('stop',{ph:to,ui:ui||{}});}
const ACT={
  // a recorded clip stops and carries on from the same word; the phone's own voice can only start again
  hear(){if(PAUSED){PAUSED=false;talking(true);AU.play().catch(()=>play(LAST));return;}
    if(app.classList.contains('talk')){if(!AU.paused){AU.pause();PAUSED=true;talking(false);}else hush();}else play(LAST.length?LAST:AUTO);},
  zoom(b){openPic(b.dataset.src,b.dataset.cap);},unzoom(){shutPic();},more(){const m=$('.main');const left=m.scrollHeight-m.clientHeight-m.scrollTop,st=m.clientHeight*.7;m.scrollBy({top:left<st*1.4?left:Math.round(st),behavior:'smooth'});},
  sheet(){sheet();},shut(){clearTimeout(ASK);ASK=0;shut();},unlock(){unlock();shut();},leave(){shut();go('map',{ui:{}});},
  words(){grab();S.words=!S.words;save();const o=$('#sheet');again();if(o)sheet();},
  gps(){grab();askGps();render();},voice(){grab();S.voice=!S.voice;save();if(!S.voice){hush();unlock();}const o=$('#sheet');again();if(o)sheet();},
  begin(){grab();go(S.met?'map':'meet',{ui:{}});},
  meet(){const k=(S.ui.k||0)+1;if(k===1)ding([523,784]);if(k>4){S.met=true;return go('rest',{ui:{}});}go('meet',{ui:{k}});},
  map(){go('map',{ui:{}});},setup(){go('setup',{ui:{}});},goto(b){go('walk',{cur:b.dataset.id,ph:0,ui:{}});},walk(){go('walk',{ui:{}});},check(){go('check',{ui:{}});},
  see(b){const k=b.dataset.k;S.ui.t=S.ui.t||{};S.ui.t[k]=!S.ui.t[k];save();const on=S.ui.t[k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'✓':'';checkBtn();},
  // before the child gets the phone: is this really the place?
  here(){const s=stop(),v=verdict(s);clearTimeout(ASK);ASK=0;if(wrongPlace(s,v))return wrongBox(s,v);
    if(v.k==='none'&&S.loc&&!GERR){alertBox('mid','📡','Checking where you are…','This takes a few seconds.',lnk('Carry on without GPS','herenow'));ASK=setTimeout(()=>{ASK=0;alertBox('mid','📡',"GPS can't find you",`Look at the photo: does it match <b>${esc(s.name)}</b>?`,big('Yes, it matches','herenow')+lnk('Look at the photo again','shut'));},10000);return;}
    ACT.herenow();},
  dohere(b){S.arr=b.dataset.id;go('check',{cur:b.dataset.id,ph:0,ui:{}});},herenow(){S.arr=S.cur;go('asleep',{ui:{}});},wake(){ding([523,784]);go('stop',{ph:0,ui:{}});},
  skip(){S.skip[S.cur]=1;go('map',{cur:null,ui:{}});},
  next(){nextPart();},missing(){const P=parts(stop());if(P[S.ph]==='spot')return go('stop',{ph:S.ph+2,ui:{miss:1}});nextPart({miss:1});},
  back(){if(S.ph>0)go('stop',{ph:S.ph-1,ui:{}});else go('asleep',{ui:{}});},
  clue(){S.ui.c=1;save();const s=stop();$('.main .pc').outerHTML=card(s.close,s,{cap:s.spot.cap});$('#clue').remove();$('.main').scrollTo({top:0,behavior:'smooth'});},
  pick(b){ding([660]);b.classList.add('on');setTimeout(()=>nextPart(),350);},
  tick(b){const k=b.dataset.k,s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui.t=S.ui.t||{};const on=S.ui.t[k]=!S.ui.t[k];save();ding([on?740:440]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);$('.act .big').disabled=Object.values(S.ui.t).filter(Boolean).length<t.min;},
  wipe(){$('#cv')._base();},star(){const c=$('#cv');c.toBlob(async b=>{if(b)await put('star-'+S.cur,b);nextPart();},'image/png');},
  still(){countdown();},
  finish(){const n=nDone();if(n>=GOLD&&!S.goldseen){S.goldseen=S.certseen=true;return go('cert',{ui:{kid:1}});}if(n>=CERT&&!S.certseen){S.certseen=true;return go('cert',{ui:{kid:1}});}go('rest',{ui:{}});},
  rest(){go('rest',{ui:{}});},cert(){go('cert',{ui:{}});},album(){go('album',{ui:{}});},share(){share();},
  reset(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear all the stamps';return;}const nm=S.name,l=S.loc,v=S.voice;S={name:nm,voice:v,loc:l,words:S.words,heard:{},done:{},skip:{},met:false,certseen:false,goldseen:false,v:'setup',cur:null,ph:0,ui:{},n:0,at:0};go('setup');}
};
function grab(){const n=$('#nm');if(n){S.name=n.value.trim();save();}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACT[b.dataset.a])ACT[b.dataset.a](b);});
document.addEventListener('change',async e=>{const i=e.target;if(i.dataset.photo&&i.files[0]){const id=i.dataset.photo;await keep('photo-'+id,i.files[0]);showMine('photo-'+id,'mine');play(['photo']);}else if(i.id==='nm')grab();});
document.addEventListener('visibilitychange',()=>{awake();if(document.hidden){hush();gpsOff();}else if(S.loc&&['map','walk','check','setup'].includes(S.v)){gpsOn();live();}});
setInterval(()=>{if(S.v==='walk'||S.v==='check'||S.v==='setup')live();},15000);
/* ---------- works without signal ---------- */
async function offline(){if(OFF.ok||OFF.none)return;try{const l=await (await fetch('assets.json',{cache:'no-store'})).json(),c=await caches.open(l.cache),k=new Set((await c.keys()).map(r=>new URL(r.url).pathname)),b=new URL('./',location.href).pathname;
    OFF.t=l.files.length;OFF.n=l.files.filter(f=>k.has(b+(f==='./'?'':f))).length;OFF.ok=OFF.n>=OFF.t;}catch(e){}const el=$('#off');if(el)el.innerHTML=offTxt();if(!OFF.ok)setTimeout(offline,2000);}
if(!PREVIEW&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(r=>{offline();try{r.update();}catch(e){}}).catch(()=>{OFF.none=true;const el=$('#off');if(el)el.innerHTML=offTxt();});
  let had=!!navigator.serviceWorker.controller,newer=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)newer=true;had=true;});
  setInterval(()=>{if(newer&&['setup','map','album'].includes(S.v)){newer=false;location.reload();}},2000);}else OFF.none=true;
/* ---------- start: the same screen if reopened within 3 hours ---------- */
if(S.at&&Date.now()-S.at>3*3600e3&&S.met){S.v='map';S.ui={};}
if(S.ui&&S.ui.run)S.ui={};
AUTO=[];render();LAST=AUTO;
