'use strict';
/* Mishmish's Marrakesh: words are in content.js, the list of recorded clips in audio.js */
const $=s=>document.querySelector(s),app=$('#app');
const loc=s=>esc(s.es).replace(/ · ([^·]+)$/,' · <bdi>$1</bdi>');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CERT=5,GOLD=8;
const LINES={...SAY};
STOPS.forEach(s=>{LINES[s.id+'-story']=s.story;LINES[s.id+'-spot']=s.spot.say;LINES[s.id+'-spotted']=s.spotted;
  s.steps.forEach((t,i)=>{LINES[`${s.id}-c${i+1}`]=t.say;if(t.done)LINES[`${s.id}-c${i+1}done`]=t.done;});LINES[s.id+'-fact']=s.fact;LINES[s.id+'-here']=s.here;if(s.q)LINES[s.id+'-q']=s.q.say;LINES[s.id+'-quiz']=s.quiz[0];LINES[s.id+'-pose']=s.pose;});
const CREDITS=[['Koutoubia','Misa.stefanovic.07','CC BY-SA 4.0'],['Koutoubia, the top','JasmineartGallery','CC BY-SA 4.0'],['Koutoubia and palm trees','Jakub Hałun','CC BY 4.0'],['Jemaa el-Fna at sunset','Herokk','CC BY-SA 4.0'],['Teapot and glass','الحمازي','CC BY-SA 4.0'],['Bahia Palace hall','Dahbi fatima zahrae','CC BY-SA 4.0'],['Lane to El Badi','Draceane','CC BY-SA 4.0'],['Giralda','Benjamin Smith','CC BY-SA 4.0'],['Jemaa el-Fna','Jakub Hałun','CC BY 4.0'],['Juice cart, El Badi Palace','Draceane','CC BY-SA 4.0'],['Tea on a tray','Munfarid1','CC BY-SA 4.0'],['Glass of mint tea','Adam Harangozó','CC BY-SA 4.0'],['Bahia Palace garden','Dahbi fatima zahrae','CC BY-SA 4.0'],['Bahia Palace ceilings','Vassia Atanassova (Spiritia)','CC BY-SA 4.0'],['Storks on the nest','Jakub Hałun','CC BY 4.0'],['Storks on the wall','Elgaard','CC BY-SA 4.0'],['Dyers\' souk','Laurenz','CC BY-SA 2.5'],['Red wool','Urbain J. Kinet','no known restrictions'],['Ben Youssef courtyard','Ymblanter','CC BY-SA 4.0'],['Ben Youssef tiles','Elena Tatiana Chis','CC BY-SA 4.0'],['Majorelle blue house','FriedrichFrisch','CC BY-SA 4.0'],['Majorelle cactuses','Thibdx','CC BY 4.0'],['Majorelle pots','Luc Viatour','CC BY-SA 3.0']];
/* ---------- saved state ---------- */
const KEY='mishmish-marrakesh-v1';
let S={name:'',voice:true,loc:null,done:{},skip:{},reach:{},star:{},stars:0,met:false,certseen:false,goldseen:false,words:false,heard:{},v:'setup',cur:null,ph:0,ui:{},n:0,at:0};
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j)S=Object.assign(S,j);else S.ver=2;}catch(e){}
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
  {const b=$('#gpsb');if(b&&S.loc&&fresh())b.remove();}
  document.querySelectorAll('[data-km]').forEach(el=>{const s=STOPS.find(x=>x.id===el.dataset.km);if(!s.ll||!near()){el.textContent='';return;}const d=dist(POS.ll,s.ll);el.innerHTML=`${d<4000&&s.id!=='maj'?`🚶 ${walkT(d)} min`:s.id==='maj'&&d>900?'🚕 taxi':`🚶 ${walkT(d)} min`}<small>${mtxt(d)}</small>`;});
  if(S.v==='map'){const n=suggest(),q=$('#gsel');if(n&&q&&!(S.ui||{}).sel&&(q.dataset.id!==n.id||q.dataset.near!==(near()?'1':'0'))&&$('.main').scrollTop<200&&!$('#sheet'))again();}
  if($('#mslot')){if(GM.st==='ok'&&GM.map)gmMe();else if(Date.now()-MT>8000){MT=Date.now();mapSlot();}}
  const w=$('#where');if(w)w.innerHTML=whereTxt();}
let MT=0;
/* ---------- alerts for the grown-up: you've arrived, or this isn't the place ---------- */
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}};
function alertBox(kind,icon,title,text,btns){dropPic();shut();const d=document.createElement('div');d.id='sheet';d.className='al '+kind;d.innerHTML=`<div class="in" role="alertdialog" aria-label="${esc(title)}"><div class="ic">${icon}</div><h2>${esc(title)}</h2><p>${text}</p>${btns}</div>`;document.body.append(d);}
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
function draw(cls,top,main,act){hush();clearInterval(SLT);app.className=cls;app.innerHTML=`<div class="zel"></div>${top}<div class="mid"><div class="main">${main}</div>${MORE}</div>${act?`<div class="act">${act}</div>`:''}`;
  $('.main').addEventListener('scroll',more,{passive:true});more();setTimeout(more,80);slides();}
// the bouncing arrow: there is more to see further down
function more(){const m=$('.main'),b=$('#more');if(m&&b)b.hidden=m.scrollHeight-m.clientHeight-m.scrollTop<=24;}
addEventListener('resize',more);document.addEventListener('load',()=>setTimeout(more,30),true);document.addEventListener('toggle',()=>setTimeout(more,30),true);
const words=(full,box)=>S.words||!S.voice||!box?full:box;
const big=(t,a,x='')=>`<button class="big" data-a="${a}" ${x}>${t}</button>`;
const lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`;
const cat=(p,c='')=>`<button class="cat ${c}" data-a="hear" aria-label="Hear Mishmish again"><img src="chars/${p}.webp" alt=""></button>`;
const hearB=()=>S.voice?`<button class="hear" id="hear" data-a="hear" aria-label="Hear Mishmish">${IC.play}</button>`:'';
// the play button never sits alone on a line
const bubble=t=>{const k=t.lastIndexOf(' ');return `<div class="say">${esc(t.slice(0,k+1))}<span class="nw">${esc(t.slice(k+1))}${hearB()}</span></div>`;};
const GU=t=>t.replace(/grown-up/g,'<span class="nw">grown-up</span>');
const says=(p,t,c='')=>`<div class="talkrow ${c}">${cat(p)}${bubble(t)}</div>`;
const ZOOM='<i class="zi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20M10.5 8v5M8 10.5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></i>';
const zoomB=(src,cap)=>`<button class="zm" data-a="zoom" data-src="${esc(src)}" data-cap="${esc(cap||'')}" aria-label="See the whole photo">${ZOOM}</button>`;
// the square photo card. o: kick (small line above), title, sub, cap (words in place of the name), tag, step (the four steps on top), pics (more photos that take turns), round (not edge to edge)
function card(p,s,o={}){const L=[p,...(o.pics||[]).filter(x=>x!==p)],t=o.title||o.cap||s.name;
  return `<figure class="pc ${o.round?'rnd':''}" ${L.length>1?'data-n="'+L.length+'"':''}>${L.map((x,i)=>`<img class="${i?'':'on'}" src="photos/${x}.jpg" alt="${esc(t)}" data-p="${x}" style="object-position:${FX[x]||'50% 50%'}">`).join('')}`+
   `<figcaption>${o.kick?`<em>${esc(o.kick)}</em>`:''}${esc(t)}${o.cap||o.sub===0?'':`<small>${loc(s)}</small>`}</figcaption>${o.tag||''}${zoomB(`photos/${p}.jpg`,t)}${L.length>1?`<div class="pdots">${L.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}${o.step!=null?strip(o.step):''}</figure>`;}
/* photos that take turns: every 4 seconds, or with a swipe; a touch stops them */
let SLT=0;
function slide(f,d){const I=[...f.querySelectorAll('img')],k=I.findIndex(i=>i.classList.contains('on')),n=(k+d+I.length)%I.length;I.forEach((x,i)=>x.classList.toggle('on',i===n));f.querySelectorAll('.pdots i').forEach((x,i)=>x.classList.toggle('on',i===n));const z=f.querySelector('.zm');if(z)z.dataset.src=`photos/${I[n].dataset.p}.jpg`;}
function slides(){const F=document.querySelectorAll('.pc[data-n]');if(!F.length)return;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)SLT=setInterval(()=>{if(!PIC)F.forEach(f=>slide(f,1));},4000);
  F.forEach(f=>{let x=null;f.style.touchAction='pan-y';f.onpointerdown=e=>{x=e.clientX;clearInterval(SLT);};f.onpointerup=e=>{if(x!=null&&Math.abs(e.clientX-x)>40){slide(f,e.clientX<x?1:-1);f.dataset.sw=Date.now();}x=null;};});}
const stampH=s=>`<div class="stamp"><i>${s.icon}</i>${esc(s.stamp)}</div>`;
const starP=()=>`<span class="pill star" aria-label="${S.stars||0} stars"><b>★</b> ${S.stars||0}</span>`;
const pawP=()=>`<button class="pill" data-a="book" aria-label="My stamps: ${nDone()} of ${GOLD}">🐾 ${nDone()}/${GOLD}</button>`;
const backP=t=>`<button class="pill bk" data-a="back" aria-label="Back">‹${t?' '+t:''}</button>`;
const childTop=back=>`<div class="top">${back?backP(''):''}${S.met?pawP():''}${S.met?starP():''}<span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`;
const grownTop=t=>`<div class="top">${t}<span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`;
/* the parts of a stop, in order: a few stops have one question with a right answer (q) */
const parts=s=>{const C=s.steps.map((_,i)=>'c'+i);return ['story','spot','spotted',...(s.q&&s.q.at==='before'?['q']:[]),...C,...(s.q&&s.q.at==='after'?['q']:[]),'win','photo'];};
const STEPS=['Story','Spot it','Challenge','Photo'];
const stepOf=p=>p==='story'?0:p[0]==='s'?1:p==='photo'?3:2;
const stepPh=(s,k)=>{const P=parts(s);return k===0?0:k===1?1:k===3?P.length-1:3;};
// how far he has been at this stop: those steps can be tapped again
function strip(i){const s=stop(),R=S.done[s.id]?99:(S.reach||{})[s.id]||0;return `<div class="steps">${STEPS.map((t,k)=>{const ph=stepPh(s,k),ok=k!==i&&ph<=R,dn=k<i||!!S.done[s.id]&&k<3;return `<button class="${k===i?'on':dn?'ok':''}" ${ok?`data-a="step" data-k="${k}"`:'disabled'} ${k===i?'aria-current="step"':''}>${dn&&k!==i?'✓ ':''}${t}</button>`;}).join('')}</div>`;}
/* stars: once for each thing */
function award(key,n){S.star=S.star||{};if(S.star[key])return 0;S.star[key]=n;S.stars=(S.stars||0)+n;save();return n;}
/* ---------- moving between screens: every screen is a step in the phone's history, so its back button goes back one screen ---------- */
const SK='mishmish-back';let STACK=[],OVER=false,CLOSING=false;
const snap=()=>({v:S.v,cur:S.cur,ph:S.ph,ui:JSON.parse(JSON.stringify(S.ui||{}))});
const keepStack=()=>{STACK=STACK.slice(-40);try{sessionStorage.setItem(SK,JSON.stringify(STACK));}catch(e){}};
try{if(history.state&&history.state.m)STACK=JSON.parse(sessionStorage.getItem(SK)||'[]');}catch(e){}
function push(){try{if(OVER){OVER=false;history.replaceState({m:1},'');}else history.pushState({m:1},'');return true;}catch(e){return false;}}
const VIEWS={setup:vSetup,welcome:vWelcome,hello:vHello,how:vHow,cats:vCats,map:vMap,walk:vWalk,check:vCheck,asleep:vAsleep,here:vHere,stop:vStop,cert:vCert,rest:vRest,album:vAlbum,book:vBook,quiz:vQuiz};
const GROWN=['map','walk','check','setup'];
function render(){clearTimeout(LOCKT);LOCK=null;clearTimeout(ASK);ASK=0;shut();const gp=GROWN.includes(S.v);if(gp&&S.loc){startCompass(false);gpsOn();}else if(!gp)gpsOff();(VIEWS[S.v]||vMap)();lock();turn();awake();if(S.v==='walk'||S.v==='check')watchOut();else RED='';}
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
function lock(){LOCK=lockKey();if(!LOCK)return;const b=$('.act .big');if(!b){LOCK=null;return;}b.dataset.orig=b.innerHTML;b.textContent='🎧 Listen to Mishmish first…';b.disabled=true;b.classList.add('locked');
  document.querySelectorAll('.steps button:not([disabled])').forEach(x=>{x.disabled=true;x.dataset.lk=1;});
  // never stuck: if the sound can't play, the button opens anyway after the time it would have taken
  const k=LOCK,t=AUTO.filter(i=>LINES[i]&&!nameLine(i)).reduce((a,i)=>a+(AUDIO.get(i)||LINES[i].length/11),0);LOCKT=setTimeout(()=>{if(LOCK===k)unlock();},(t*1.6+8)*1000);}
function unlock(){if(!LOCK)return;S.heard=S.heard||{};S.heard[LOCK]=1;LOCK=null;clearTimeout(LOCKT);save();const b=$('.act .big.locked');if(b){b.disabled=false;b.classList.remove('locked');b.innerHTML=b.dataset.orig;}document.querySelectorAll('.steps [data-lk]').forEach(x=>{x.disabled=false;delete x.dataset.lk;});}
/* ---------- the grown-ups' panel ---------- */
function shut(){const e=$('#sheet');if(e)e.remove();}
function sheet(){const old=$('#sheet .in'),y=old?old.scrollTop:0;shut();const s=['walk','check','asleep','here','stop','rest'].includes(S.v)?stop():null,d=document.createElement('div');d.id='sheet';
  const cur=s&&S.v!=='rest'&&!S.done[s.id];
  d.innerHTML=`<div class="in" role="dialog" aria-label="For grown-ups"><div class="gh"><h2>For grown-ups</h2><button class="pill" data-a="shut">Close</button></div>
  ${LOCK?`<button class="opt" data-a="unlock">🔓 Unlock Next (skip Mishmish's talking)</button>`:''}
  ${s?`<div class="card"><h2>Where is it?</h2><p>${esc(s.where)}</p></div><details class="card"><summary>What ${esc(who())} will be asked</summary><ul>${s.answers.map(a=>`<li>${esc(a)}</li>`).join('')}${s.q?`<li>Question: “${esc(s.q.say.replace('Quick question! ',''))}” Answer: ${esc(s.q.opts.find(o=>o[2])[1])}.</li>`:''}</ul></details><details class="card"><summary>The real history</summary>${s.hist.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`:''}
  <h3>The route: tap a stop to go there</h3><div class="chips">${ORDER.map((i,k)=>{const x=STOPS.find(q=>q.id===i);return `<button class="${S.done[i]?'ok':''} ${s&&s.id===i?'on':''}" data-a="goto" data-id="${i}"><b>${S.done[i]?'✓':k+1}</b>${esc(x.short)}</button>`;}).join('')}</div>
  <h3>Change of plan</h3>${cur?`<button class="opt" data-a="skip">⏭️ Skip this stop</button>`:''}${S.v!=='map'?`<button class="opt" data-a="map">🗺️ Choose another stop</button>`:''}
  ${nDone()?`<button class="opt" data-a="endday">🏁 We're done for today<small>Goes to the certificate, with the stamps so far. You can carry on another day.</small></button>`:''}
  <h3>Settings</h3><button class="opt" data-a="voice" aria-pressed="${S.voice}">${S.voice?'☑':'☐'} Mishmish's voice and sounds</button>
  <button class="opt" data-a="words" aria-pressed="${S.words}">${S.words?'☑':'☐'} Read along: show every word she says</button>
  <button class="opt" data-a="setup">⚙️ Location, no signal and tips</button></div>`;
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
/* ---------- maps for the grown-up: Google's map when there is signal, otherwise a drawn one ---------- */
const GMAP={key:'AIzaSyCikHEeG5qJmCdxqY5t8A7ImXATaBFUEzQ',id:'4319e18a05e5096fceee0342',host:'nikhilkhunteta-del.github.io'};
const GMOK=location.hostname===GMAP.host;let GM={st:'',map:null,el:null,marks:[],q:[]};
const numOf=s=>ORDER.indexOf(s.id)+1;
const inTown=()=>fresh()&&STOPS.some(s=>s.ll&&dist(POS.ll,s.ll)<3000);
const mapStops=one=>one?[one]:ORDER.map(i=>STOPS.find(s=>s.id===i)).filter(s=>s.ll);
// the drawn map: real positions, north at the top, no streets
function drawnMap(sel,tap){const L=mapStops(),la=L.map(s=>s.ll[0]),lo=L.map(s=>s.ll[1]),a1=Math.max(...la),a0=Math.min(...la),o0=Math.min(...lo),o1=Math.max(...lo),W=360,H=440,px=54,pt=40,pb=52,cs=Math.cos(rad(31.63));
  const k=Math.min((W-2*px)/((o1-o0)*cs),(H-pt-pb)/(a1-a0)),x0=(W-(o1-o0)*cs*k)/2,P=ll=>[x0+(ll[1]-o0)*cs*k,pt+(a1-ll[0])*k],mpu=111320/k;
  const n=suggest();let g='';
  const rt=L.map(s=>P(s.ll).map(v=>v.toFixed(1)).join(' '));g+=`<path d="M${rt.join('L')}" fill="none" stroke="#c9a878" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>`;
  const OFFS={kout:[0,36,'middle'],jemaa:[24,20,'start'],bahia:[0,36,'middle'],badi:[0,36,'middle'],souk:[-22,5,'end'],youssef:[22,5,'start'],maj:[24,5,'start']};
  L.forEach(s=>{const [x,y]=P(s.ll),dn=S.done[s.id],on=sel&&sel.id===s.id,o=OFFS[s.id];
    g+=`<g ${tap?`class="mp" data-a="pin" data-id="${s.id}" role="button" tabindex="0" aria-label="${esc(s.name)}"`:''}>${tap?`<circle cx="${x}" cy="${y}" r="27" fill="transparent"/>`:''}${on?`<circle cx="${x}" cy="${y}" r="24" fill="#f3b02c"/>`:n&&n.id===s.id?`<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#f3b02c" stroke-width="4"/>`:''}<circle cx="${x}" cy="${y}" r="17" fill="${dn?'#1f7a4d':'#fff'}" stroke="${dn?'#1f7a4d':'#137c7b'}" stroke-width="3.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="17" font-weight="800" fill="${dn?'#fff':'#0d5c5e'}">${dn?'✓':numOf(s)}</text><text x="${x+o[0]}" y="${y+o[1]}" text-anchor="${o[2]}" font-size="14" font-weight="800" fill="#33201a" stroke="#fdf3e1" stroke-width="4" paint-order="stroke">${esc(s.short)}</text></g>`;});
  if(inTown()){const [x,y]=P(POS.ll);if(x>-5&&x<W+5&&y>-5&&y<H+5)g+=`<circle cx="${x}" cy="${y}" r="15" fill="#1a73e833"/><circle cx="${x}" cy="${y}" r="8" fill="#1a73e8" stroke="#fff" stroke-width="3"/>`;}
  const bar=500/mpu;
  return `<svg class="dmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the stops"><rect width="${W}" height="${H}" fill="#f6e6c6"/>${g}<g font-size="12" font-weight="700" fill="#5d4534"><path d="M12 ${H-14}v-5h${bar.toFixed(1)}v5" fill="none" stroke="#5d4534" stroke-width="2"/><text x="12" y="${H-24}">500 m, about 10 min walk</text><text x="${W-22}" y="24" text-anchor="middle">N</text><path d="M${W-22} 30l5 13-5-3-5 3z"/></g></svg>`;}
function gmLoad(then){if(!GMOK||navigator.onLine===false)return;if(window.google&&google.maps&&google.maps.Map&&google.maps.marker){GM.st='ok';return then();}
  if(GM.st==='err')return;GM.q.push(then);if(GM.st==='loading')return;GM.st='loading';
  window.__gm=()=>{GM.st='ok';const q=GM.q;GM.q=[];q.forEach(f=>{try{f();}catch(e){}});};window.gm_authFailure=()=>{GM.st='err';GM.map=null;mapSlot();};
  const s=document.createElement('script');s.async=true;s.onerror=()=>{GM.st='';GM.q=[];s.remove();};
  s.src=`https://maps.googleapis.com/maps/api/js?key=${GMAP.key}&v=weekly&libraries=marker&loading=async&callback=__gm`;document.head.append(s);}
function gmDraw(slot){const AM=google.maps.marker.AdvancedMarkerElement,one=slot.dataset.one?STOPS.find(s=>s.id===slot.dataset.one):null,route=slot.dataset.mode==='route';GM.marks.forEach(m=>{m.map=null;});GM.marks=[];
  const B=new google.maps.LatLngBounds(),sel=SEL(),n=suggest();
  mapStops(one).forEach(s=>{const w=document.createElement('div');w.className='gpw';w.innerHTML=`<div class="gpin ${S.done[s.id]?'done':''} ${!one&&!route&&sel&&sel.id===s.id?'sel':n&&n.id===s.id?'sug':''}"><span>${S.done[s.id]?'✓':numOf(s)}</span></div><b class="glab">${esc(s.short)}</b>`;
    const m=new AM({map:GM.map,position:{lat:s.ll[0],lng:s.ll[1]},content:w,title:s.name,gmpClickable:!one&&!route});if(!one&&!route)m.addListener('gmp-click',()=>pinTap(s.id));GM.marks.push(m);if(one||!farOut()||s.id!=='maj')B.extend({lat:s.ll[0],lng:s.ll[1]});});
  if(GM.line){GM.line.setMap(null);GM.line=null;}
  if(route)GM.line=new google.maps.Polyline({map:GM.map,path:mapStops().map(s=>({lat:s.ll[0],lng:s.ll[1]})),strokeOpacity:0,icons:[{icon:{path:'M 0,-1 0,1',strokeOpacity:1,strokeColor:'#0d5c5e',scale:3},offset:'0',repeat:'14px'}]});
  GM.me=null;gmMe();if(inTown()&&(!one||dist(POS.ll,one.ll)<3000))B.extend({lat:POS.ll[0],lng:POS.ll[1]});
  if(one&&!inTown()){GM.map.setCenter(B.getCenter());GM.map.setZoom(16);}else GM.map.fitBounds(B,{top:52,bottom:44,left:44,right:44});}
// Majorelle is 2 km from the rest: the map frames the old town, unless only Majorelle is left or you're over there
const farOut=()=>left().some(s=>s.ll&&s.id!=='maj')&&!(inTown()&&dist(POS.ll,STOPS.find(s=>s.id==='maj').ll)<900);
function gmMe(){if(!GM.map||!inTown())return;const p={lat:POS.ll[0],lng:POS.ll[1]};if(GM.me){GM.me.position=p;return;}const d=document.createElement('div');d.className='gme';GM.me=new google.maps.marker.AdvancedMarkerElement({map:GM.map,position:p,content:d,title:'You are here',zIndex:999});GM.marks.push(GM.me);}
// shows the drawn map at once, then Google's on top of it if it loads
function mapSlot(){const s=$('#mslot');if(!s)return;const one=s.dataset.one?STOPS.find(x=>x.id===s.dataset.one):null,all=s.dataset.mode==='all';
  if(!GMOK||GM.st!=='ok'||!GM.map)s.innerHTML=drawnMap(all?SEL():one,all);
  gmLoad(()=>{const e=$('#mslot');if(!e)return;if(!GM.map){GM.el=document.createElement('div');GM.el.className='gmap';GM.map=new google.maps.Map(GM.el,{mapId:GMAP.id,center:{lat:31.6275,lng:-7.99},zoom:14,disableDefaultUI:true,zoomControl:true,isFractionalZoomEnabled:true,clickableIcons:false,gestureHandling:'greedy'});}
    e.innerHTML='';e.append(GM.el);gmDraw(e);});}
const slot=(mode,one)=>`<div id="mslot" class="mslot ${mode}" data-mode="${mode}" ${one?`data-one="${one}"`:''}></div>`;
const SEL=()=>STOPS.find(s=>s.id===(S.ui||{}).sel)||(n=>n&&n.ll?n:null)(suggest())||null;
function pinTap(id){S.ui.sel=id;save();const c=$('#gsel');if(c)c.innerHTML=selCard(STOPS.find(s=>s.id===id));if(GM.map&&GM.st==='ok')GM.marks.forEach(m=>{const p=m.content.querySelector&&m.content.querySelector('.gpin');if(p)p.classList.toggle('sel',m.title===STOPS.find(s=>s.id===id).name);});else mapSlot();live();more();}
/* ---------- grown-up screens ---------- */
let OFF={ok:false,n:0,t:0,none:false};
const offTxt=()=>OFF.none?'<b>Keep some signal</b>This browser can\'t save the page for use without internet.':OFF.ok?`<b>Ready without signal</b>The photos and voices are saved on this phone. (Google's map needs signal; without it you get a simple drawn one.)`:`<b>Saving for no signal: ${OFF.t?Math.floor(100*OFF.n/OFF.t):0}%</b>Keep this open on Wi-Fi until it says Ready.`;
const gc=(i,b,s)=>`<div class="gc"><i>${i}</i><div><b>${b}</b>${s||''}</div></div>`;
const togg=()=>`<button class="opt" data-a="voice" aria-pressed="${S.voice}">${S.voice?'☑':'☐'} Mishmish's voice and sounds</button><button class="opt" data-a="words" aria-pressed="${S.words}">${S.words?'☑':'☐'} Read along: show every word she says</button>`;
function vSetup(){const p=Math.min(3,Math.max(0,(S.ui||{}).p|0)),n=suggest()||STOPS[0],head=`<div><small class="kick">For the grown-up · ${p+1} of 4</small><h1>Mishmish's Marrakesh</h1><p class="sub">8 stops · a full day, or a few stops a day</p></div>`,dots=`<div class="gdots" aria-label="Page ${p+1} of 4">${[0,1,2,3].map(k=>`<i class="${k===p?'on':''}"></i>`).join('')}</div>`;
  const top=grownTop(S.met||nDone()?`<button class="pill" data-a="map">‹ Stops</button>`:p?backP(''):'');
  if(p===0)return draw('g',top,head+`<h3>How it works</h3><ol class="gol"><li>Mishmish the cat guides your child round 8 stops, in any order</li><li>At each stop: a story, something to spot, a challenge and a photo</li><li>Between stops you carry the phone, so your child looks at the city, not the screen. With location on, it buzzes when you arrive, and stops you if it's the wrong place</li><li>Your child gets a certificate at the end. All 8 stamps turn it to gold</li><li>Stories and facts can't be skipped the first time, so your child really listens</li></ol>${dots}`,big('Next: the route','spage','data-p="1"'));
  if(p===1){draw('g',top,head+`<h3>A suggested route (any order works)</h3>${slot('route')}<p class="sub">🫖 <b>3 Mint tea</b>: at any café, whenever you want a rest<br>🚕 <b>8 Majorelle</b>: a short taxi ride, north-west of the old town</p>${gc('🗺️','Any order','After each stop you choose where next, on the map or from the list.')}${gc('⏭️','Skip a stop, or stop early','Closed, busy or tired? Skip it, or tap “We\'re done for today” in Grown-ups. The certificate still comes, and you can carry on another day.')}${dots}`,big('Next: before you start','spage','data-p="2"'));return mapSlot();}
  if(p===2)return draw('g',top,head+`<h3>Before you start</h3>${gc('🔊','Volume up')}<div class="gc"><i>📍</i><div><b>Location</b><span id="where">${whereTxt()}</span>${S.loc&&fresh()?'':`<button class="mapb" id="gpsb" data-a="gps">${S.loc?'Try again':'Turn on location'}</button>`}<small>Your position stays on this phone.</small></div></div><div class="gc"><i>📶</i><div id="off">${offTxt()}</div></div>${gc('🔒','Pin the screen','So your child can\'t open other apps. Android: Settings, Security, Screen pinning (or App pinning). iPhone: Settings, Accessibility, Guided Access.')}${gc('💤','Let the phone lock between stops','It carries on where you left off. Only the buzz when you arrive needs this page open.')}${gc('🎟️','Tickets','Bring cash (dirhams): most are paid at the door. Majorelle Garden is online only: tickets.jardinmajorelle.com.')}${gc('🐈','Street cats and other animals','Look, don\'t touch. Rabies exists in Morocco.')}${gc('🛵','Bikes','They ride fast through the narrow streets. Hold hands and keep to the side.')}${gc('🙋','“Grown-ups” button at the top','Where the stop is, the real history, skip, voice on or off.')}${togg()}
    ${S.met||nDone()?lnk('Start again from the beginning','reset'):''}${dots}`,S.met?big('Back to the stops','map'):big('Next: the first stop','spage','data-p="3"'));
  draw('g',top,card(n.photo,n,{kick:'For the grown-up · 4 of 4',title:'Find '+n.name.replace(/^The /,'the '),pics:n.pics})+`<div class="card"><h2>Where to go</h2><p>${esc(n.where)}</p></div>${gc('🤝','Keep the phone until you\'re there','Then your child gets it, and meets Mishmish.')}<div class="two">${lnk('Start somewhere else','map')}</div>${dots}`,big('Show me the way','goto',`data-id="${n.id}"`));}
const kmB=s=>`<span class="km" data-km="${s.id}"></span>`;
const selCard=s=>s?`<img src="photos/${s.photo}.jpg" alt="" style="object-position:${FX[s.photo]}"><div><h2>${suggest()===s?(near()&&s.ll?'Nearest: ':'Next: '):''}${esc(s.name)}</h2><p>${loc(s)} ${kmB(s)}</p>${S.done[s.id]?'<p><b>✓ Stamp won</b></p>':openNow(s)?'':'<p>🕔 It may be closed at this time of day.</p>'}${big(S.done[s.id]?'Visit again':'Go here','goto',`data-id="${s.id}"`)}</div>`:'<div><h2>Every stop is done. Bravo!</h2></div>';
const row=s=>`<button class="row ${S.done[s.id]?'done':''}" data-a="goto" data-id="${s.id}"><img src="photos/${s.photo}.jpg" alt="" style="object-position:${FX[s.photo]}"><span>${esc(s.name)}<small>${S.done[s.id]?'✓ Stamp won':S.skip[s.id]?'Skipped for now':loc(s)}</small></span>${kmB(s)}</button>`;
function vMap(){const n=suggest(),last=S.cur&&S.done[S.cur]?stop():null,A=Object.keys(AREAS),map=(S.pv||'map')==='map',tea=STOPS.find(s=>s.id==='tea'),sel=map?SEL()||n:n;
  const close=near()&&!map?left().filter(s=>s.ll&&s!==n).sort((a,b)=>dist(POS.ll,a.ll)-dist(POS.ll,b.ll)).slice(0,2):[];
  draw('g',grownTop(`<button class="pill" data-a="book">🐾 ${nDone()} of ${GOLD}</button>`),
  `${last?`<div class="ask">💬 On the way, ask ${esc(who())}:<br>“${esc(last.ask)}”<br><span style="font-weight:500;font-size:16px">Or: “Tell me the best thing you saw at ${esc(last.name)}.”</span></div>`:''}
  <h1>${nDone()||S.met?'Where next?':'Where do you start?'}</h1>
  ${S.loc||GERR==='none'?'':`<button class="mapb" data-a="gps">📍 Use my location for the nearest stop</button>${GERR==='denied'?`<p class="sub">${whereTxt()}</p>`:''}`}
  <div class="seg v" role="tablist"><button data-a="pv" data-v="list" role="tab" aria-selected="${!map}">☰ List</button><button data-a="pv" data-v="map" role="tab" aria-selected="${map}">🗺️ Map</button></div>
  ${map?slot('all'):''}
  <div class="card sel" id="gsel" data-id="${n?n.id:''}" data-near="${near()?1:0}">${selCard(sel)}</div>
  ${map?`${S.done.tea&&(S.done.maj||!farOut())?'':`<h3>Outside this map</h3>${S.done.tea?'':row(tea)}${S.done.maj||!farOut()?'':row(STOPS.find(s=>s.id==='maj'))}`}<div class="two">${lnk('Change stop: see the full list','pv','data-v="list"')}</div>`
   :`${close.length?`<h3>Also close by</h3>${close.map(row).join('')}`:''}<h2 style="margin-top:4px">All the stops</h2>${A.filter(a=>STOPS.some(s=>s.area===a)).map(a=>`<div><h3>${AREAS[a]}</h3><p class="sub">${esc(HINTS[a])}</p></div>`+STOPS.filter(s=>s.area===a).map(row).join('')).join('')}`}
  <div class="seg" style="margin-top:6px"><button data-a="cert">🏅 Certificate</button><button data-a="album">📷 Photos</button></div>${nDone()?`<div class="two">${lnk("We're done for today",'endday')}</div>`:''}`,'');mapSlot();live();}
const gmap=s=>s.ll?`<a class="mapb" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.ll[0]},${s.ll[1]}&travelmode=${s.id==='maj'?'driving':'walking'}">🧭 Directions in Google Maps</a>`:'';
function vWalk(){const s=stop();draw('g',grownTop(`<button class="pill" data-a="map">‹ Stops</button>`),
  `${card(s.photo,s,{kick:nDone()?'Next stop':'Our adventure begins',pics:s.pics})}<div id="gps">${gpsBox(s)}</div>${gmap(s)}${s.ll&&S.loc?'<p class="tip">🔔 The phone buzzes when you arrive, while this page is open. It can\'t while the phone is locked or Google Maps is on top: come back here and it checks again.</p>':''}
  <div class="card"><h2>Where to go</h2><p>${esc(s.where)}</p></div>${s.ll?slot('one',s.id):''}
  <div class="card d"><h2>Good to know</h2><p>${esc(s.more)}</p></div>
  <details class="card"><summary>What ${esc(who())} will be asked</summary><ul>${s.answers.map(a=>`<li>${esc(a)}</li>`).join('')}${s.q?`<li>Question: “${esc(s.q.say.replace('Quick question! ',''))}” Answer: ${esc(s.q.opts.find(o=>o[2])[1])}.</li>`:''}</ul></details>
  <details class="card"><summary>The real history</summary>${s.hist.map(t=>`<p>${esc(t)}</p>`).join('')}</details>
  <div class="two">${lnk('Choose a different stop','map')}${lnk('Closed or too busy: skip it','skip')}</div>`,
  big("We've arrived: check the place",'check'));mapSlot();turn();}
/* are we in the right place? GPS for the building, the photo for the exact spot */
function vCheck(){const s=stop();S.ui.t=S.ui.t||{};draw('g',grownTop(backP('Back')),
  `<h1 id="ckh">Are you in the right place?</h1><div id="gps">${gpsBox(s,1)}</div>
  <div><h2 id="ckq">${s.ll?'Does it look like this?':'You need:'}</h2>${card(s.photo,s)}</div>
  ${s.see.map((t,i)=>`<button class="tk ${S.ui.t[i]?'on':''}" data-a="see" data-k="${i}" aria-pressed="${!!S.ui.t[i]}"><i>${S.ui.t[i]?'✓':''}</i>${esc(t)}</button>`).join('')}
  ${s.wrong?`<div class="card d"><b>Not the same?</b> ${esc(s.wrong)}</div>`:''}`,`<button class="big" id="ck" data-a="here"></button>`);checkBtn();turn();}
function checkBtn(){const b=$('#ck');if(!b)return;const s=stop(),all=s.see.every((_,i)=>S.ui.t&&S.ui.t[i]),v=verdict(s).k,sure=v==='ok'&&s.gps!=='poor';
  // GPS is sure: nothing to tick, one tap hands the phone over
  $('.main').classList.toggle('sure',sure);$('#ckh').textContent=sure?'Yes, this is the right place!':'Are you in the right place?';if(s.ll)$('#ckq').textContent=sure?'Now stand where you can see this:':'Does it look like this?';
  b.textContent=sure?`Give the phone to ${who()}`:all?`Yes! Give the phone to ${who()}`:v==='far'||v==='other'?`We're here anyway: give it to ${who()}`:`We're here! Give the phone to ${who()}`;}
/* ---------- child screens: the first time ---------- */
const pgDots=i=>`<div class="pg">${[0,1,2,3].map(k=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>`;
// a mystery voice: Mishmish only appears on the next screen
function vWelcome(){draw('',`<div class="top"><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`,card('jemaa-2',STOPS[0],{title:'Marrakesh',sub:0,pics:['kout','youssef','maj']})+`<div class="talkrow solo">${bubble(words(LINES.welcome,BOX.welcome))}</div>${pgDots(0)}`,big("Who's talking?",'to','data-v="hello"'));AUTO=['welcome'];}
function vHello(){draw('',childTop(1),`${cat('wave','catbig')}<div class="talkrow solo">${bubble(words(LINES.reveal+' '+LINES.hello+' '+LINES.ask,BOX.hello))}</div><label class="nm"><b>My name is</b><input type="text" id="nm" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Type your name" value="${esc(S.name)}"></label>${pgDots(1)}`,big("That's me!",'named'));AUTO=['reveal','hello','ask'];}
const mini=g=>`<figure class="mini ${g?'gold':''}"><div style="background-image:url(frames/${g?'gold':'normal'}.webp)"><small>${g?'★ GOLD ★':'MARRAKESH'}</small><b>Marrakesh Explorer</b><span>${esc(S.name.trim()||'You!')}</span></div><figcaption>${g?'All 8 stamps':'Your certificate'}</figcaption></figure>`;
function vHow(){const nm=S.name.trim();draw('',childTop(1),`<p class="hi">Salam${nm?', '+esc(nm):''}!</p><div class="how"><div class="s4">${[['📖','Story'],['👀','Spot it'],['🔍','Challenge'],['📷','Photo']].map(([e,t],i)=>`<div><em>${i+1}</em><i>${e}</i><b>${t}</b></div>`).join('')}</div><div class="minis">${mini(0)}<span>➜</span>${mini(1)}</div><p>Every stop = a stamp + <b class="sst">★ stars</b></p></div>${says('talk',words(LINES.how+' '+LINES.how2,BOX.how))}${pgDots(2)}`,big('Next','to','data-v="cats"'));AUTO=['nice','name-hello','how','how2'];}
function vCats(){draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px">${cat('point','catbig')}<div class="talkrow solo">${bubble(words(LINES.cats,BOX.cats))}</div></div>${pgDots(3)}`,big("Yalla! Let's go!",'met'));AUTO=['cats'];}
/* ---------- child screens: every stop ---------- */
const night=(t,p,x='')=>`<div style="margin:auto 0;text-align:center"><button class="cat catbig zz" data-a="${x||'hear'}" aria-label="Mishmish, asleep"><img src="chars/sleep.webp" alt=""></button><h1 style="margin-top:16px">${t}</h1>${p?`<p style="font-size:20px">${p}</p>`:''}</div>`;
function vAsleep(){draw('n','',night('Shh! Mishmish is asleep.','','wake'),big(S.name.trim()?`${esc(S.name.trim())}, wake Mishmish up!`:'Wake Mishmish up!','wake'));}
function vHere(){const s=stop();if(!s)return vMap();const w=S.ui.woke;draw('',childTop(1),card(s.photo,s,{kick:"We're here!",pics:s.pics})+says('wave',s.here),big("Let's explore!",'start'));AUTO=[...(w?[isA()?'name-wake'+(1+S.n%3):'wake']:[]),s.id+'-here'];}
function vRest(){const s=stop();draw('n',`<div class="top"><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`,night(`Give me to ${GU('your grown-up')}! ${hearB()}`,'Eyes up. Hold hands. Watch out for bikes.'),big('Grown-up: where next?','map'));AUTO=['handover'];}
const gain=n=>n?`<span class="gain">★ +${n}</span>`:'';
function vStop(){const s=stop();if(!s)return vMap();const P=parts(s),p=P[S.ph]||'story',u=S.ui=S.ui||{},k=stepOf(p);let top=childTop(1),miss=u.miss?`<div class="note">${esc(LINES.missing)}</div>`:'';
  if(p==='story'){draw('',top,card(s.photo,s,{step:0,pics:s.pics})+says('talk',words(s.story,s.box.story),'st'),big('What can I spot?','next'));AUTO=[s.id+'-story'];return;}
  if(p==='spot'){draw('',top,card(u.c?s.close:s.photo,s,{step:1,...(u.c?{cap:s.spot.cap}:{})})+says('point',s.spot.say),big(esc(s.spot.btn),'next')+`<div class="two">${u.c?'':`<span id="clue">${lnk('🔎 Show me a picture','clue')}</span>`}${lnk("Can't see it?",'missing')}</div>`);AUTO=[s.id+'-spot'];return;}
  if(p==='spotted'){draw('',top,card(s.close,s,{step:1,tag:`<span class="tag">👀 SPOTTED!${u.g?`<small>★ +${u.g}</small>`:''}</span>`})+says('celebrate',s.spotted,'st'),big(P[S.ph+1]==='q'?'Next':'My challenge!','next'));AUTO=[s.id+'-spotted'];return;}
  if(p==='q'){const W=u.w||[],ok=u.ok,nx=P[S.ph+1]==='win'?'My stamp!':'My challenge!';
    draw('',top,card(s.q.pic||s.photo,s,{step:2,kick:s.name,title:ok?'You got it!':'Quick question!',sub:0})+says(ok?'celebrate':W.length?'encourage':'think',ok?LINES.right:W.length?LINES.wrong:s.q.say)+(ok?'':`${W.length?`<p class="qh">${esc(s.q.say.replace('Quick question! ',''))}</p>`:''}<div class="qa">${s.q.opts.map(([e,t],i)=>`<button data-a="answer" data-k="${i}" ${W.includes(i)?'disabled':''}><i>${W.includes(i)?'✗':e}</i>${esc(t)}</button>`).join('')}</div>`),ok?big(nx,'next'):'');
    AUTO=ok?['right']:W.length?['wrong']:[s.id+'-q'];return;}
  if(p[0]==='c'){const i=+p.slice(1),t=s.steps[i],id=`${s.id}-c${i+1}`;let say=t.say,ids=[id],mid='',act='';const ps=t.pose||'think';
    const mb=t.k==='do'?lnk("Can't do it today?",'missing'):'';
    if(t.k==='do')act=big(esc(t.btn),'next');
    if(t.k==='pick')mid=`<div class="opts">${t.opts.map(([e,x],k)=>`<button class="o" data-a="pick" data-k="${k}"><i>${e}</i>${esc(x)}</button>`).join('')}</div>`;
    if(t.k==='list'){u.t=u.t||{};const n=Object.values(u.t).filter(Boolean).length;mid=`<div class="opts o3">${t.items.map(([e,x,ph],k)=>`<button class="o ${ph?'op':''} ${u.t[k]?'on':''}" data-a="tick" data-k="${k}" aria-pressed="${!!u.t[k]}">${ph?`<img src="photos/${ph}.jpg" alt="">`:`<i>${e}</i>`}<b>✓</b>${esc(x)}</button>`).join('')}</div>`;act=big(esc(t.btn),'next',n>=t.min?'':'disabled');}
    if(t.k==='draw'){mid='<canvas class="dr" id="cv" width="800" height="800" aria-label="Star drawing: draw with your finger"></canvas>';act=big(esc(t.btn),'star')+`<div class="two">${lnk('Start again','wipe')}</div>`;}
    if(t.k==='still'){if(u.run){draw('',top,`<div style="margin:auto 0">${cat(ps,'catbig')}<div class="cd" id="cd">${t.secs}</div></div>`,'');return;}
      if(u.fin){say=t.done;ids=[id+'done'];act=big('Next','next');}else act=big('Go!','still');}
    if(u.miss)ids.unshift('missing');
    draw('',top,card(t.pic,s,{step:2,...(t.cap?{cap:t.cap}:{})})+miss+says(ps,say)+mid,act+(mb?`<div class="two">${mb}</div>`:''));if(t.k==='draw')star();AUTO=ids;return;}
  if(p==='win'){const pic=s.win||s.close;draw('',top,`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(2)}${miss}<div class="prize">${u.g?`<span class="gain big3">★ +${u.g} stars!</span>`:''}<div class="pola" id="mystar"><img src="photos/${pic}.jpg" alt="${esc(s.name)}" style="object-position:${FX[pic]||'50% 50%'}">${zoomB(`photos/${pic}.jpg`,s.name)}</div>${stampH(s)}<p>Stamp <b>${nDone()} of ${GOLD}</b> · ★ ${S.stars||0} stars</p></div>${says('celebrate',words(s.fact,s.box.fact))}`,big('Photo time!','next'));
    AUTO=[...(u.miss?['missing']:['name-well'+(1+S.n%3)]),'stamp',s.id+'-fact'];if(s.id==='youssef')showStar();return;}
  draw('',top,`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(3)}${says('camera',s.pose)}<div class="post"><div id="mine">${postEmpty}</div><div class="lab"><b>${esc(s.name)}</b><small>MARRAKESH</small></div></div>`,photoAct(s,!!MINE['photo-'+s.id]));
  AUTO=[s.id+'-pose'];showMine(s.id);}
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="#fff" stroke-width="2"/></svg>';
const postEmpty=`<div class="pe">${CAM}<span>Your photo goes here</span></div>`;
const take=(c,t,id)=>`<label class="${c}" aria-label="Take a photo">${t}<input type="file" accept="image/*" capture="environment" data-photo="${id}"></label>`;
const photoAct=(s,has)=>has?big('All done!','finish')+`<div class="two">${take('lnk','Take it again',s.id)}</div>`:`<div class="shoot">${lnk('Skip','finish')}${take('shut',CAM,s.id)}${(S.star||{})['p:'+s.id]?'<span></span>':'<span class="gain">★ +1 star</span>'}</div>`;
async function showMine(id){const u=await mine('photo-'+id),el=$('#mine');if(u&&el&&S.cur===id){el.innerHTML=`<img src="${u}" alt="Your photo">${zoomB(u,stop().name)}`;$('.act').innerHTML=photoAct(stop(),true);more();}}
async function showStar(){const u=await mine('star-'+S.cur),el=$('#mystar');if(u&&el)el.innerHTML=`<img src="${u}" alt="My star" style="background:#fff">${zoomB(u,'My star')}`;}
/* ---------- his notebook, photos and the picture of everything ---------- */
function vBook(){const nm=S.name.trim(),n=nDone();draw('',childTop(1),`<div class="bk1">${cat('wave')}<div>${nm?`<p class="hi">${esc(nm)}'s</p>`:''}<h1>Explorer Notebook</h1><p>${n} of ${GOLD} stamps · ★ ${S.stars||0} stars</p><p><b>${n>=GOLD?'🥇 Gold certificate!':`🥇 ${GOLD-n} more for a gold certificate`}</b></p></div></div><h3 class="ink">My stamps: tap one to go there</h3><div class="stamps">${ORDER.map((i,k)=>{const s=STOPS.find(x=>x.id===i),d=S.done[i];return `<button class="${d?'d':''}" data-a="goto" data-id="${i}" aria-label="${esc(s.name)}${d?', stamp won':''}">${d?`<b>${esc(s.stamp)}</b><i>${s.icon}</i>`:`<i>${k+1}</i><small>${esc(s.short)}</small>`}</button>`;}).join('')}</div>`,
  `<div class="duo">${`<button class="big w" data-a="album">📷 My photos</button>`}${n>=3?`<button class="big w" data-a="quizgo">🎯 Quiz ${GU('my grown-up')}</button>`:`<button class="big w" data-a="cert">🏅 Certificate</button>`}</div>${big('Carry on exploring','carry')}`);}
async function vAlbum(){const nm=S.name.trim();draw('',childTop(1),`<h1>${nm?esc(nm)+"'s":'My'} photo album</h1><p>${nDone()} of ${GOLD} stamps · ★ ${S.stars||0} stars. The photos stay on this phone only.</p><div id="al"></div><details class="cr"><summary>Who took the photos in this page</summary><p>All from Wikimedia Commons, some cropped or brightened. ${CREDITS.map(c=>`${esc(c[0])}: ${esc(c[1])}, ${c[2]}`).join('; ')}. History: Wikipedia, UNESCO, Archnet, Musée Yves Saint Laurent Marrakech and guidebooks, checked December 2026.</p></details>`,big('🖼️ Make my collage','collage'));
  const g=async k=>{let h='';for(const s of STOPS){const u=await mine(k+s.id);if(u)h+=`<figure><img src="${u}" alt=""><figcaption>${esc(s.name)}</figcaption>${zoomB(u,s.name)}</figure>`;}return h;};
  const a=await g('photo-'),b=await g('star-'),el=$('#al');if(el)el.innerHTML=(a?`<div class="alb">${a}</div>`:'<div class="card">Photos you take at photo time appear here.</div>')+(b?`<h3 class="ink">My drawings</h3><div class="alb">${b}</div>`:'');more();}
const pic=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
const fonts=()=>Promise.all(['500','700','800'].map(w=>document.fonts.load(`${w} 40px B2`))).catch(()=>{});
let COL=null;
async function collage(){await fonts();const L=[];for(const s of STOPS){const u=await mine('photo-'+s.id)||await mine('star-'+s.id);if(u)L.push([s,u]);}
  const W=1080,pad=50,gap=28,cols=L.length>4?3:2,cw=(W-2*pad-gap*(cols-1))/cols,ch=cw*.92+80,rows=Math.ceil(L.length/cols),top=270,sy=top+(rows?rows*(ch+gap):110)+30,H=sy+70+2*250+90,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),F=(w,z)=>{x.font=`${w} ${z}px B2, sans-serif`;};
  x.fillStyle='#fdf3e1';x.fillRect(0,0,W,H);const C=['#137c7b','#f3b02c','#a8452c'];for(let i=0;i<W/60;i++){for(const [y,d] of [[0,26],[H,-26]]){x.fillStyle=C[i%3];x.beginPath();x.moveTo(i*60,y);x.lineTo(i*60+60,y);x.lineTo(i*60+30,y+d);x.fill();}}
  try{const m=await pic('chars/wave.webp'),k=200/Math.max(m.width,m.height);x.drawImage(m,pad,50,m.width*k,m.height*k);}catch(e){}
  x.fillStyle='#33201a';F(800,60);x.fillText((S.name.trim()?S.name.trim()+"'s":'My')+' Marrakesh',pad+200,120);x.fillText('adventure',pad+200,182);F(500,30);x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),pad+200,228);
  for(let i=0;i<L.length;i++){const [s,u]=L[i],px=pad+(i%cols)*(cw+gap),py=top+Math.floor(i/cols)*(ch+gap);x.save();x.translate(px+cw/2,py+ch/2);x.rotate((i%2?1:-1)*(1.2+(i%3)*.6)*Math.PI/180);x.translate(-cw/2,-ch/2);x.shadowColor='#0003';x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle='#fff';x.fillRect(0,0,cw,ch);x.shadowColor='transparent';
    const b=cw*.04,w=cw-2*b,h=cw*.92-b;try{const m=await pic(u),k=Math.max(w/m.width,h/m.height),sw=w/k,sh=h/k;x.drawImage(m,(m.width-sw)/2,(m.height-sh)/2,sw,sh,b,b,w,h);}catch(e){}
    x.fillStyle='#33201a';x.textAlign='center';let z=cols===3?28:36;do{F(700,z);z-=2;}while(x.measureText(s.name).width>cw-20&&z>12);x.fillText(s.name,cw/2,ch-28);x.restore();}
  if(!L.length){F(500,32);x.fillStyle='#6b5140';x.fillText('(No photos yet: take some at photo time!)',pad,top+50);}
  x.fillStyle='#33201a';F(800,42);x.textAlign='left';x.fillText(`My stamps: ${nDone()} of ${GOLD}`,pad,sy+36);x.textAlign='center';
  ORDER.forEach((id,i)=>{const s=STOPS.find(q=>q.id===id),d=S.done[id],cx=pad+122+(i%4)*245,cy=sy+175+Math.floor(i/4)*250;x.beginPath();x.arc(cx,cy,104,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=d?8:4;x.setLineDash(d?[]:[10,9]);x.strokeStyle=d?C[i%3===1?2:i%3]:'#c9ab7c';x.stroke();x.setLineDash([]);x.fillStyle=d?C[i%3===1?2:i%3]:'#9a7f5a';
    if(d){x.font='64px sans-serif';x.fillText(s.icon,cx,cy+8);let z=26;do{F(800,z);z-=2;}while(x.measureText(s.stamp).width>165&&z>12);x.fillText(s.stamp,cx,cy+58);}else{F(800,54);x.fillText(i+1,cx,cy+18);}});
  x.textAlign='left';x.fillStyle='#a8452c';F(800,34);x.fillText(`★ ${S.stars||0} stars`,pad,H-50);x.textAlign='right';x.fillText('explored with Mishmish 🐾',W-pad,H-50);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.9));}
async function collageUI(){over();shut();const d=document.createElement('div');d.id='sheet';d.innerHTML='<div class="in"><h2>Making your collage…</h2></div>';d.onclick=e=>{if(e.target===d)closeOver();};document.body.append(d);
  try{COL=await collage();}catch(e){COL=null;}if(!d.isConnected)return;
  d.innerHTML=COL?`<div class="in" role="dialog" aria-label="My collage"><div class="gh"><h2>My collage</h2><button class="pill" data-a="shut">Close</button></div>${PREVIEW?'<p>Press and hold the picture to save it.</p>':big('📤 Share or save','sharecol')}<img src="${URL.createObjectURL(COL)}" alt="Collage of the photos and stamps" style="width:100%;border-radius:12px"></div>`:`<div class="in"><h2>Sorry, that didn't work</h2><p>Try again in a moment.</p>${big('Close','shut')}</div>`;}
async function send(b,end){const fn=(S.name.trim().replace(/[^\p{L}\p{N} _-]/gu,'')||'Marrakesh')+' '+end,f=new File([b],fn,{type:b.type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();a.remove();}
/* ---------- quiz your grown-up: three questions from the stops he has done ---------- */
function vQuiz(){const u=S.ui,L=u.l||[];
  if(!L.length){draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px">${cat('point','catbig')}<h1 style="text-align:center">Bonus challenge!</h1><div class="talkrow solo">${bubble(words(LINES.quiz,"Let's quiz your grown-up! Do they know the answers?"))}</div></div>`,big('Start the quiz!','quizstart'));AUTO=['quiz'];return;}
  if(u.i>=L.length){const r=u.r||0;draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px;text-align:center">${cat('celebrate','catbig')}<h1>${GU('Your grown-up')} got ${r} out of ${L.length}!</h1><p style="font-size:20px">${r===L.length?'Were they listening all along?':r?'Not bad for a grown-up.':'You\'ll have to teach them!'}</p></div>`,big('See my certificate','cert'));return;}
  const s=STOPS.find(x=>x.id===L[u.i]),a=u.a;draw('',childTop(1),`<h3 class="ink">Grown-up quiz · ${u.i+1} of ${L.length}</h3>${says(a?(a==='right'?'celebrate':'encourage'):'think',a?LINES['quiz-'+a]:s.quiz[0])}<div class="card"><b>The answer, just for you</b>${u.peek||a?`<p style="font-size:20px">${esc(s.quiz[1])}</p>`:`<button class="big w" data-a="peek">Peek (don't let them see!)</button>`}</div>`,
   a?big(u.i+1<L.length?'Next question':'How did they do?','quiznext'):`<div class="duo"><button class="big gr" data-a="grade" data-k="right">They got it!</button><button class="big rd" data-a="grade" data-k="wrong">They got it wrong!</button></div>`);AUTO=a?['quiz-'+a]:[s.id+'-quiz'];}
/* ---------- certificate: drawn as one picture, so it can be shared ---------- */
const DID=()=>['maj','badi','youssef','jemaa','bahia','kout','souk','tea'].filter(i=>S.done[i]).slice(0,3).map(i=>STOPS.find(s=>s.id===i).did);
async function vCert(){const n=nDone(),g=n>=GOLD,ok=n>=CERT||(S.ended&&n>0),kid=S.ui.kid,D=ok?DID():[],P=(e,t,a)=>`<button class="pill" data-a="${a}">${e} ${t}</button>`;
  const cele=kid&&!S.ui.seen;if(cele){S.ui.seen=1;WAIT=S.voice?1400:0;}save();
  draw('',childTop(1),`<div class="cw ${g?'gold':''}"><canvas id="cert" width="900" height="1200" role="img" aria-label="${g?'Gold certificate':'Certificate'} for ${esc(who())}: ${n} stamps${D.length?'. '+esc(D.join('. ')):''}"></canvas></div><div class="pills">${ok?hearB():''}${n>=3?P('🎯','Quiz your grown-up','quizgo'):''}${ok&&!PREVIEW?P('📤','Share','share'):''}${P('📷','Photos and collage','album')}</div>${ok?'':`<p style="text-align:center">${CERT-n} more stamp${CERT-n===1?'':'s'} to win it.</p>`}`,
   n>=GOLD?(kid?big('Give me to your grown-up','rest'):big('My photos and collage','album')):kid&&!S.ui.day?big('Give me to your grown-up','rest'):big('Keep exploring','map'));
  if(ok)AUTO=S.ui.day&&n<CERT?['name-cert','day']:g?['name-cert','gold']:['name-cert','cert'];
  const im=await pic(`frames/${g?'gold':'normal'}.webp`).catch(()=>null);await fonts();const c=$('#cert');if(!c||!im)return;const x=c.getContext('2d');
  const paint=k=>{x.clearRect(0,0,900,1200);x.drawImage(im,0,0,900,1200);x.textAlign='center';
    const line=(t,y,size,w,col,max=560,cx=450)=>{let z=size;do{x.font=`${w} ${z}px B2, sans-serif`;z-=2;}while(x.measureText(t).width>max&&z>14);x.fillStyle=col;x.fillText(t,cx,y);};
    const T=g?'#8a5a00':'#a8452c',K='#33201a';
    line(g?'★ GOLD ★':'MARRAKESH',222,34,800,T,400,480);line(ok?'Marrakesh Explorer':'Explorer in training',352,62,800,T);line('This certifies that',404,28,500,K);line(S.name.trim()||'Our explorer',486,82,800,'#137c7b');
    line('explored Marrakesh with Mishmish',538,30,500,K);line(`and won ${n} stamp${n===1?'':'s'}!`,578,34,700,K);
    const ic=STOPS.filter(s=>S.done[s.id]).map(s=>s.icon);x.font='42px sans-serif';x.fillStyle=K;const gap=62,x0=450-(ic.length-1)*gap/2;ic.forEach((e,i)=>x.fillText(e,x0+i*gap,642));
    line(`★ ${S.stars||0} stars · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`,690,26,700,K,520);
    line(g?'Every secret found!':ok?`${GOLD-n} more and it turns to gold!`:`${CERT-n} more to earn it!`,728,28,800,T,520);
    x.textAlign='left';D.slice(0,k).forEach((t,i)=>{const y=796+i*46;x.fillStyle='#1f7a4d';x.font='800 34px B2, sans-serif';x.fillText('✓',166,y);let z=30;do{x.font=`700 ${z}px B2, sans-serif`;z-=1;}while(x.measureText(t).width>(i?i>1?350:365:380)&&z>14);x.fillStyle=K;x.fillText(t,200,y);});
    x.fillStyle=K;x.font='500 24px B2, sans-serif';x.fillText('signed,',172,968);x.font='800 38px B2, sans-serif';x.fillStyle=T;x.fillText('Mishmish 🐾',172,1010);};
  if(!cele||!ok)return paint(3);const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;fanfare(g);if(calm)return paint(3);
  paint(0);D.forEach((_,i)=>setTimeout(()=>{if(!c.isConnected)return;paint(i+1);thump();c.classList.remove('th');void c.offsetWidth;c.classList.add('th');},1000+i*450));
  setTimeout(()=>{if(!c.isConnected)return;confetti(g);if(g)$('.cw').classList.add('shine');},1200+D.length*450);}
async function share(){const c=$('#cert');if(!c)return;send(await new Promise(r=>c.toBlob(r,'image/png')),'certificate.png');}
function tone(f,d,l,v,ty='triangle',to){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+.05+d;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l*.8);o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+l*.6);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.start(t);o.stop(t+l+.02);}
function snd(f){if(!S.voice)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();f();}catch(e){}}
const fanfare=g=>snd(()=>[[523,0,.16],[659,.15,.16],[784,.3,.16],[1047,.45,.7],[g?784:659,.45,.7],...(g?[[1319,.62,.6]]:[])].forEach(([f,d,l])=>tone(f,d,l,.14)));
const thump=()=>snd(()=>tone(170,0,.16,.4,'sine',60));
function confetti(g){const d=document.createElement('canvas');d.className='conf';d.setAttribute('aria-hidden','true');document.body.append(d);const W=d.width=innerWidth,H=d.height=innerHeight,c=d.getContext('2d'),C=g?['#f6d36b','#e0b53a','#c9971a','#fff3c4','#ffe08a']:['#f3b02c','#a8452c','#137c7b','#1f4fa8','#ffffff'],P=[];
  for(let i=0;i<(g?170:140);i++)P.push({x:W*(.2+Math.random()*.6),y:H*.3,vx:(Math.random()-.5)*9,vy:-4-Math.random()*9,r:Math.random()*6.28,vr:(Math.random()-.5)*.35,w:6+Math.random()*7,h:4+Math.random()*5,c:C[i%C.length],s:g&&i%4===0});
  const t0=performance.now();(function f(now){const t=now-t0;c.clearRect(0,0,W,H);c.globalAlpha=t>3000?Math.max(0,1-(t-3000)/700):1;P.forEach(p=>{p.vy+=.22;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;if(p.s){c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?2.5:9;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.fill();}else c.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*1.7)));c.restore();});if(t<3700&&d.isConnected)requestAnimationFrame(f);else d.remove();})(t0);}
/* ---------- star drawing: every line is repeated eight times and mirrored ---------- */
function star(){const c=$('#cv'),x=c.getContext('2d'),C=['#137c7b','#1f4fa8','#f3b02c','#a8452c','#1f7a4d'];let p=null,n=0;
  const base=()=>{x.clearRect(0,0,800,800);x.save();x.translate(400,400);x.strokeStyle='#eadfc8';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,0);x.lineTo(0,-395);x.stroke();x.rotate(Math.PI/4);}x.restore();};base();c._base=base;
  x.lineCap=x.lineJoin='round';const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*800/r.width-400,(e.clientY-r.top)*800/r.height-400];};
  const seg=(a,b)=>{x.save();x.translate(400,400);x.strokeStyle=C[n%C.length];x.lineWidth=16;for(let i=0;i<8;i++){for(const m of [1,-1]){x.beginPath();x.moveTo(a[0]*m,a[1]);x.lineTo(b[0]*m,b[1]);x.stroke();}x.rotate(Math.PI/4);}x.restore();};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}p=at(e);seg(p,[p[0]+.1,p[1]]);};
  c.onpointermove=e=>{if(!p)return;const q=at(e);seg(p,q);p=q;};c.onpointerup=c.onpointercancel=()=>{if(p)n++;p=null;};}
/* ---------- taps ---------- */
function nextPart(ui){const s=stop(),P=parts(s),to=S.ph+1;let g=0;
  if(P[to]==='spotted')g=award('s:'+s.id,1);
  if(P[to]==='win'){const nw=!S.done[s.id];S.done[s.id]=S.done[s.id]||Date.now();delete S.skip[s.id];S.n++;g=award('w:'+s.id,3);if(nw)ding([659,784,988,1319]);}
  go('stop',{ph:to,ui:{...(ui||{}),...(g?{g}:{})}});}
const ACT={
  // a recorded clip stops and carries on from the same word; the phone's own voice can only start again
  hear(){if(PAUSED){PAUSED=false;talking(true);AU.play().catch(()=>play(LAST));return;}
    if(app.classList.contains('talk')){if(!AU.paused){AU.pause();PAUSED=true;talking(false);}else hush();}else play(LAST.length?LAST:AUTO);},
  zoom(b){const f=b.closest('.pc');if(f&&Date.now()-(f.dataset.sw||0)<400)return;openPic(b.dataset.src,b.dataset.cap);},unzoom(){closeOver();},more(){const m=$('.main');const left=m.scrollHeight-m.clientHeight-m.scrollTop,st=m.clientHeight*.7;m.scrollBy({top:left<st*1.4?left:Math.round(st),behavior:'smooth'});},
  sheet(){over();sheet();},shut(){clearTimeout(ASK);ASK=0;closeOver();},unlock(){unlock();closeOver();},
  words(){grab();S.words=!S.words;save();const o=$('#sheet');again();if(o)sheet();},
  gps(){grab();askGps();again();},voice(){grab();S.voice=!S.voice;save();if(!S.voice){hush();unlock();}const o=$('#sheet');again();if(o)sheet();},
  spage(b){go('setup',{ui:{p:+b.dataset.p}});},to(b){go(b.dataset.v,{ui:{}});},
  named(){grab();ding([523,784]);go('how',{ui:{}});},met(){S.met=true;S.sleep=false;S.n++;go('here',{ph:0,ui:{}});},
  map(){go('map',{ui:{}});},setup(){go('setup',{ui:{p:2}});},goto(b){go('walk',{cur:b.dataset.id,ph:0,ui:{}});},walk(){go('walk',{ui:{}});},check(){go('check',{ui:{}});},
  pv(b){S.pv=b.dataset.v;save();again();},pin(b){pinTap(b.dataset.id);},book(){go('book',{ui:{}});},carry(){if(STACK.length)goBack();else go('map',{ui:{}});},
  see(b){const k=b.dataset.k;S.ui.t=S.ui.t||{};S.ui.t[k]=!S.ui.t[k];save();const on=S.ui.t[k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'✓':'';checkBtn();},
  // before the child gets the phone: is this really the place?
  here(){const s=stop(),v=verdict(s);clearTimeout(ASK);ASK=0;if(wrongPlace(s,v))return wrongBox(s,v);
    if(v.k==='none'&&S.loc&&!GERR){alertBox('mid','📡','Checking where you are…','This takes a few seconds.',lnk('Carry on without GPS','herenow'));ASK=setTimeout(()=>{ASK=0;alertBox('mid','📡',"GPS can't find you",`Look at the photo: does it match <b>${esc(s.name)}</b>?`,big('Yes, it matches','herenow')+lnk('Look at the photo again','shut'));},10000);return;}
    ACT.herenow();},
  // the first time the child meets Mishmish; after that she is only asleep if she went to sleep
  dohere(b){S.arr=b.dataset.id;go('check',{cur:b.dataset.id,ph:0,ui:{}});},herenow(){S.arr=S.cur;go(!S.met?'welcome':S.sleep===false?'here':'asleep',{ph:0,ui:{}});},
  wake(){ding([523,784]);S.sleep=false;S.n++;go('here',{ph:0,ui:{woke:1}});},start(){go('stop',{ph:0,ui:{}});},
  step(b){const s=stop();go('stop',{ph:stepPh(s,+b.dataset.k),ui:{}});},
  skip(){S.skip[S.cur]=1;go('map',{cur:null,ui:{}});},
  next(){nextPart();},missing(){const P=parts(stop());if(P[S.ph]==='spot'){return go('stop',{ph:S.ph+(P[S.ph+2]==='q'?3:2),ui:{miss:1}});}nextPart({miss:1});},
  back(){goBack();},
  clue(){S.ui.c=1;save();const s=stop();$('.main .pc').outerHTML=card(s.close,s,{step:1,cap:s.spot.cap});$('#clue').remove();$('.main').scrollTo({top:0,behavior:'smooth'});},
  answer(b){const k=+b.dataset.k,o=stop().q.opts[k];if(o[2]){ding([660,880]);S.ui.ok=1;}else{ding([300,240]);S.ui.w=[...(S.ui.w||[]),k];}save();const y=$('.main').scrollTop;AUTO=[];render();$('.main').scrollTop=y;play(AUTO);},
  pick(b){ding([660]);b.classList.add('on');setTimeout(()=>nextPart(),350);},
  tick(b){const k=b.dataset.k,s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui.t=S.ui.t||{};const on=S.ui.t[k]=!S.ui.t[k];save();ding([on?740:440]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);$('.act .big').disabled=Object.values(S.ui.t).filter(Boolean).length<t.min;},
  wipe(){$('#cv')._base();},star(){const c=$('#cv');c.toBlob(async b=>{if(b)await put('star-'+S.cur,b);nextPart();},'image/png');},
  still(){countdown();},
  finish(){const n=nDone();S.sleep=true;if(n>=GOLD&&!S.goldseen){S.goldseen=S.certseen=true;return go('cert',{ui:{kid:1}});}if(n>=CERT&&!S.certseen){S.certseen=true;return go('cert',{ui:{kid:1}});}go('rest',{ui:{}});},
  endday(){S.ended=true;S.sleep=true;const first=!S.dayseen&&nDone()<CERT;S.dayseen=true;go('cert',{ui:first?{kid:1,day:1}:{}});},
  rest(){go('rest',{ui:{}});},cert(){go('cert',{ui:{}});},album(){go('album',{ui:{}});},share(){share();},collage(){collageUI();},sharecol(){if(COL)send(COL,'collage.jpg');},
  quizgo(){go('quiz',{ui:{}});},quizstart(){const L=STOPS.filter(s=>S.done[s.id]).map(s=>s.id);for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}go('quiz',{ui:{l:L.slice(0,3),i:0,r:0}});},
  peek(b){S.ui.peek=1;save();b.outerHTML=`<p style="font-size:20px">${esc(STOPS.find(s=>s.id===S.ui.l[S.ui.i]).quiz[1])}</p>`;},grade(b){const u=S.ui;u.a=b.dataset.k;if(u.a==='right')u.r=(u.r||0)+1;save();ding(u.a==='right'?[660,880]:[330,280]);AUTO=[];render();play(AUTO);},quiznext(){const u=S.ui;go('quiz',{ui:{l:u.l,i:u.i+1,r:u.r}});},
  reset(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear all the stamps and stars';return;}S={name:S.name,voice:S.voice,loc:S.loc,words:S.words,pv:S.pv,ver:2,heard:{},done:{},skip:{},reach:{},star:{},stars:0,met:false,certseen:false,goldseen:false,v:'setup',cur:null,ph:0,ui:{},n:0,at:0};go('setup',{ui:{p:0}});}
};
let TMR;function countdown(){clearInterval(TMR);const s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui={run:1};render();let n=t.secs;ding([440]);
  TMR=setInterval(()=>{const el=$('#cd');if(!el)return clearInterval(TMR);n--;if(n<=0){clearInterval(TMR);ding([523,659,784]);S.ui={fin:1};save();AUTO=[];render();play(AUTO);}else el.textContent=n;},1000);}
function grab(){const n=$('#nm');if(n){S.name=n.value.trim();save();}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACT[b.dataset.a])ACT[b.dataset.a](b);});
document.addEventListener('change',async e=>{const i=e.target;if(i.dataset.photo&&i.files[0]){const id=i.dataset.photo;await keep('photo-'+id,i.files[0]);award('p:'+id,1);const p=$('.pill.star');if(p)p.outerHTML=starP();showMine(id);play(['photo']);}else if(i.id==='nm')grab();});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nm'){e.preventDefault();e.target.blur();ACT.named();}if(e.key==='Escape')closeOver();if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('mp')){e.preventDefault();ACT.pin(e.target);}});
document.addEventListener('visibilitychange',()=>{awake();if(document.hidden){hush();gpsOff();}else if(S.loc&&GROWN.includes(S.v)){gpsOn();live();}});
setInterval(()=>{if(GROWN.includes(S.v))live();},15000);
addEventListener('online',()=>{if($('#mslot'))mapSlot();});
/* ---------- works without signal ---------- */
async function offline(){if(OFF.ok||OFF.none)return;try{const l=await (await fetch('assets.json',{cache:'no-store'})).json(),c=await caches.open(l.cache),k=new Set((await c.keys()).map(r=>new URL(r.url).pathname)),b=new URL('./',location.href).pathname;
    OFF.t=l.files.length;OFF.n=l.files.filter(f=>k.has(b+(f==='./'?'':f))).length;OFF.ok=OFF.n>=OFF.t;}catch(e){}const el=$('#off');if(el)el.innerHTML=offTxt();if(!OFF.ok)setTimeout(offline,2000);}
if(!PREVIEW&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(r=>{offline();try{r.update();}catch(e){}}).catch(()=>{OFF.none=true;const el=$('#off');if(el)el.innerHTML=offTxt();});
  let had=!!navigator.serviceWorker.controller,newer=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)newer=true;had=true;});
  setInterval(()=>{if(newer&&['setup','map','album'].includes(S.v)){newer=false;location.reload();}},2000);}else OFF.none=true;
/* ---------- start: the same screen if reopened within 3 hours ---------- */
const AT=S.at;
if(!S.ver){ // saved by the version before stars, the welcome and the questions
  S.ver=2;S.reach={};S.star={};S.stars=0;S.sleep=true;for(const s of STOPS)if(S.done[s.id]){award('s:'+s.id,1);award('w:'+s.id,3);}
  if(!nDone()){S.met=false;S.heard={};S.v='setup';S.ui={p:0};S.cur=null;S.ph=0;}else{if(S.v==='stop')S.ph=0;if(S.v==='meet'||!VIEWS[S.v])S.v='map';S.ui={};}save();}
if(AT&&Date.now()-AT>3*3600e3){S.sleep=true;if(S.met||nDone()){S.v='map';S.ui={};STACK=[];}}
if(!VIEWS[S.v]||((S.v==='stop'||S.v==='walk'||S.v==='check'||S.v==='here'||S.v==='asleep')&&!stop())){S.v='map';S.ui={};}
if(S.ui&&S.ui.run)S.ui={};
try{if(!(history.state&&history.state.m)){STACK=[];history.replaceState({m:1},'');}}catch(e){}
AUTO=[];render();LAST=AUTO;
