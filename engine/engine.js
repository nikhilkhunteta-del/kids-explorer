'use strict';
/* The program behind every trail. Each trail has its own folder with content.js (words), trail.js (settings), audio.js (list of clips), photos, audio, chars and frames.
   Two kinds of trail: 'walk' (outdoors: map and GPS) and 'place' (one building: photos, and room numbers unless T.norooms).
   The challenges with more than one button are in games.js. */
const $=s=>document.querySelector(s),app=$('#app'),WALK=T.kind==='walk',RM=!WALK&&!T.norooms;
const loc=s=>esc(s.es).replace(/ · ([^·]+)$/,' · <bdi>$1</bdi>');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ALL=STOPS.length,pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const LINES={...SAY};TALE.forEach((t,i)=>{LINES['tale'+(i+1)]=t[2];});
// every spoken line has a name: <stop>-story, <stop>-spot, <stop>-c1… and <stop>-c1-right for the extra lines of a step
const reg=(id,t)=>{LINES[id]=t.say;if(t.done)LINES[id+'done']=t.done;for(const k in t.lines||{})LINES[id+'-'+k]=t.lines[k];(t.opts||[]).forEach(o=>{if(o[4])LINES[id+'-'+o[3]]=o[4];});};
STOPS.forEach(s=>{const L={story:s.story,mid:s.mid,story2:s.story2,end:s.end,spotted:s.spotted,fact:s.fact,here:s.here,back:s.back,pose:s.pose,quiz:s.quiz[0]};if(s.q)L.q=s.q.say;for(const k in L)LINES[s.id+'-'+k]=L[k];reg(s.id+'-spot',s.spot);s.steps.forEach((t,i)=>reg(s.id+'-c'+(i+1),t));});
const PREVIEW=!/(^|\.)github\.io$|^localhost$/.test(location.hostname); // inside Claude there is no GPS, sharing or saving for no signal
/* ---------- saved state: this trail's own, plus what all trails share (the child's name, voice, "how it works" seen) ---------- */
const KEY=T.key;
const NEW=()=>({ver:T.ver,name:'',voice:true,words:false,loc:null,done:{},skip:{},shut:{},reach:{},star:{},stars:0,met:false,sleep:false,certseen:false,allseen:false,heard:{},last:null,v:'setup',cur:null,ph:0,ui:{},n:0,at:0});
let S=NEW();
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j){S=Object.assign(S,j);S.ver=j.ver;}}catch(e){}
// stamps, stars and photos from the older page of the same trail are carried over, once
let OLD=null;if(T.old&&!S.at)try{const d=JSON.parse(localStorage.getItem(T.old.key)||'null'),p=JSON.parse(localStorage.getItem('pepe-explorer')||'null')||{};
  if(p.name)S.name=p.name;if(p.voice===false)S.voice=false;
  if(d&&d.done){STOPS.forEach(s=>{if(d.done[s.id]){S.done[s.id]=typeof d.done[s.id]==='number'&&d.done[s.id]>1e9?d.done[s.id]:Date.now();S.star['s:'+s.id]=1;S.star['w:'+s.id]=3;}});const n=Object.keys(S.done).length;S.stars=Math.max(d.stars||0,n*4);S.met=!!(p.metG&&p.metG[T.old.guide])||n>0;S.sleep=S.met;S.certseen=n>=5;S.allseen=n>=STOPS.length;if(S.met)S.v='map';OLD=1;}}catch(e){}
if(!S.name.trim()&&APP.get().name)S.name=APP.get().name;
const save=()=>{S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const find=id=>STOPS.find(s=>s.id===id),stop=()=>find(S.cur);
const nDone=()=>STOPS.filter(s=>S.done[s.id]).length;
const who=()=>S.name.trim()||'your child';
/* the child's name: a recording made for that name, else the one that says "explorer", else (only on a trail with no recordings yet) the phone's voice */
const slug=()=>S.name.trim().toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
const text=id=>NAMED[id]?NAMED[id].replace('{n}',S.name.trim()||'explorer'):LINES[id];
const clip=id=>{if(!NAMED[id])return AUDIO.has(id)?id:null;const k=id+'-'+slug();return slug()&&AUDIO.has(k)?k:AUDIO.has(id+'-explorer')?id+'-explorer':null;};
const says_=id=>text(id)&&!(T.voiced&&NAMED[id]&&!clip(id));
/* ---------- quiet stops (quiet:1 in content.js): the guide's voice is turned down, and there are no chimes. iPhones don't let a page change the volume of a recording, so the grown-up is asked to turn it down too ---------- */
const QUIET=()=>{const s=stop();return !!(s&&s.quiet&&!['map','setup','guide','feedback','cert','bye','album','book','quiz'].includes(S.v));};
const quietBox=s=>s.quiet?`<div class="card warn"><h2>🤫 ${GUIDE} whispers here</h2><p>${S.voice?'Turn the sound right down, and hold the phone close.':`${GUIDE}'s voice is off. Every word shows on the screen: read it softly. The voice comes back at the next stop.`}</p><button class="opt" data-a="quietv">${S.voice?"🔇 Switch the voice off: I'll read it":'🤫 Switch the voice on again'}</button></div>`:'';
// switched off for a quiet stop: on again at the next stop that isn't one
function voiceBack(s){if(S.qv&&s&&!s.quiet){S.qv=0;S.voice=true;save();}}
/* ---------- voice: the recorded clip if there is one, otherwise the phone's own voice ---------- */
const AU=new Audio();let QUEUE=[],LAST=[],TOK=0,VO=null;
function pickVoice(){try{const v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));VO=v.find(x=>/en.GB/i.test(x.lang)&&/female|libby|sonia|hazel|kate|serena/i.test(x.name))||v.find(x=>/en.GB/i.test(x.lang))||v[0]||null;}catch(e){}}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
let PAUSED=false;
const IC={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>'};
function talking(on){app.classList.toggle('talk',on);const h=$('#hear');if(h){h.innerHTML=on?IC.pause:IC.play;h.setAttribute('aria-label',(on?'Pause ':'Hear ')+GUIDE);}}
function hush(){TOK++;QUEUE=[];PAUSED=false;try{AU.pause();}catch(e){}try{speechSynthesis.cancel();}catch(e){}talking(false);}
function play(ids){hush();LAST=ids;const q=ids.filter(says_);if(!S.voice||!q.length)return;QUEUE=q;next(++TOK);}
function next(t){if(t!==TOK)return;const id=QUEUE.shift();if(!id){talking(false);return unlock();}talking(true);cue(id);
  const f=clip(id);if(!f)return phone(id,t);
  let over=false;const end=()=>{if(over)return;over=true;setTimeout(()=>next(t),220);};
  AU.onended=end;AU.onerror=()=>{if(over)return;over=true;phone(id,t);};AU.src=`audio/${f}.mp3`;AU.volume=QUIET()?.4:1;
  const p=AU.play();if(p)p.catch(e=>{if(e&&e.name==='NotAllowedError'&&t===TOK){over=true;talking(false);}});}
// the story has two parts: the photo and the short words change with the second one
function cue(id){if(S.v==='how')howCue(id);const n=/^tale(\d)$/.exec(id);if(n&&S.v==='tale'){const k=n[1]-1,b=$('.talkrow.st');document.querySelectorAll('.tl .s4 div').forEach((d,i)=>d.classList.toggle('on',i===k));if(!S.words&&b){b.querySelector('.say').outerHTML=bubble(TALE[k][3]);talking(true);more();}return;}
  if(!/-story2?$/.test(id)||S.v!=='stop')return;const two=id.endsWith('2'),f=$('.pc[data-n]'),s=stop();if(f){const I=[...f.querySelectorAll('img')],k=I.findIndex(i=>i.classList.contains('on')),n=two?1:0;if(k!==n)slide(f,n-k);}
  if(!S.words){const b=$('.talkrow.st');if(b){b.querySelector('.say').outerHTML=bubble(two?s.box.story2:s.box.story);talking(true);more();}}}
function phone(id,t){if(!('speechSynthesis' in window)||!VO){pickVoice();if(!VO)return talking(false);}
  try{const u=new SpeechSynthesisUtterance(text(id));u.voice=VO;u.lang=VO.lang;u.rate=.92;u.pitch=T.pitch;u.volume=QUIET()?.35:1;u.onend=u.onerror=()=>setTimeout(()=>next(t),150);speechSynthesis.speak(u);}catch(e){talking(false);}}
let AC;function ding(ns){if(!S.voice||QUIET())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();ns.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.22,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.5);});}catch(e){}}
/* ---------- GPS (outdoor trails only) ---------- */
let POS=null,GERR=PREVIEW||!WALK?'none':'',WATCH=null;
const rad=d=>d*Math.PI/180;
function dist(a,b){const x=rad(b[1]-a[1])*Math.cos(rad((a[0]+b[0])/2)),y=rad(b[0]-a[0]);return 6371000*Math.hypot(x,y);}
const mtxt=m=>m<1000?`${Math.max(5,Math.round(m/(m<100?5:10))*(m<100?5:10))} m`:m<20000?`${(m/1000).toFixed(1)} km`:`${Math.round(m/1000).toLocaleString('en-GB')} km`;
// T.ride: the stops are too far apart to walk, so no walking times, no route, and Google Maps chooses how to travel
const walkT=m=>Math.max(1,Math.round(m*1.35/70)); // lanes twist: about a third longer than the straight line, at a child's pace
const fresh=()=>POS&&Date.now()-POS.t<120000;
function gpsOn(){if(!WALK||PREVIEW||!('geolocation' in navigator)){GERR='none';return;}
  if(WATCH!=null)return;GERR='';if(POS&&Date.now()-POS.t>15000)POS.old=true;
  WATCH=navigator.geolocation.watchPosition(p=>{POS={ll:[p.coords.latitude,p.coords.longitude],acc:p.coords.accuracy||50,t:Date.now()};GERR='';if(S.loc!==true){S.loc=true;save();}live();},
    e=>{if(e.code===1){GERR='denied';S.loc=false;save();gpsOff();}else if(!fresh())GERR='wait';live();},{enableHighAccuracy:true,maximumAge:3000,timeout:20000});}
function gpsOff(){if(WATCH!=null){navigator.geolocation.clearWatch(WATCH);WATCH=null;}}
function askGps(){S.loc=true;save();GERR=PREVIEW?'none':'';gpsOff();gpsOn();live(true);}
/* what the position says about a stop: ok, mid (close but not sure), other (at another stop), far, none */
function verdict(s){if(!s.ll)return {k:'any'};if(!fresh()||POS.old)return {k:'none'};
  const d=dist(POS.ll,s.ll),a=POS.acc,o=STOPS.filter(x=>x.ll&&x!==s).map(x=>({x,d:dist(POS.ll,x.ll)})).sort((p,q)=>p.d-q.d)[0];
  const r={d,a};
  if(d<=s.r&&a<=60)return {k:'ok',...r};
  if(o&&o.d<=o.x.r&&a<=60&&d>s.r+a)return {k:'other',o:o.x,...r};
  if(d<=s.r+Math.min(a,250))return {k:'mid',...r};
  return {k:'far',...r};}
function gpsBox(s,arrive){if(!s.ll)return '';
  const poor=s.gps==='poor'?`<small class="full">⚠️ ${T.poor||'GPS is often wrong in these narrow streets.'} Trust the photo more than the dot.</small>`:s.gps==='ok'?'':'';
  if(GERR==='none')return `<div class="gps"><span class="ar">📍</span><div><b>No GPS here</b><small>${PREVIEW?'This is the preview inside Claude, where GPS is blocked. It works on the real web page.':'This browser can\'t share a location. Use the photo and the directions.'}</small></div></div>`;
  if(GERR==='denied')return `<div class="gps mid"><span class="ar">📍</span><div><b>Location is switched off</b><small>I need it to check you're in the right place. To allow it: tap the icon left of the web address, then Permissions, Location, Allow. Then tap below.</small></div><button class="lnk full" style="color:var(--teal2)" data-a="gps">I've allowed it: try again</button></div>`;
  if(!S.loc)return `<div class="gps mid"><span class="ar">📍</span><div><b>Turn on location</b><small>So I can check you're in the right place${arrive?'':', and buzz when you arrive'}.</small></div><button class="mapb full" data-a="gps">📍 Turn on location</button></div>`;
  let v=verdict(s);if(v.k==='other'&&!arrive)v={...v,k:'far'};
  if(v.k==='none')return `<div class="gps"><span class="ar">📡</span><div><b>Finding where you are…</b><small>${GERR==='wait'?'No GPS signal yet. It works best outdoors, away from high walls.':'This can take half a minute outdoors.'}</small></div>${poor}</div>`;
  const acc=`GPS is accurate to about ${Math.round(v.a)} m right now.`;
  if(v.k==='ok')return `<div class="gps ok"><span class="ar">✅</span><div><b>You're here!</b><small>GPS says you're at ${esc(s.name)}. ${acc}</small></div>${s.gps==='poor'?'':'<small class="full">GPS knows the place, not the exact spot. The photo shows where to stand.</small>'}${poor}</div>`;
  if(v.k==='other')return `<div class="gps bad"><span class="ar">✋</span><div><b>This looks like ${esc(v.o.name)}</b><small>${esc(s.name)} is ${mtxt(v.d)} away.</small></div>${S.done[v.o.id]?'':`<button class="lnk full" style="color:var(--teal2)" data-a="goto" data-id="${v.o.id}">Do ${esc(v.o.name)} now instead</button>`}${poor}</div>`;
  if(v.k==='mid')return `<div class="gps mid"><span class="ar">🤏</span><div><b>Close, but GPS isn't sure</b><small>About ${mtxt(v.d)} from the middle of ${esc(s.name)}. ${acc} Use the photo to decide.</small></div>${poor}</div>`;
  const far=v.d>30000;
  return `<div class="gps ${arrive&&!far?'bad':''}"><span class="ar">${far?'✈️':T.ride?'🚕':'🚶'}</span><div><b>${mtxt(v.d)} away${v.d<6000&&!T.ride?` · about ${walkT(v.d)} min walk`:''}</b><small>${far?`GPS is working. It helps once you're in ${PLACE}.`:s.inside?'Follow the words and the photo below.':'Follow Google Maps to get there.'}</small></div>${arrive&&!far?'<small class="full">So this probably isn\'t the right place yet.</small>':''}${poor}</div>${arrive&&!far?gmap(s):''}`;}
function live(force){ // refresh only the GPS parts, so nothing jumps while someone is reading
  const g=$('#gps');if(g){const s=stop(),h=gpsBox(s,S.v==='check');if(force||g.dataset.h!==h){g.dataset.h=h;g.innerHTML=h;}if(S.v==='check')checkBtn();watchOut();}
  {const b=$('#gpsb');if(b&&S.loc&&fresh())b.remove();}
  document.querySelectorAll('[data-km]').forEach(el=>{const s=find(el.dataset.km);if(!s.ll||!near()){el.textContent='';return;}const d=dist(POS.ll,s.ll);el.innerHTML=T.ride?`📍 ${mtxt(d)}`:`${FAR.includes(s.id)&&d>900?'🚕 taxi':`🚶 ${walkT(d)} min`}<small>${mtxt(d)}</small>`;});
  if(S.v==='map'){const n=suggest(),q=$('#gsel');if(n&&q&&!(S.ui||{}).sel&&(q.dataset.id!==n.id||q.dataset.near!==(near()?'1':'0'))&&$('.main').scrollTop<200&&!$('#sheet'))again();}
  if($('#mslot')){if(GM.st==='ok'&&GM.map)gmMe();else if(Date.now()-MT>8000){MT=Date.now();mapSlot();}}
  const w=$('#where');if(w)w.innerHTML=whereTxt();}
let MT=0;
/* ---------- alerts for the grown-up: you've arrived, or this isn't the place ---------- */
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}};
function alertBox(kind,icon,title,text,btns){dropPic();shut();const d=document.createElement('div');d.id='sheet';d.className='al '+kind;d.innerHTML=`<div class="in" role="alertdialog" aria-label="${esc(title)}"><div class="ic">${icon}</div><h2>${esc(title)}</h2><p>${text}</p>${btns}</div>`;document.body.append(d);}
const placeText=(s,v)=>`${v.k==='other'?`GPS says you're at <b>${esc(v.o.name)}</b>. `:''}<b>${esc(s.name)}</b> is ${mtxt(v.d)} away.${s.gps==='poor'?` But ${(T.poor||'GPS is often wrong in these narrow streets.').replace(/\.$/,'')}, so look at the photo too.`:''}`;
// only when the stop is further away than the GPS could be wrong by
const wrongPlace=(s,v)=>(v.k==='other'||v.k==='far')&&v.d>s.r+v.a+(s.gps==='poor'?60:0);
let RED='',ASK=0;
function watchOut(){const s=stop();if(!s||!s.ll||!S.loc)return;const v=verdict(s);
  if(S.arr===s.id&&v.d>s.r+v.a+80){S.arr=null;save();}
  if(S.v==='walk'&&v.k==='ok'&&S.arr!==s.id){S.arr=s.id;save();buzz([250,120,250,120,500]);ding([660,880,1175,880,1175]);
    return s.gps==='poor'?alertBox('mid','🤏','You should be there!',`GPS says you're at <b>${esc(s.name)}</b>, but it can be wrong here. Check it against the photo.`,big('Check the photo','check')+lnk(T.ride?'Not yet':'Keep walking','shut'))
      :alertBox('ok','✅',"You've arrived!",`GPS says you're at <b>${esc(s.name)}</b>, the right place.`,big('Show me where to stand','check')+lnk(T.ride?'Not yet':'Keep walking','shut'));}
  if(S.v==='check'){if(ASK&&v.k!=='none')return ACT.here();
    if(v.k==='ok'&&S.arr!==s.id){S.arr=s.id;save();buzz([250,120,250]);ding([660,880,1175]);}
    if(!wrongPlace(s,v))RED='';else if(RED!==s.id){RED=s.id;buzz([500]);ding([440,330]);}}}
function wrongBox(s,v){buzz([500,150,500]);ding([440,330,440,330]);alertBox('bad','✋',v.k==='other'?'Wait! This looks like another place':"Wait! You're not there yet",placeText(s,v),
  (v.k==='other'&&!S.done[v.o.id]?big(`Do ${esc(v.o.name)} now`,'dohere',`data-id="${v.o.id}"`):'')+`<button class="${v.k==='other'&&!S.done[v.o.id]?'big w':'big'}" data-a="walk">Show me the way</button>`+lnk('We are here: carry on','herenow'));}
// the first time the phone goes to a child (once on each phone, whatever the trail)
function lockTip(){alertBox('mid','🔒','Lock the phone to this app?','No wandering off into your messages or photos.',big('Show me how','lockhow')+lnk('Not now','locked'));}
// the screen stays on while the page is guiding the way, so that it can buzz
let WL=null;async function awake(){const want=(S.v==='walk'||S.v==='check')&&!document.hidden;try{if(want&&!WL&&navigator.wakeLock){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null;});if(!(S.v==='walk'||S.v==='check')){WL.release();}}else if(!want&&WL){const w=WL;WL=null;w.release();}}catch(e){}}
const near=()=>fresh()&&STOPS.some(s=>s.ll&&dist(POS.ll,s.ll)<15000);
function whereTxt(){if(GERR==='denied')return '❌ Location is blocked for this page. Tap the icon left of the web address → Permissions → Location → Allow, then try again.';if(GERR==='none')return PREVIEW?'GPS is blocked in this preview inside Claude. It works on the real web page.':'❌ This browser can\'t share a location.';if(!S.loc)return 'Not switched on yet.';if(!fresh())return '📡 Finding where you are…';
  const n=STOPS.filter(s=>s.ll).map(s=>({s,d:dist(POS.ll,s.ll)})).sort((a,b)=>a.d-b.d)[0];return `✅ <b>GPS works.</b> Nearest stop: ${esc(n.s.name)}, ${mtxt(n.d)} away (accurate to about ${Math.round(POS.acc)} m).`;}
/* ---------- rooms (indoor trails): the closing dates in content.js, and "this room is closed" for today ---------- */
const SHUT_=typeof CLOSED==='undefined'?{}:CLOSED;
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const nice=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',...(d.slice(0,4)!==day().slice(0,4)?{year:'numeric'}:{})});
function room(s){const t=day();if((S.shut||{})[s.id]===t)return {k:'shut',t:'Closed today'};if(s.days&&s.days.includes(new Date().getDay()))return {k:'shut',t:s.daysTxt,n:s.daysNote||'Choose another stop today. If you find it open, carry on as normal.'};const c=(SHUT_[s.id]||[]).find(([a,b])=>t>=a&&t<=b);if(!c)return {k:'open'};if(c[3])return {k:c[2],t:c[3],n:c[4]||''};
  if(c[2]==='maybe')return {k:'maybe',t:s.id==='hoo'?'The treasure may be away in France at the moment.':s.id==='chess'?'Some of the pieces may be away in France. There should still be plenty to see.':'Part of this room may be closed at the moment.'};return {k:'shut',t:`${s.id==='hoo'?'The treasure is in France':'Room closed'} until ${nice(c[1])}`};}
const isShut=s=>room(s).k==='shut'&&!S.done[s.id];
/* ---------- which stop next? outdoors: the nearest one that's probably open. Indoors, or with no GPS: the suggested order, from where they are ---------- */
const left=()=>ORDER.map(find).filter(s=>!S.done[s.id]&&!S.skip[s.id]&&!isShut(s));
const hour=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60;};
const openNow=s=>{if(!s.open)return true;const h=hour();return h>=s.open[0]&&h<=s.open[1];};
// a chain: stops inside one ticket, always in order, and all of them once the first is done. T.slot: the chain has an entry time
const slotM=()=>S.slot&&S.slotd===day()?+S.slot.slice(0,2)*60+ +S.slot.slice(3):null;
function suggest(){const L=left();if(!L.length)return null;
  if(WALK){let O=L.filter(s=>s.ll&&openNow(s));if(!O.length)O=L.filter(s=>s.ll);if(!O.length)return L[0];
    const CH=T.chain||[],C=L.filter(s=>CH.includes(s.id));
    if(C.length){if(CH.some(i=>S.done[i]))return C[0];const m=slotM(),w=m==null?null:m-hour()*60,X=O.filter(s=>!CH.includes(s.id));
      if(w!=null&&w<=25&&w>-60)return C[0];if(w!=null&&w>25&&X.length)O=X;else O=O.filter(s=>!CH.includes(s.id)||s===C[0]);}
    const n=near()?O.slice().sort((a,b)=>dist(POS.ll,a.ll)-dist(POS.ll,b.ll))[0]:O[0];
    return n===C[0]&&T.before&&L.find(s=>s.id===T.before)||n;}
  const i=ORDER.indexOf(S.last);return i<0?L[0]:L.find(s=>ORDER.indexOf(s.id)>i)||L[0];}
function slotNote(){const m=slotM();if(m==null||!T.chain||T.chain.some(i=>S.done[i]))return '';const w=Math.round(m-hour()*60);if(w<-60)return '';return `<div class="note">🕐 ${w>25?`${T.slot} at ${S.slot}: ${w>=60?Math.floor(w/60)+' h ':''}${w%60} min to go.`:w>0?`${T.slot} at ${S.slot}. Walk to the entrance now.`:`${T.slot}: your time was ${S.slot}. Go straight there.`}</div>`;}
/* ---------- photos and drawings, kept on this phone only ---------- */
async function carryPhotos(){try{const o=await new Promise((ok,no)=>{const r=indexedDB.open('pepe-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=no;}),g=k=>new Promise(r=>{const q=o.transaction('p').objectStore('p').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r();});
  for(const s of STOPS)for(const [a,b] of [['','photo-'],['~draw','star-'],['~rec','rec-']]){const x=await g(s.id+a);if(x)await put(b+s.id,x);}o.close();}catch(e){}}
const DB=new Promise((ok,no)=>{try{const r=indexedDB.open(T.db,1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no();}catch(e){no();}});DB.catch(()=>{});
const MINE={};
async function mine(id){if(MINE[id])return MINE[id];try{const d=await DB;const b=await new Promise(r=>{const q=d.transaction('p').objectStore('p').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r();});if(b)return MINE[id]=URL.createObjectURL(b);}catch(e){}}
async function put(id,b){MINE[id]=URL.createObjectURL(b);try{const d=await DB;d.transaction('p','readwrite').objectStore('p').put(b,id);}catch(e){}}
async function keep(id,file){const im=new Image(),u=URL.createObjectURL(file);await new Promise(r=>{im.onload=im.onerror=r;im.src=u;});let b=file;
  if(im.width){const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85))||file;}await put(id,b);}
/* ---------- building blocks ---------- */
let AUTO=[];
const MORE='<button class="more" id="more" data-a="more" aria-label="Scroll down to see more" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
function draw(cls,top,main,act){hush();bellStop();if(REC&&!S.ui.on)GACT.recstop();clearInterval(SLT);app.className=cls;app.innerHTML=`<div class="zel"></div>${top}<div class="mid"><div class="main">${main}</div>${MORE}</div>${act?`<div class="act">${act}</div>`:''}`;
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
  return `<figure class="pc ${o.round?'rnd':''} ${o.cls||''}" ${L.length>1?'data-n="'+L.length+'"':''} ${o.hold?'data-hold="1"':''}>${L.map((x,i)=>`<img class="${i?'':'on'}" src="photos/${x}.jpg" alt="${esc(t)}" data-p="${x}" style="object-position:${FX[x]||'50% 50%'}">`).join('')}`+
   `<figcaption>${o.kick?`<em>${esc(o.kick)}</em>`:''}${esc(t)}${o.cap||o.sub===0?'':`<small>${loc(s)}</small>`}</figcaption>${o.ring?`<i class="ring" style="left:${o.ring[0]-o.ring[2]}%;top:${o.ring[1]-o.ring[2]}%;width:${2*o.ring[2]}%;height:${2*o.ring[2]}%"></i>`:''}${o.lab?`<b class="plab" style="left:${o.lab[0]}%;top:${o.lab[1]}%">${esc(o.lab[2])}</b>`:''}${o.tag||''}${zoomB(`photos/${p}.jpg`,t)}${L.length>1?`<div class="pdots">${L.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}${o.step!=null?strip(o.step):''}</figure>`;}
// the photos of one screen: s.ph in content.js, else the usual ones
const PL=(s,k,d)=>{const a=(s.ph||{})[k];return a?[].concat(a):d.filter(Boolean);};
const cardL=(L,s,o={})=>card(L[0],s,{...o,pics:L.slice(1)});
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
/* the parts of a stop, in order: some stops have one question with a right answer (q), before or after the challenge */
const parts=s=>{if(s.parts)return s.parts;const A=s.steps.map((t,i)=>[t,'c'+i]),C=A.filter(a=>!a[0].x).map(a=>a[1]),X=A.filter(a=>a[0].x).map(a=>a[1]);return ['story','spot','spotted',...(s.q&&s.q.at!=='after'?['q']:[]),...C,...(s.q&&s.q.at==='after'?['q']:[]),...X,'win','photo'];};
const STEPS=['Story','Spot it','Challenge','Photo'];
const stepOf=p=>p==='story'?0:p[0]==='s'?1:p==='photo'?3:2;
const stepPh=(s,k)=>{const P=parts(s);return k===0?0:k===1?1:k===3?P.length-1:3;};
// how far he has been at this stop: those steps can be tapped again
function strip(i){const s=stop(),R=S.done[s.id]?99:(S.reach||{})[s.id]||0;return `<div class="steps">${STEPS.map((t,k)=>{const ph=stepPh(s,k),ok=k!==i&&ph<=R,dn=k<i||!!S.done[s.id]&&k<3;return `<button class="${k===i?'on':dn?'ok':''}" ${ok?`data-a="step" data-k="${k}"`:'disabled'} ${k===i?'aria-current="step"':''}>${dn&&k!==i?'✓ ':''}${t}</button>`;}).join('')}</div>`;}
/* stars: once for each thing */
function award(key,n){S.star=S.star||{};if(S.star[key])return 0;S.star[key]=n;S.stars=(S.stars||0)+n;save();return n;}
/* ---------- moving between screens: every screen is a step in the phone's history, so its back button goes back one screen ---------- */
const SK=T.sk;let STACK=[],OVER=false,CLOSING=false;
const snap=()=>({v:S.v,cur:S.cur,ph:S.ph,ui:JSON.parse(JSON.stringify(S.ui||{}))});
const keepStack=()=>{STACK=STACK.slice(-40);try{sessionStorage.setItem(SK,JSON.stringify(STACK));}catch(e){}};
try{if(history.state&&history.state.m)STACK=JSON.parse(sessionStorage.getItem(SK)||'[]');}catch(e){}
function push(){try{if(OVER){OVER=false;history.replaceState({m:1},'');}else history.pushState({m:1},'');return true;}catch(e){return false;}}
const VIEWS={guide:vGuide,setup:vSetup,welcome:vWelcome,hello:vHello,how:vHow,rules:vRules,cats:vRules,tale:vTale,map:vMap,walk:vWalk,check:vCheck,asleep:vAsleep,here:vHere,stop:vStop,cert:vCert,rest:vRest,bye:vBye,album:vAlbum,book:vBook,quiz:vQuiz,feedback:vFeedback};
const GROWN=['map','walk','check','setup','guide','feedback'];
function render(){clearTimeout(LOCKT);LOCK=null;clearTimeout(ASK);ASK=0;shut();const gp=GROWN.includes(S.v);if(gp&&S.loc&&WALK)gpsOn();else if(!gp)gpsOff();(VIEWS[S.v]||vMap)();lock();awake();if(S.v==='walk'||S.v==='check')watchOut();else RED='';}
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
function lockKey(){if(S.voice&&S.v==='tale'&&!S.met&&!S.ui.re)return (S.heard||{}).tale?null:'tale';if(!S.voice||S.v!=='stop'||!stop())return null;const p=parts(stop())[S.ph],k={story:'story',spotted:'spotted',win:'fact'}[p];return k&&!(S.heard||{})[S.cur+':'+k]?S.cur+':'+k:null;}
function lock(){LOCK=lockKey();if(!LOCK)return;const b=$('.act .big');if(!b){LOCK=null;return;}b.dataset.orig=b.innerHTML;b.textContent='🎧 Listen to '+GUIDE+' first…';b.disabled=true;b.classList.add('locked');
  document.querySelectorAll('.steps button:not([disabled])').forEach(x=>{x.disabled=true;x.dataset.lk=1;});
  // never stuck: if the sound can't play, the button opens anyway after the time it would have taken
  const k=LOCK,t=AUTO.filter(says_).reduce((a,i)=>a+(AUDIO.get(clip(i))||text(i).length/11),0);LOCKT=setTimeout(()=>{if(LOCK===k)unlock();},(t*1.6+8)*1000);}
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
  ${s?`<div class="card"><h2>Where is it?</h2><p>${RM?`<b>Room ${s.room}.</b> `:''}${esc(s.where)}</p></div>${asked(s)}${history_(s)}`:''}
  <h3>All the stops: tap one to go there</h3><div class="chips">${ORDER.map((i,k)=>{const x=find(i);return `<button class="${S.done[i]?'ok':''} ${s&&s.id===i?'on':''}" data-a="goto" data-id="${i}"><b>${S.done[i]?'✓':k+1}</b><span>${esc(x.short)}${RM||isShut(x)?`<small>${isShut(x)?'Closed':'Room '+x.room}</small>`:''}</span></button>`;}).join('')}</div>
  <h3>Change of plan</h3>${cur&&!WALK?`<button class="opt" data-a="closed">🚪 ${RM?'This room is closed':"It's closed today"}</button>`:''}${cur?`<button class="opt" data-a="skip">⏭️ Skip this stop</button>`:''}${S.v!=='map'?`<button class="opt" data-a="map">🗺️ Choose another stop</button>`:''}
  ${nDone()?`<button class="opt" data-a="endday">🏁 We're done for today<small>Your child gets the certificate. You can carry on another day: the stamps are kept.</small></button>`:''}${S.met||nDone()?`<button class="opt" data-a="reset">🔄 Start this trail again<small>Clears its stamps and stars. Your photos stay.</small></button>`:''}
  <h3>Settings</h3>${togg()}
  <button class="opt" data-a="setup">⚙️ ${WALK?'Location, no signal and tips':'This trail: tips and no signal'}</button>
  <h3>More</h3><button class="opt" data-a="guide">📖 How it works</button>${nDone()?`<button class="opt" data-a="feedback">💬 Tell us how it went<small>One minute. It helps us make it better.</small></button>`:''}<a class="opt lk" href="../start/#places">🌍 All the trails</a></div>`;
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
/* ---------- maps for the grown-up (outdoor trails): Google's map when there is signal, otherwise a drawn one ---------- */
const GMAP={key:'AIzaSyCikHEeG5qJmCdxqY5t8A7ImXATaBFUEzQ',id:'4319e18a05e5096fceee0342',host:'nikhilkhunteta-del.github.io'};
const GMOK=location.hostname===GMAP.host;let GM={st:'',map:null,el:null,marks:[],q:[]};
const numOf=s=>ORDER.indexOf(s.id)+1;
const inTown=()=>fresh()&&STOPS.some(s=>s.ll&&dist(POS.ll,s.ll)<3000);
const FAR=[].concat(T.map&&T.map.far||[]); // one stop or a list
const MG=T.map&&T.map.merge,inMG=s=>!!MG&&MG.ids.includes(s.id);
const mapStops=one=>{if(one)return [one];const L=ORDER.map(find).filter(s=>s.ll);if(!MG)return L;const M=L.filter(inMG),k=M.find(s=>!S.done[s.id])||M[M.length-1];return L.filter(s=>!inMG(s)||s===k);};
const pinT=(s,one)=>inMG(s)&&!one?MG.icon:numOf(s),pinL=(s,one)=>inMG(s)&&!one?MG.name:s.short;
// the drawn map: real positions, north at the top, no streets
function drawnMap(sel,tap){const L=mapStops().filter(s=>!T.map.out||!FAR.includes(s.id)),la=L.map(s=>s.ll[0]),lo=L.map(s=>s.ll[1]),a1=Math.max(...la),a0=Math.min(...la),o0=Math.min(...lo),o1=Math.max(...lo),W=360,H0=440,px=54,pt=40,pb=52,cs=Math.cos(rad(T.map.at.lat));
  const k=Math.min((W-2*px)/((o1-o0)*cs),(H0-pt-pb)/(a1-a0)),H=Math.max(250,(a1-a0)*k+pt+pb+34),x0=(W-(o1-o0)*cs*k)/2,P=ll=>[x0+(ll[1]-o0)*cs*k,pt+(a1-ll[0])*k],mpu=111320/k;
  const n=suggest();let g='';
  const rt=L.map(s=>P(s.ll).map(v=>v.toFixed(1)).join(' '));if(!T.ride)g+=`<path d="M${rt.join('L')}" fill="none" stroke="#c9a878" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>`;
  const OFFS=T.map.offs;
  L.forEach(s=>{const [x,y]=P(s.ll),dn=S.done[s.id],on=sel&&sel.id===s.id,o=OFFS[s.id]||[0,36,'middle'];
    g+=`<g ${tap?`class="mp" data-a="pin" data-id="${s.id}" role="button" tabindex="0" aria-label="${esc(s.name)}"`:''}>${tap?`<circle cx="${x}" cy="${y}" r="27" fill="transparent"/>`:''}${on?`<circle cx="${x}" cy="${y}" r="24" fill="#f3b02c"/>`:n&&n.id===s.id?`<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#f3b02c" stroke-width="4"/>`:''}<circle cx="${x}" cy="${y}" r="17" fill="${dn?'#1f7a4d':'#fff'}" stroke="${dn?'#1f7a4d':'#137c7b'}" stroke-width="3.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="17" font-weight="800" fill="${dn?'#fff':'#0d5c5e'}">${dn?'✓':pinT(s)}</text><text x="${x+o[0]}" y="${y+o[1]}" text-anchor="${o[2]}" font-size="14" font-weight="800" fill="#33201a" stroke="#fdf3e1" stroke-width="4" paint-order="stroke">${esc(pinL(s))}</text></g>`;});
  if(inTown()){const [x,y]=P(POS.ll);if(x>-5&&x<W+5&&y>-5&&y<H+5)g+=`<circle cx="${x}" cy="${y}" r="15" fill="#1a73e833"/><circle cx="${x}" cy="${y}" r="8" fill="#1a73e8" stroke="#fff" stroke-width="3"/>`;}
  const km=T.ride?[5,2].find(k=>k*1000/mpu<150)||1:.5,bar=km*1000/mpu;
  return `<svg class="dmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the stops"><rect width="${W}" height="${H}" fill="#f6e6c6"/>${g}<g font-size="12" font-weight="700" fill="#5d4534"><path d="M12 ${H-14}v-5h${bar.toFixed(1)}v5" fill="none" stroke="#5d4534" stroke-width="2"/><text x="12" y="${H-24}">${T.ride?km+' km':'500 m, about 10 min walk'}</text><text x="${W-22}" y="24" text-anchor="middle">N</text><path d="M${W-22} 30l5 13-5-3-5 3z"/></g></svg>`;}
function gmLoad(then){if(!GMOK||navigator.onLine===false)return;if(window.google&&google.maps&&google.maps.Map&&google.maps.marker){GM.st='ok';return then();}
  if(GM.st==='err')return;GM.q.push(then);if(GM.st==='loading')return;GM.st='loading';
  window.__gm=()=>{GM.st='ok';const q=GM.q;GM.q=[];q.forEach(f=>{try{f();}catch(e){}});};window.gm_authFailure=()=>{GM.st='err';GM.map=null;mapSlot();};
  const s=document.createElement('script');s.async=true;s.onerror=()=>{GM.st='';GM.q=[];s.remove();};
  s.src=`https://maps.googleapis.com/maps/api/js?key=${GMAP.key}&v=weekly&libraries=marker&loading=async&callback=__gm`;document.head.append(s);}
function gmDraw(slot){const AM=google.maps.marker.AdvancedMarkerElement,one=slot.dataset.one?find(slot.dataset.one):null,route=slot.dataset.mode==='route';GM.marks.forEach(m=>{m.map=null;});GM.marks=[];
  const B=new google.maps.LatLngBounds(),sel=SEL(),n=suggest();
  mapStops(one).forEach(s=>{const w=document.createElement('div');w.className='gpw';w.innerHTML=`<div class="gpin ${S.done[s.id]?'done':''} ${!one&&!route&&sel&&sel.id===s.id?'sel':n&&n.id===s.id?'sug':''}"><span>${S.done[s.id]?'✓':pinT(s,one)}</span></div><b class="glab">${esc(pinL(s,one))}</b>`;
    const m=new AM({map:GM.map,position:{lat:s.ll[0],lng:s.ll[1]},content:w,title:s.name,gmpClickable:!one&&!route});if(!one&&!route)m.addListener('gmp-click',()=>pinTap(s.id));GM.marks.push(m);if(one||!farOut()||!FAR.includes(s.id))B.extend({lat:s.ll[0],lng:s.ll[1]});});
  if(GM.line){GM.line.setMap(null);GM.line=null;}
  if(route&&!T.ride)GM.line=new google.maps.Polyline({map:GM.map,path:mapStops().map(s=>({lat:s.ll[0],lng:s.ll[1]})),strokeOpacity:0,icons:[{icon:{path:'M 0,-1 0,1',strokeOpacity:1,strokeColor:'#0d5c5e',scale:3},offset:'0',repeat:'14px'}]});
  GM.me=null;gmMe();if(inTown()&&(!one||dist(POS.ll,one.ll)<3000))B.extend({lat:POS.ll[0],lng:POS.ll[1]});
  if(one&&!inTown()){GM.map.setCenter(B.getCenter());GM.map.setZoom(16);}else GM.map.fitBounds(B,{top:52,bottom:44,left:44,right:44});}
// a stop far from the rest is left out of the map's frame, unless only that one is left or you're over there
const farOut=()=>!!FAR.length&&left().some(s=>s.ll&&!FAR.includes(s.id))&&!(inTown()&&FAR.some(f=>dist(POS.ll,find(f).ll)<900));
function gmMe(){if(!GM.map||!inTown())return;const p={lat:POS.ll[0],lng:POS.ll[1]};if(GM.me){GM.me.position=p;return;}const d=document.createElement('div');d.className='gme';GM.me=new google.maps.marker.AdvancedMarkerElement({map:GM.map,position:p,content:d,title:'You are here',zIndex:999});GM.marks.push(GM.me);}
// shows the drawn map at once, then Google's on top of it if it loads
function mapSlot(){const s=$('#mslot');if(!s)return;const one=s.dataset.one?find(s.dataset.one):null,all=s.dataset.mode==='all';
  if(!GMOK||GM.st!=='ok'||!GM.map)s.innerHTML=drawnMap(all?SEL():one,all);
  gmLoad(()=>{const e=$('#mslot');if(!e)return;if(!GM.map){GM.el=document.createElement('div');GM.el.className='gmap';GM.map=new google.maps.Map(GM.el,{mapId:GMAP.id,center:T.map.at,zoom:14,disableDefaultUI:true,zoomControl:true,isFractionalZoomEnabled:true,clickableIcons:false,gestureHandling:'greedy'});}
    e.innerHTML='';e.append(GM.el);gmDraw(e);});}
const slot=(mode,one)=>`<div id="mslot" class="mslot ${mode}" data-mode="${mode}" ${one?`data-one="${one}"`:''}></div>`;
const SEL=()=>find((S.ui||{}).sel)||(n=>n&&n.ll?n:null)(suggest())||null;
function pinTap(id){S.ui.sel=id;save();const c=$('#gsel');if(c)c.innerHTML=selCard(find(id));if(GM.map&&GM.st==='ok')GM.marks.forEach(m=>{const p=m.content.querySelector&&m.content.querySelector('.gpin');if(p)p.classList.toggle('sel',m.title===find(id).name);});else mapSlot();live();more();}
/* ---------- grown-up screens ---------- */
let OFF={ok:false,n:0,t:0,none:false};
const offTxt=()=>OFF.none?'<b>Keep some signal</b>This browser can\'t save the page for use without internet.':OFF.ok?`<b>Ready without signal</b>Everything is saved on this phone.${WALK?' (Google\'s map needs signal; without it you get a simple drawn one.)':''}`:`<b>Saving for no signal: ${OFF.t?Math.floor(100*OFF.n/OFF.t):0}%</b>Keep this open on Wi-Fi until it says Ready.`;
const gc=(i,b,s)=>`<div class="gc"><i>${i}</i><div><b>${b}</b>${s||''}</div></div>`;
// the same page on every trail (words in engine/common.js), shown once before the first trail
function vGuide(){draw('g',grownTop(S.met||nDone()||STACK.length?backP('Back'):'<a class="pill" href="../start/#places">‹ All trails</a>'),APP.guide(),APP.get().how?big('Back','back'):big('Got it!','gotit'));}
// only what is special about this trail, then the first stop
function vSetup(){const p=Math.min(1,Math.max(0,(S.ui||{}).p|0)),n=suggest()||find(ORDER[0]),dots=`<div class="gdots" aria-label="Page ${p+1} of 2"><i class="${p?'':'on'}"></i><i class="${p?'on':''}"></i></div>`;
  const top=grownTop(S.met||nDone()?`<button class="pill" data-a="map">‹ Stops</button>`:p?backP(''):'<a class="pill" href="../start/#places">‹ All trails</a>');
  if(!p){draw('g',top,`<div><small class="kick">For the grown-up</small><h1>${T.title}</h1><p class="sub">${T.sub}</p></div>
    ${gc('🏅','A certificate at the end','Any number of stops is fine, in any order. Tap “We\'re done for today” when you finish.')}${T.special.map(x=>gc(...x)).join('')}
    ${T.slot?`<div class="gc"><i>🕐</i><div><b>${T.slot}: your ticket time</b>We suggest the stops around it.<input type="time" id="slot" value="${slotM()==null?'':esc(S.slot)}" aria-label="${T.slot}: your ticket time"></div></div>`:''}
    ${WALK?`<div class="gc"><i>📍</i><div><b>Location</b><span id="where">${whereTxt()}</span>${S.loc&&fresh()?'':`<button class="mapb" id="gpsb" data-a="gps">${S.loc?'Try again':'Turn on location'}</button>`}<small>It buzzes when you arrive, and warns you if it's the wrong place. Your position stays on this phone.</small></div></div>`:''}
    <div class="gc"><i>📶</i><div id="off">${offTxt()}</div></div>
    ${WALK?`<h3>${T.ride?'The stops, in any order':'A suggested route (any order works)'}</h3>${slot('route')}${T.map.note?`<p class="sub">${T.map.note}</p>`:''}`:''}
    <div class="two">${lnk('How it works','guide')}${S.met||nDone()?lnk('Start again from the beginning','reset'):''}</div>${dots}`,S.met?big('Back to the stops','map'):big('Next: the first stop','spage','data-p="1"'));if(WALK)mapSlot();return;}
  draw('g',top,cardL(PL(n,'walk',[n.photo,...(n.pics||[])]),n,{kick:'For the grown-up'+(RM?` · Room ${n.room}`:''),title:'Find '+n.name.replace(/^The /,'the ')})+`${RM?roomBox(n):''}<div class="card"><h2>Where to go</h2><p>${esc(n.where)}</p></div>${gc('🤝','Keep the phone until you\'re there',`Then your child gets it, and meets ${GUIDE}.`)}<div class="two">${lnk('Start somewhere else','map')}</div>${dots}`,
    WALK?big('Show me the way','goto',`data-id="${n.id}"`):big(RM?'We\'re in Room '+n.room:"We're here!",'arrived',`data-id="${n.id}"`));}
const FI={b:'🔦',g:'⬇️',u:'⬆️'};
const roomBox=s=>`<div class="rm"><b>Room ${s.room}</b><span>${esc(s.gallery)}<small>${FI[s.floor]} ${FLOORS[s.floor]}</small></span></div>`;
const noteBox=s=>{const r=room(s);return r.k==='open'||S.done[s.id]?'':`<div class="note">${r.k==='shut'?'🚪':'ℹ️'} ${r.n?`<b>${esc(r.t)}.</b> ${esc(r.n)}`:esc(r.t)}</div>`;};
const tag=s=>{const r=room(s);return r.n&&!S.done[s.id]?`${r.k==='shut'?'🚪':'ℹ️'} ${r.t}`:'';};
const rmB=s=>`<span class="km">Room<b>${s.room}</b></span>`;
const thumb=s=>`<img src="photos/${s.photo}.jpg" alt="" style="object-position:${FX[s.photo]||'50% 50%'}">`;
const kmB=s=>`<span class="km" data-km="${s.id}"></span>`;
const selCard=s=>s?`${thumb(s)}<div><h2>${suggest()===s?(near()&&s.ll?'Nearest: ':'Next: '):''}${esc(s.name)}</h2><p>${loc(s)} ${kmB(s)}</p>${tag(s)?`<p>${esc(tag(s))}</p>`:''}${S.done[s.id]?'<p><b>✓ Stamp won</b></p>':openNow(s)?'':'<p>🕔 It may be closed at this time of day.</p>'}${big(S.done[s.id]?'Visit again':'Go here','goto',`data-id="${s.id}"`)}</div>`:'<div><h2>Every stop is done. Bravo!</h2></div>';
const row=s=>`<button class="row ${S.done[s.id]||isShut(s)?'done':''}" data-a="goto" data-id="${s.id}">${thumb(s)}<span>${esc(s.name)}<small>${S.done[s.id]?'✓ Stamp won':tag(s)?esc(tag(s)):isShut(s)?esc(room(s).t):S.skip[s.id]?'Skipped for now':loc(s)}</small></span>${WALK?kmB(s):RM?rmB(s):''}</button>`;
const mapFoot=()=>`${nDone()?`<button class="opt" data-a="endday">🏁 We're done for today<small>Get the certificate. The stamps are kept for another day.</small></button>`:''}${S.certseen?`<button class="opt" data-a="feedback">💬 Tell us how it went<small>One minute, for grown-ups. It helps us make it better.</small></button>`:''}<div class="seg" style="margin-top:6px"><button data-a="cert">🏅 Certificate</button><button data-a="album">📷 Photos</button></div><div class="two"><a class="lnk" href="../start/#places">🌍 All the trails</a></div>`;
const askLast=l=>l?`<div class="ask">💬 On the way, ask ${esc(who())}:<br>“${esc(l.ask)}”<br><span style="font-weight:500;font-size:16px">Or: “Tell me the best thing you saw.”</span></div>`:'';
function vMap(){return WALK?vMapWalk():vMapPlace();}
function vMapPlace(){const n=suggest(),last=S.last&&S.done[S.last]?find(S.last):null,k=nDone();
  draw('g',grownTop(`<button class="pill" data-a="book">🐾 ${k} of ${ALL}</button>`),
  `${S.ui.shut?`<div class="note">🚪 ${esc(S.ui.shut)} is marked as closed for today. Here's another stop.</div>`:''}${S.ui.shut?'':askLast(last)}
  <h1>${k||S.met?'Where next?':'Where do you start?'}</h1>
  ${n?`<div class="card sel">${thumb(n)}<div><h2>Next: ${esc(n.name)}</h2><p>${esc(n.es)}</p>${RM?roomBox(n):''}${big('Go here','goto',`data-id="${n.id}"`)}</div></div>`:`<div class="card"><h2>${k===ALL?'Every stop is done. Bravo!':'That\'s every stop for today. Bravo!'}</h2></div>`}
  <h2 style="margin-top:4px">All the stops</h2>${!RM?Object.keys(AREAS).filter(a=>STOPS.some(s=>s.area===a)).map(a=>`<h3>${AREAS[a]}</h3>`+ORDER.map(find).filter(s=>s.area===a).map(row).join('')).join(''):Object.keys(FLOORS).map(f=>`<h3>${FI[f]} ${FLOORS[f]}</h3>`+ORDER.map(find).filter(s=>s.floor===f).map(row).join('')).join('')}
  ${T.floorplan||''}
  ${mapFoot()}`,'');}
function vMapWalk(){const n=suggest(),last=S.last&&S.done[S.last]?find(S.last):S.cur&&S.done[S.cur]?stop():null,A=Object.keys(AREAS),map=(S.pv||'map')==='map',off=STOPS.filter(s=>!S.done[s.id]&&(!s.ll||FAR.includes(s.id)&&farOut())),sel=map?SEL()||n:n;
  const close=near()&&!map?left().filter(s=>s.ll&&s!==n).sort((a,b)=>dist(POS.ll,a.ll)-dist(POS.ll,b.ll)).slice(0,2):[];
  draw('g',grownTop(`<button class="pill" data-a="book">🐾 ${nDone()} of ${ALL}</button>`),
  `${slotNote()}${askLast(last)}
  <h1>${nDone()||S.met?'Where next?':'Where do you start?'}</h1>
  ${S.loc||GERR==='none'?'':`<button class="mapb" data-a="gps">📍 Use my location for the nearest stop</button>${GERR==='denied'?`<p class="sub">${whereTxt()}</p>`:''}`}
  <div class="seg v" role="tablist"><button data-a="pv" data-v="list" role="tab" aria-selected="${!map}">☰ List</button><button data-a="pv" data-v="map" role="tab" aria-selected="${map}">🗺️ Map</button></div>
  ${map?slot('all'):''}
  <div class="card sel" id="gsel" data-id="${n?n.id:''}" data-near="${near()?1:0}">${selCard(sel)}</div>
  ${map?`${off.length?`<h3>Outside this map</h3>${off.map(row).join('')}`:''}<div class="two">${lnk('Change stop: see the full list','pv','data-v="list"')}</div>`
   :`${close.length?`<h3>Also close by</h3>${close.map(row).join('')}`:''}<h2 style="margin-top:4px">All the stops</h2>${A.filter(a=>STOPS.some(s=>s.area===a)).map(a=>`<div><h3>${AREAS[a]}</h3><p class="sub">${esc(HINTS[a])}</p></div>`+STOPS.filter(s=>s.area===a).map(row).join('')).join('')}`}
  ${mapFoot()}`,'');mapSlot();live();}
/* ---------- a secret to find on the way (SECRETS in content.js): one for each longer walk, read out by the grown-up. ways: [from, to]; '*' is any stop, 'start' is before the first one ---------- */
const lastAt=()=>{const L=STOPS.filter(s=>s.ll&&S.done[s.id]>Date.now()-432e5).sort((a,b)=>S.done[b.id]-S.done[a.id])[0];return L?L.id:nDone()?'':'start';};
const secret=s=>{if(typeof SECRETS==='undefined'||!s.ll||S.done[s.id])return null;const f=lastAt();return SECRETS.find(x=>x.ways.some(([a,b])=>(a==='*'||a===f)&&(b==='*'||b===s.id)))||null;};
const secretBox=s=>{const x=secret(s);return x?`<div class="card sec"><small class="kick">${esc(x.kick||'A secret to find on the way')}</small><h2>${x.icon} ${esc(x.name)}</h2><p>Read this out, then put the phone away:</p><blockquote>${esc(x.find)}</blockquote>${x.where?`<p class="wh"><b>Where:</b> ${esc(x.where)}</p>`:''}<details><summary>The secret: open it when you've found it</summary><blockquote>${esc(x.secret)}</blockquote></details><p class="wh">Can't find it? Never mind, tell the secret anyway.</p></div>`:'';};
const via=s=>{const x=secret(s);return x&&x.via?'&waypoints='+x.via.join(','):'';};
const gmap=s=>s.ll&&!s.inside?`<a class="mapb" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.gm?encodeURIComponent(s.gm[0])+'&destination_place_id='+s.gm[1]:s.ll[0]+','+s.ll[1]}${via(s)}${T.ride?'':'&travelmode=walking'}">🧭 Directions in Google Maps</a>`:'';
function vWalk(){return WALK?vWalkOut():vWalkIn();}
function vWalkOut(){const s=stop();voiceBack(s);draw('g',grownTop(`<button class="pill" data-a="map">‹ Stops</button>`),
  `${cardL(PL(s,'walk',[s.photo,...(s.pics||[])]),s,{kick:nDone()?'Next stop':'Our adventure begins'})}${noteBox(s)}<div id="gps">${gpsBox(s)}</div>${gmap(s)}${s.ll&&S.loc?'<p class="tip">🔔 Come back to this page when you\'re close: it buzzes when you arrive.</p>':''}
  <div class="card"><h2>Where to go</h2><p>${esc(s.where)}</p></div>${secretBox(s)}
  ${s.more?`<div class="card d"><h2>Good to know</h2><p>${esc(s.more)}</p></div>`:''}${s.skipLbl&&!S.done[s.id]?`<div class="two">${lnk(s.skipLbl,'skip')}</div>`:''}
  ${asked(s)}${history_(s)}
  <div class="two">${lnk('Choose a different stop','map')}${lnk('Closed or too busy: skip it','skip')}</div>`,
  big("We've arrived: check the place",'check'));mapSlot();}
function vWalkIn(){const s=stop(),r=room(s);draw('g',grownTop(`<button class="pill" data-a="map">‹ Stops</button>`),
  `${cardL(PL(s,'walk',[s.photo,...(s.pics||[])]),s,{kick:nDone()?'Next stop':'Our adventure begins'})}${RM?roomBox(s):''}${noteBox(s)}
  ${s.warn&&!S.done[s.id]?`<div class="card warn"><h2>Before you go in</h2><p>${esc(s.warn)}</p>${lnk('Choose another stop instead','skip')}</div>`:''}
  <div class="card"><h2>Where to go</h2><p>${esc(s.where)}</p>${RM?`<p>Can't find it? Ask a member of staff for Room ${s.room}.</p>`:''}</div>
  ${asked(s)}${history_(s)}
  <div class="two">${lnk(RM?'🚪 This room is closed':"🚪 It's closed today",'closed')}${lnk('Choose a different stop','map')}</div>`,
  big(RM?`We're in Room ${s.room}`:"We're here!",'check'));}
/* are we in the right place? GPS for the building, the photo and two things to look for */
function vCheck(){return WALK?vCheckOut():vCheckIn();}
function vCheckOut(){const s=stop();voiceBack(s);S.ui.t=S.ui.t||{};draw('g',grownTop(backP('Back')),
  `<h1 id="ckh">Are you in the right place?</h1><div id="gps">${gpsBox(s,1)}</div>
  <div><h2 id="ckq">${s.ll?'Does it look like this?':'You need:'}</h2>${card(s.photo,s)}</div>
  ${s.see.map((t,i)=>`<button class="tk ${S.ui.t[i]?'on':''}" data-a="see" data-k="${i}" aria-pressed="${!!S.ui.t[i]}"><i>${S.ui.t[i]?'✓':''}</i>${esc(t)}</button>`).join('')}
  ${s.wrong?`<div class="card d"><b>Not the same?</b> ${esc(s.wrong)}</div>`:''}${quietBox(s)}`,`<button class="big" id="ck" data-a="here"></button>`);checkBtn();}
function vCheckIn(){const s=stop();S.ui.t=S.ui.t||{};draw('g',grownTop(backP('Back')),
  `<h1>Are you in the right place?</h1><div><h2>Can you see this?</h2>${card(s.photo,s,{...(RM?{kick:'Room '+s.room}:{})})}</div>
  ${s.see.map((t,i)=>`<button class="tk ${S.ui.t[i]?'on':''}" data-a="see" data-k="${i}" aria-pressed="${!!S.ui.t[i]}"><i>${S.ui.t[i]?'✓':''}</i>${esc(t)}</button>`).join('')}
  ${s.tip?`<div class="card">👉 ${esc(s.tip)}</div>`:''}${s.wrong?`<div class="card d"><b>Not the same?</b> ${esc(s.wrong)}</div>`:''}<div class="two">${lnk('🚪 It\'s closed, or not here','closed')}</div>`,`<button class="big" id="ck" data-a="herenow"></button>`);checkBtn();}
function checkBtn(){const b=$('#ck');if(!b)return;const s=stop();if(!WALK){b.textContent=(s.see.every((_,i)=>S.ui.t&&S.ui.t[i])?'Yes!':"We're here!")+` Give the phone to ${who()}`;return;}
  const all=s.see.every((_,i)=>S.ui.t&&S.ui.t[i]),v=verdict(s).k,sure=v==='ok'&&s.gps!=='poor';
  // GPS is sure: nothing to tick, one tap hands the phone over
  $('.main').classList.toggle('sure',sure);$('#ckh').textContent=sure?'Yes, this is the right place!':'Are you in the right place?';if(s.ll)$('#ckq').textContent=sure?'Now stand where you can see this:':'Does it look like this?';
  b.textContent=sure?`Give the phone to ${who()}`:all?`Yes! Give the phone to ${who()}`:v==='far'||v==='other'?`We're here anyway: give it to ${who()}`:`We're here! Give the phone to ${who()}`;}
/* a minute of questions for the grown-up. Nothing is sent by the page: the answers go into a message that they send themselves */
function vFeedback(){draw('g',grownTop(backP('Back')),APP.form(STOPS.filter(s=>S.done[s.id]).map(s=>s.name),S.fb||{}),big('📤 Send my answers','sendfb')+`<p class="sub" id="fbs" style="text-align:center">Opens WhatsApp, email or messages. Send it to whoever gave you the link.</p>`);}
/* ---------- child screens: the first time ---------- */
const pgDots=i=>`<div class="pg">${(T.rules?[0,1,2,3]:[0,1,2]).map(k=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>`;
// a mystery voice: the guide only appears on the next screen
function vWelcome(){const w=T.welcome;draw('',`<div class="top"><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`,card(w.photo,STOPS[0],{title:w.title,sub:0,pics:w.pics})+`<div class="talkrow solo">${bubble(words(LINES.welcome,BOX.welcome))}</div>${pgDots(0)}`,big("Who's talking?",'to','data-v="hello"'));AUTO=['welcome'];}
function vHello(){draw('',childTop(1),`${cat('wave','catbig')}<div class="talkrow solo">${bubble(words(T.hello.map(k=>LINES[k]).join(' '),BOX.hello))}</div><label class="nm"><b>My name is</b><input type="text" id="nm" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Type your name" value="${esc(S.name)}"></label>${pgDots(1)}`,big("That's me!",'named'));AUTO=[...T.hello];}
// the four things at every stop, then the certificate. Each one lights up as the guide says it
function vHow(){const nm=S.name.trim(),full=LINES.how+' '+LINES.how2;draw('',childTop(1),`<div class="hi2"><p class="hi">${T.hi}, ${esc(nm||'explorer')}!</p>${hearB()}</div><p class="ev">At every stop:</p><div class="s2">${[['📖','Story'],['👀','Spot it'],['🔍','Challenge'],['📷','Photo']].map(([e,t],i)=>`<div><em>${i+1}</em><i>${e}</i><b>${t}</b></div>`).join('')}</div><figure class="mini solo"><div style="background-image:url(frames/${T.cg.frame})"><small>${T.city}</small><b>${T.badge}</b><span>${esc(nm||'You!')}</span></div></figure>${S.words||!S.voice?`<div class="talkrow solo"><div class="say">${esc(full)}</div></div>`:''}${pgDots(2)}`,T.rules?big('Next','to','data-v="rules"'):big("Let's explore!",'tale'));AUTO=['nice','n-hello','how','how2'];}
let HOWT=0;
function howCue(id){clearInterval(HOWT);const on=k=>{document.querySelectorAll('.s2 div').forEach((d,i)=>d.classList.toggle('on',i===k));const m=$('.mini.solo');if(m)m.classList.toggle('on',k===4);};
  if(S.v!=='how'||!/^how2?$/.test(id))return on(-1);if(id==='how2')return on(4);
  const t=LINES.how,l=t.toLowerCase(),at=[/stor|tell you who/,/you spot|spot it/,/challenge/,/photo/].map(x=>l.search(x)/t.length),c=clip('how');let ms=0;
  HOWT=setInterval(()=>{if(S.v!=='how')return clearInterval(HOWT);if(!app.classList.contains('talk'))return;ms+=120;const q=c?(AU.duration?AU.currentTime/AU.duration:0):ms/(t.length*66);let k=-1;at.forEach((a,n)=>{if(a>=0&&q>=a-.04)k=n;});on(k);},120);}
function vRules(){draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px">${cat(T.rules.pose,'catbig')}<div class="talkrow solo">${bubble(words(LINES[T.rules.k],BOX[T.rules.k]))}</div></div>${pgDots(3)}`,big(T.rules.btn,'tale'));AUTO=[T.rules.k];}
/* ---------- child screens: every stop ---------- */
const night=(t,p,x='')=>`<div style="margin:auto 0;text-align:center"><button class="cat catbig zz" data-a="${x||'hear'}" aria-label="${GUIDE}, asleep"><img src="chars/sleep.webp" alt=""></button><h1 style="margin-top:16px">${t}</h1>${p?`<p style="font-size:20px">${p}</p>`:''}</div>`;
function vAsleep(){draw('n','',night(`Shh! ${GUIDE} is asleep.`,'','wake'),big(S.name.trim()?`${esc(S.name.trim())}, wake ${GUIDE} up!`:`Wake ${GUIDE} up!`,'wake'));}
// the big story of the whole place: before the first stop, and from the notebook. With ui.re the child tells it back
function vTale(){const re=S.ui.re;draw('',childTop(1),`<h1 class="tlh">${re?'Now you tell it!':'The big story'}</h1><div class="how tl"><div class="s4">${TALE.map(([e,t],i)=>`<div><em>${i+1}</em><i>${e}</i><b>${esc(t)}</b></div>`).join('')}</div></div>${says(re?'encourage':'talk',re?LINES.retell:words(TALE.map(t=>t[2]).join(' '),TALE[0][3]),re?'':'st')}`,
  re?big('I told it!','taletold')+lnk('Hear it again first','tale'):S.met?big('Carry on','carry')+lnk('Now I tell it','retell'):big("Let's go exploring!",'met'));AUTO=re?['retell']:TALE.map((_,i)=>'tale'+(i+1));}
function vHere(){const s=stop();if(!s)return vMap();const w=S.ui.woke,l0=S.ui.back&&S.ui.back!==s.id?find(S.ui.back):null,l=l0&&l0.back?l0:null;draw('',childTop(1),cardL(PL(s,'here',[s.photo,...(s.pics||[])]),s)+says('wave',(l?l.back+' ':'')+s.here),big("Let's explore!",'start'));AUTO=[...(w?[wakeId()]:[]),...(l?[l.id+'-back']:[]),s.id+'-here'];}
const wakeId=()=>{const k='n-wake'+(1+S.n%(T.wakes||3));return NAMED[k]&&clip(k)?k:'wake';};
function vRest(){draw('n',`<div class="top"><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`,night(`Give me to ${GU('your grown-up')}! ${hearB()}`,T.rest),big('Grown-up: where next?','map'));AUTO=['handover'];}
function vBye(){const ok=nDone()>=ALL;draw('',childTop(0),`<div style="margin:auto 0;display:grid;gap:14px">${cat('wave','catbig')}<div class="talkrow solo">${bubble(ok?LINES.bye:LINES['bye-early'])}</div></div>`,`<div class="duo"><button class="big w" data-a="cert">🏅 Certificate</button><button class="big w" data-a="album">📷 Photos</button></div>${big('Carry on exploring','map')}`);AUTO=[ok?'bye':'bye-early'];}
const gain=n=>n?`<span class="gain">★ +${n}</span>`:'';
const TWO='<span class="tag two2">👫 For two!</span>';
// a photo that helps: a close-up, or the same photo with a ring round the thing to find
const hintCard=(s,h,step)=>{const up=h.up||h.ring&&h.ring[1]-h.ring[2]<17,low=h.ring&&h.ring[1]+h.ring[2]>78,cap=h.cap||'It looks like this';return (up?strip(step):'')+card(h.p,s,{step:up?null:step,cap,ring:h.ring,cls:low?'nocap':''})+(low?`<p class="note">👀 ${esc(cap)}</p>`:'');};
const hintOf=(s,p)=>p==='q'?s.q.hint:p==='spot'?s.spot.hint||(s.close?{p:s.close,cap:s.spot.cap}:null):s.steps[+p.slice(1)].hint;
/* one Spot it or Challenge screen, whatever its kind */
function vDo(s,t,id,spot){const u=S.ui,p=parts(s)[S.ph],h=hintOf(s,p),miss=u.miss?`<div class="note">${esc(LINES.missing)}</div>`:'';
  let o={say:t.say,ids:[id],mid:'',act:'',pose:0};
  if(u.r)o={say:LINES[id+'-'+u.r],ids:[id+'-'+u.r],pose:/low|high|tell/.test(u.r)?'encourage':'celebrate',mid:u.nt?`<p class="note">${esc(u.nt)}</p>`:'',act:big('Next','next')};
  else if(GAME[t.k])o={...o,...GAME[t.k]({s,t,u,id})};
  else if(t.k==='pick'){const W=u.w||[];if(W.length)o={...o,say:LINES[id+'-wrong'],ids:[id+'-wrong'],pose:'encourage'};
    o.mid=`${W.length&&t.head?`<p class="qh">${esc(t.head)}</p>`:''}<div class="opts ${t.opts.length===3?'o3':''}">${t.opts.map(([e,x,ph],k)=>`<button class="o ${ph?'op':''}" data-a="pick" data-k="${k}" ${W.includes(k)?'disabled':''}>${ph?`<img src="photos/${ph}.jpg" alt="">`:`<i>${W.includes(k)?'✗':e}</i>`}${esc(x)}</button>`).join('')}</div>`;}
  else if(t.k==='list'){u.t=u.t||{};const n=Object.values(u.t).filter(Boolean).length;o.mid=`<div class="opts ${t.items.length===4?'':'o3'}">${t.items.map(([e,x,ph],k)=>`<button class="o ${ph?'op':''} ${u.t[k]?'on':''}" data-a="tick" data-k="${k}" aria-pressed="${!!u.t[k]}">${ph?`<img src="photos/${ph}.jpg" alt="">`:`<i>${e}</i>`}<b>✓</b>${esc(x)}</button>`).join('')}</div>`;o.act=big(esc(t.btn),'next',n>=t.min?'':'disabled');}
  else if(t.k==='minis'){const d=u.d||{},n=Object.keys(d).length,m=u.m!=null?t.items[u.m]:null;
    if(m){o.say=t.lines['m'+(u.m+1)];o.ids=[id+'-m'+(u.m+1)];o.mid=`<p class="note">For your grown-up: ${esc(m[2])}</p>`;o.act=big('We did it!','minidone')+`<div class="two">${lnk('Pick another one','minis')}</div>`;}
    else{if(n)o.ids=[];o.mid=`<div class="opts">${t.items.map(([e,x],k)=>`<button class="o ${d[k]?'on':''}" data-a="mini" data-k="${k}"><i>${e}</i><b>✓</b>${esc(x)}</button>`).join('')}</div>`;o.act=big(n?"That's enough: my stamp!":'Skip the missions','next');}}
  else if(t.k==='draw'){o.mid='<canvas class="dr" id="cv" width="800" height="800" aria-label="Star drawing: draw with your finger"></canvas>';o.act=big(esc(t.btn),'star')+`<div class="two">${lnk('Start again','wipe')}</div>`;o.after=star;}
  else if(t.k==='code'){o.mid='<canvas class="dr code" id="cv" width="960" height="640" aria-label="Three boxes: draw a picture in each one with your finger"></canvas>';o.act=big(esc(t.btn),'star')+`<div class="two">${lnk('Swap: a clean page','wipe')}</div>`;o.nocard=1;o.after=code;}
  else if(t.k==='still'){if(u.run){draw('',childTop(1),`<div style="margin:auto 0">${cat(t.pose||'think','catbig')}<div class="cd" id="cd">${t.secs}</div></div>`,'');return;}if(u.fin){o.say=t.done;o.ids=[id+'done'];o.act=big('Next','next');}else o.act=big('Go!','still');}
  else o.act=big(esc(t.btn),'next');
  if(u.miss)o.ids=['missing',...o.ids];
  const base=[].concat(t.pic||PL(s,spot?'spot':'do',[s.photo])),step=spot?1:2,X={step,cls:o.cls||'',lab:t.lab,...(t.two?{tag:TWO}:{}),...(t.cap&&!spot?{cap:t.cap}:{})};
  const link=[h&&!u.c&&!u.r&&(!GAME[t.k]||o.hint||t.k==='count'||t.k==='num')?`<span id="clue">${lnk('🔎 Show me a picture','clue')}</span>`:'',spot?lnk("Can't see it?",'missing'):t.k==='minis'?'':t.x?lnk('Skip this one','next'):T.cant&&!u.r?lnk("Can't do it today?",'missing'):''].join('');
  draw('',childTop(1),(o.nocard?strip(step):u.c&&h?hintCard(s,h,step):cardL(base,s,t.k==='minis'&&u.m!=null?{...X,cap:t.items[u.m][1]}:X))+miss+(o.nosay?'':says(o.pose||t.pose||(spot?'point':'think'),o.say))+(o.mid||''),link&&t.k!=='climb'?/<div class="two">/.test(o.act||'')?o.act.replace(/<\/div>$/,link+'</div>'):(o.act||'')+`<div class="two">${link}</div>`:o.act||'');
  if(o.after)o.after();if(u.has)mine('rec-'+s.id).then(x=>{const e=$('#recp');if(e&&x)e.innerHTML=`<audio controls src="${x}"></audio>`;});AUTO=o.ids;}
function vStop(){const s=stop();if(!s)return vMap();const P=parts(s),p=P[S.ph]||'story',u=S.ui=S.ui||{};let top=childTop(1),miss=u.miss?`<div class="note">${esc(LINES.missing)}</div>`:'';
  if(p==='story'){const two=!!s.story2,L=PL(s,'story',two?[s.photo,s.pic2||(s.pics||[])[0]||s.close]:[s.photo,...(s.pics||[])]);draw('',top,cardL(L,s,{step:0,hold:two&&S.voice&&L.length>1})+says('talk',words(s.story+(s.mid?' '+s.mid:'')+(two?' '+s.story2:'')+(s.end?' '+s.end:''),s.box.story),'st'),big('What can I spot?','next'));AUTO=[s.id+'-story',...(s.mid?[s.id+'-mid']:[]),...(two?[s.id+'-story2']:[]),...(s.end?[s.id+'-end']:[])];return;}
  if(p==='spot')return vDo(s,s.spot,s.id+'-spot',1);
  if(p==='spotted'){const k=u.sp?s.id+'-spot-'+u.sp:s.id+'-spotted',tp=u.sp&&s.spot.opts&&(s.spot.opts.find(o=>o[3]===u.sp)||[])[2];draw('',top,cardL(tp?[tp]:PL(s,'spotted',[s.close]),s,{step:1,tag:`<span class="tag">👀 SPOTTED!${u.g?`<small>★ +${u.g}</small>`:''}</span>`})+says('celebrate',LINES[k],'st'),big(P[S.ph+1]==='q'?'Next':'My challenge!','next'));AUTO=[k];return;}
  if(p==='q'){const W=u.w||[],ok=u.ok,nx=P[S.ph+1]==='win'?'My stamp!':'My challenge!';
    draw('',top,(u.c?hintCard(s,s.q.hint,2):cardL(PL(s,'q',[s.q.pic||s.photo]),s,{step:2,kick:s.name,title:ok?'You got it!':'Quick question!',sub:0}))+miss+says(ok?'celebrate':W.length?'encourage':'think',ok?LINES.right:W.length?LINES.wrong:s.q.say)+(ok?'':`${W.length?`<p class="qh">${esc(s.q.say.replace('Quick question! ',''))}</p>`:''}<div class="qa">${s.q.opts.map(([e,t],i)=>`<button data-a="answer" data-k="${i}" ${W.includes(i)?'disabled':''}><i>${W.includes(i)?'✗':e}</i>${esc(t)}</button>`).join('')}</div>${s.q.hint&&!u.c?`<div class="two"><span id="clue">${lnk('🔎 Need a clue?','clue')}</span></div>`:''}`),ok?big(nx,'next'):'');
    AUTO=ok?['right']:W.length?['wrong']:[...(u.miss?['missing']:[]),s.id+'-q'];return;}
  if(p[0]==='c'){const i=+p.slice(1);return vDo(s,s.steps[i],`${s.id}-c${i+1}`,0);}
  if(p==='win'){const pic=PL(s,'win',[s.win||s.close])[0],n=nDone();draw('',top,`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(2)}${miss}<div class="prize">${u.g?`<span class="gain big3">★ +${u.g} stars!</span>`:''}<div class="pola" id="mystar"><img src="photos/${pic}.jpg" alt="${esc(s.name)}" style="object-position:${FX[pic]||'50% 50%'}">${zoomB(`photos/${pic}.jpg`,s.name)}</div>${stampH(s)}<p><b>${n}</b> stamp${n===1?'':'s'} on your certificate<br>★ ${S.stars||0} stars</p></div>${says('celebrate',words(s.fact,s.box.fact))}`,big('Photo time!','next'));
    AUTO=[...(u.miss?['missing']:['n-well'+(1+S.n%(T.wells||1))]),S.certseen&&LINES.more?'more':'stamp',s.id+'-fact'];if(s.steps.some(t=>['code','draw','mirror'].includes(t.k)))showStar();return;}
  draw('',top,`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(3)}${says(s.pic||'camera',s.pose)}${s.pnote?`<p class="note">${esc(s.pnote)}</p>`:''}<div class="post"><div id="mine">${postEmpty}</div><div class="lab"><b>${esc(s.name)}</b><small>${T.city}</small></div></div>`,photoAct(s,!!MINE['photo-'+s.id]));
  AUTO=[s.id+'-pose'];showMine(s.id);}
const CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="#fff" stroke-width="2"/></svg>';
const postEmpty=`<div class="pe">${CAM}<span>Your photo goes here</span></div>`;
const take=(c,t,id)=>`<label class="${c}" aria-label="Take a photo">${t}<input type="file" accept="image/*" capture="environment" data-photo="${id}"></label>`;
const photoAct=(s,has)=>has?big('All done!','finish')+`<div class="two">${take('lnk','Take it again',s.id)}</div>`:`<div class="shoot">${lnk('Skip','finish')}${take('shut',CAM,s.id)}${(S.star||{})['p:'+s.id]?'<span></span>':'<span class="gain">★ +1 star</span>'}</div>`;
async function showMine(id){const u=await mine('photo-'+id),el=$('#mine');if(u&&el&&S.cur===id){el.innerHTML=`<img src="${u}" alt="Your photo">${zoomB(u,stop().name)}`;$('.act').innerHTML=photoAct(stop(),true);more();}}
async function showStar(){const u=await mine('star-'+S.cur),el=$('#mystar');if(u&&el)el.innerHTML=`<img src="${u}" alt="My drawing" style="background:#fff;object-fit:contain">${zoomB(u,'My drawing')}`;}
/* ---------- the notebook, photos and the picture of everything ---------- */
const QN=T.quizN||3; // questions in the grown-up quiz
function vBook(){const nm=S.name.trim(),n=nDone();draw('',childTop(1),`<div class="bk1">${cat('wave')}<div>${nm?`<p class="hi">${esc(nm)}'s</p>`:''}<h1>Explorer Notebook</h1><p>${n} stamp${n===1?'':'s'} · ★ ${S.stars||0} stars</p><p><b>${S.certseen?'🏅 You won your certificate!':n?`🏅 ${pl(n,'stamp')} on your certificate so far`:'🏅 Win a stamp for your certificate!'}</b></p></div></div><h3 class="ink">My stamps: tap one to go there</h3><div class="stamps">${ORDER.map((i,k)=>{const s=find(i),d=S.done[i];return `<button class="${d?'d':''}" data-a="goto" data-id="${i}" aria-label="${esc(s.name)}${d?', stamp won':''}">${d?`<b>${esc(s.stamp)}</b><i>${s.icon}</i>`:`<i>${k+1}</i><small>${esc(s.short)}</small>`}</button>`;}).join('')}</div>`,
  `<div class="duo"><button class="big w" data-a="album">📷 My photos</button>${n>=QN?`<button class="big w" data-a="quizgo">🎯 Quiz ${GU('my grown-up')}</button>`:`<button class="big w" data-a="cert">🏅 Certificate</button>`}</div>${lnk('📜 Hear the big story again','tale')}${big('Carry on exploring','carry')}`);}
async function vAlbum(){const nm=S.name.trim();draw('',childTop(1),`<h1>${nm?esc(nm)+"'s":'My'} photo album</h1><p>${nDone()} of ${ALL} stamps · ★ ${S.stars||0} stars. The photos stay on this phone only.</p><div id="al"></div><details class="cr"><summary>About this trail, and who took the photos</summary><p>${T.about[0]} ${CREDITS.map(c=>`${c[3]?`<a href="https://commons.wikimedia.org/wiki/${c[3].replace(/"/g,'%22')}" target="_blank" rel="noopener">${esc(c[0])}</a>`:esc(c[0])}: ${esc(c[1])}, ${esc(c[2])}`).join('; ')}.</p>${T.about.slice(1).map(x=>`<p>${x}</p>`).join('')}</details>`,big('🖼️ Make my collage','collage'));
  const g=async k=>{let h='';for(const s of STOPS){const u=await mine(k+s.id);if(u)h+=`<figure><img src="${u}" alt=""><figcaption>${esc(s.name)}</figcaption>${zoomB(u,s.name)}</figure>`;}return h;};
  let v='';for(const s of STOPS){const u=await mine('rec-'+s.id);if(u)v+=`<div class="card"><b>${esc(s.name)}</b><audio controls src="${u}" style="width:100%;margin-top:6px"></audio></div>`;}
  const a=await g('photo-'),b=await g('star-'),el=$('#al');if(el)el.innerHTML=(a?`<div class="alb">${a}</div>`:'<div class="card">Photos you take at photo time appear here.</div>')+(b?`<h3 class="ink">My drawings</h3><div class="alb">${b}</div>`:'')+(v?`<h3 class="ink">My voice</h3>${v}`:'');more();}
const pic=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
const fonts=()=>Promise.all(['500','700','800'].map(w=>document.fonts.load(`${w} 40px B2`))).catch(()=>{});
let COL=null;
async function collage(){await fonts();const L=[];for(const s of STOPS){const u=await mine('photo-'+s.id)||await mine('star-'+s.id);if(u)L.push([s,u]);}
  const W=1080,pad=50,gap=28,cols=L.length>4?3:2,cw=(W-2*pad-gap*(cols-1))/cols,ch=cw*.92+80,rows=Math.ceil(L.length/cols),top=270,sy=top+(rows?rows*(ch+gap):110)+30,H=sy+70+2*250+90,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),F=(w,z)=>{x.font=`${w} ${z}px B2, sans-serif`;};
  x.fillStyle='#fdf3e1';x.fillRect(0,0,W,H);const C=T.col;for(let i=0;i<W/60;i++){for(const [y,d] of [[0,26],[H,-26]]){x.fillStyle=C[i%3];x.beginPath();x.moveTo(i*60,y);x.lineTo(i*60+60,y);x.lineTo(i*60+30,y+d);x.fill();}}
  try{const m=await pic('chars/wave.webp'),k=200/Math.max(m.width,m.height);x.drawImage(m,pad,50,m.width*k,m.height*k);}catch(e){}
  x.fillStyle='#33201a';F(800,60);x.fillText((S.name.trim()?S.name.trim()+"'s":'My')+' '+T.mine,pad+200,120);x.fillText('adventure',pad+200,182);F(500,30);x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),pad+200,228);
  for(let i=0;i<L.length;i++){const [s,u]=L[i],px=pad+(i%cols)*(cw+gap),py=top+Math.floor(i/cols)*(ch+gap);x.save();x.translate(px+cw/2,py+ch/2);x.rotate((i%2?1:-1)*(1.2+(i%3)*.6)*Math.PI/180);x.translate(-cw/2,-ch/2);x.shadowColor='#0003';x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle='#fff';x.fillRect(0,0,cw,ch);x.shadowColor='transparent';
    const b=cw*.04,w=cw-2*b,h=cw*.92-b;try{const m=await pic(u),k=Math.max(w/m.width,h/m.height),sw=w/k,sh=h/k;x.drawImage(m,(m.width-sw)/2,(m.height-sh)/2,sw,sh,b,b,w,h);}catch(e){}
    x.fillStyle='#33201a';x.textAlign='center';let z=cols===3?28:36;do{F(700,z);z-=2;}while(x.measureText(s.name).width>cw-20&&z>12);x.fillText(s.name,cw/2,ch-28);x.restore();}
  if(!L.length){F(500,32);x.fillStyle='#6b5140';x.fillText('(No photos yet: take some at photo time!)',pad,top+50);}
  x.fillStyle='#33201a';F(800,42);x.textAlign='left';x.fillText(`My stamps: ${nDone()} of ${ALL}`,pad,sy+36);x.textAlign='center';
  ORDER.forEach((id,i)=>{const s=find(id),d=S.done[id],cx=pad+122+(i%4)*245,cy=sy+175+Math.floor(i/4)*250;x.beginPath();x.arc(cx,cy,104,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=d?8:4;x.setLineDash(d?[]:[10,9]);x.strokeStyle=d?C[i%3===1?2:i%3]:'#c9ab7c';x.stroke();x.setLineDash([]);x.fillStyle=d?C[i%3===1?2:i%3]:'#9a7f5a';
    if(d){x.font='64px sans-serif';x.fillText(s.icon,cx,cy+8);let z=26;do{F(800,z);z-=2;}while(x.measureText(s.stamp).width>165&&z>12);x.fillText(s.stamp,cx,cy+58);}else{F(800,54);x.fillText(i+1,cx,cy+18);}});
  x.textAlign='left';x.fillStyle=T.cc.R;F(800,34);x.fillText(`★ ${S.stars||0} stars`,pad,H-50);x.textAlign='right';x.fillText('explored with '+GUIDE+' 🐾',W-pad,H-50);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.9));}
async function collageUI(){over();shut();const d=document.createElement('div');d.id='sheet';d.innerHTML='<div class="in"><h2>Making your collage…</h2></div>';d.onclick=e=>{if(e.target===d)closeOver();};document.body.append(d);
  try{COL=await collage();}catch(e){COL=null;}if(!d.isConnected)return;
  d.innerHTML=COL?`<div class="in" role="dialog" aria-label="My collage"><div class="gh"><h2>My collage</h2><button class="pill" data-a="shut">Close</button></div>${PREVIEW?'<p>Press and hold the picture to save it.</p>':big('📤 Share or save','sharecol')}<img src="${URL.createObjectURL(COL)}" alt="Collage of the photos and stamps" style="width:100%;border-radius:12px"></div>`:`<div class="in"><h2>Sorry, that didn't work</h2><p>Try again in a moment.</p>${big('Close','shut')}</div>`;}
async function send(b,end){const fn=(S.name.trim().replace(/[^\p{L}\p{N} _-]/gu,'')||'My')+' '+end,f=new File([b],fn,{type:b.type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return;}}catch(e){if(e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;document.body.append(a);a.click();a.remove();}
/* ---------- quiz your grown-up: three questions from the stops the child has done ---------- */
function vQuiz(){const u=S.ui,L=u.l||[];
  if(!L.length){draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px">${cat('point','catbig')}<h1 style="text-align:center">Bonus challenge!</h1><div class="talkrow solo">${bubble(words(LINES.quiz,"Let's quiz your grown-up! Do they know the answers?"))}</div></div>`,big('Start the quiz!','quizstart'));AUTO=['quiz'];return;}
  if(u.i>=L.length){const r=u.r||0;draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:14px;text-align:center">${cat('celebrate','catbig')}<h1>${GU('Your grown-up')} got ${r} out of ${L.length}!</h1><p style="font-size:20px">${r===L.length?'Were they listening all along?':r?'Not bad for a grown-up.':'You\'ll have to teach them!'}</p></div>`,big('See my certificate','cert'));return;}
  const s=find(L[u.i]),a=u.a;draw('',childTop(1),`<h3 class="ink">Grown-up quiz · ${u.i+1} of ${L.length}</h3>${says(a?(a==='right'?'celebrate':'encourage'):'think',a?LINES['quiz-'+a]:s.quiz[0])}<div class="card"><b>The answer, just for you</b>${u.peek||a?`<p style="font-size:20px">${esc(s.quiz[1])}</p>`:`<button class="big w" data-a="peek">Peek (don't let them see!)</button>`}</div>`,
   a?big(u.i+1<L.length?'Next question':'How did they do?','quiznext'):`<div class="duo"><button class="big gr" data-a="grade" data-k="right">They got it!</button><button class="big rd" data-a="grade" data-k="wrong">They got it wrong!</button></div>`);AUTO=a?['quiz-'+a]:[s.id+'-quiz'];}
/* ---------- the certificate: drawn as one picture, so it can be shared. Any number of stamps. The child gets it when the day ends ("We're done for today"), or when no stop is left ---------- */
const DID=()=>T.did.filter(i=>S.done[i]).slice(0,3).map(i=>find(i).did);
async function vCert(){const n=nDone(),ok=n>0,kid=S.ui.kid,D=ok?DID():[],P=(e,t,a)=>`<button class="pill" data-a="${a}">${e} ${t}</button>`;
  if(!ok)return draw('',childTop(1),`<div style="margin:auto 0;display:grid;gap:16px;text-align:center">${cat('cert','catbig')}<h1>Win your first stamp, and it goes on your certificate!</h1></div>`,big('Keep exploring','map'));
  const cele=kid&&!S.ui.seen;if(cele){S.ui.seen=1;WAIT=S.voice?1400:0;}save();
  draw('',childTop(1),`<div class="cw"><canvas id="cert" width="900" height="1200" role="img" aria-label="Certificate for ${esc(who())}: ${pl(n,'stamp')}${D.length?'. '+esc(D.join('. ')):''}"></canvas></div><div class="pills">${hearB()}${P('📜','Tell the big story','retell')}${P('🎯','Quiz your grown-up','quizgo')}${PREVIEW?'':P('📤','Share','share')}${P('📷','Photos and collage','album')}</div>`,
   S.ui.end?big('Say goodbye','bye'):kid?big('Give me to your grown-up','rest'):big(left().length?'Keep exploring':'My photos and collage',left().length?'map':'album'));
  AUTO=T.nameCert&&clip('n-cert')?['n-cert']:['n-cert','cert'];if(kid&&S.ui.all&&LINES.all)AUTO=[...(S.ui.first?AUTO:[]),'all'];
  const im=await pic('frames/'+T.cg.frame).catch(()=>null);await fonts();const c=$('#cert');if(!c||!im)return;const x=c.getContext('2d');
  // the clear cream panel runs from x 140 to 725 and y 150 to 1000; the rosette covers its top left corner and the mouse its bottom right
  const paint=k=>{x.clearRect(0,0,900,1200);x.drawImage(im,0,0,900,1200);x.textAlign='center';const G=T.cg,M=G.x;
    const line=(t,y,size,w,col,max=540,cx=M)=>{let z=size;do{x.font=`${w} ${z}px B2, sans-serif`;z-=2;}while(x.measureText(t).width>max&&z>14);x.fillStyle=col;x.fillText(t,cx,y);};
    const {R,N,K}=T.cc,Y=G.y;
    line(T.city,Y[0],34,800,G.cityCol?R:N,380,G.cityX);line(T.badge,Y[1],G.badge,800,R);line('This certifies that',Y[2],28,500,K);line(S.name.trim()||'Our explorer',Y[3],84,800,N);
    line(`explored ${PLACE} with ${GUIDE}`,Y[4],30,500,K);line(`and won ${pl(n,'stamp')}!`,Y[5],34,700,K);
    const ic=STOPS.filter(s=>S.done[s.id]).map(s=>s.icon),wide=G.icons||560;const gap=Math.min(62,wide/ic.length);x.font=`${Math.round(gap*.68)}px sans-serif`;x.fillStyle=K;const x0=M-(ic.length-1)*gap/2;ic.forEach((e,i)=>x.fillText(e,x0+i*gap,Y[6]));
    line(`★ ${S.stars||0} stars · ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`,Y[7],26,700,K,520);
    x.textAlign='left';D.slice(0,k).forEach((t,i)=>{const y=Y[8]+i*46;x.fillStyle='#1f7a4d';x.font='800 34px B2, sans-serif';x.fillText('✓',G.left,y);let z=30;do{x.font=`700 ${z}px B2, sans-serif`;z-=1;}while(x.measureText(t).width>G.w[i]&&z>14);x.fillStyle=K;x.fillText(t,G.left+34,y);});
    x.fillStyle=K;x.font='500 24px B2, sans-serif';x.fillText('signed,',G.left+2,Y[9]);x.font='800 40px B2, sans-serif';x.fillStyle=R;x.fillText(GUIDE+' '+(T.mark||'🐾'),G.left+2,Y[9]+42);};
  if(!cele)return paint(3);const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;fanfare(1);if(calm)return paint(3);
  paint(0);D.forEach((_,i)=>setTimeout(()=>{if(!c.isConnected)return;paint(i+1);thump();c.classList.remove('th');void c.offsetWidth;c.classList.add('th');},1000+i*450));
  setTimeout(()=>{if(!c.isConnected)return;confetti();$('.cw').classList.add('shine');},1200+D.length*450);}
async function share(){const c=$('#cert');if(!c)return;send(await new Promise(r=>c.toBlob(r,'image/png')),'certificate.png');}
function tone(f,d,l,v,ty='triangle',to){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+.05+d;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l*.8);o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+l*.6);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.start(t);o.stop(t+l+.02);}
function snd(f){if(!S.voice||QUIET())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();f();}catch(e){}}
const fanfare=g=>snd(()=>[[523,0,.16],[659,.15,.16],[784,.3,.16],[1047,.45,.7],[g?784:659,.45,.7],...(g?[[1319,.62,.6]]:[])].forEach(([f,d,l])=>tone(f,d,l,.14)));
const thump=()=>snd(()=>tone(170,0,.16,.4,'sine',60));
function confetti(g){const d=document.createElement('canvas');d.className='conf';d.setAttribute('aria-hidden','true');document.body.append(d);const W=d.width=innerWidth,H=d.height=innerHeight,c=d.getContext('2d'),C=g?['#f6d36b','#e0b53a','#c9971a','#fff3c4','#ffe08a']:[...T.col,'#5b9bd0','#ffffff'],P=[];
  for(let i=0;i<(g?170:140);i++)P.push({x:W*(.2+Math.random()*.6),y:H*.3,vx:(Math.random()-.5)*9,vy:-4-Math.random()*9,r:Math.random()*6.28,vr:(Math.random()-.5)*.35,w:6+Math.random()*7,h:4+Math.random()*5,c:C[i%C.length],s:g&&i%4===0});
  const t0=performance.now();(function f(now){const t=now-t0;c.clearRect(0,0,W,H);c.globalAlpha=t>3000?Math.max(0,1-(t-3000)/700):1;P.forEach(p=>{p.vy+=.22;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;if(p.s){c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?2.5:9;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.fill();}else c.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*1.7)));c.restore();});if(t<3700&&d.isConnected)requestAnimationFrame(f);else d.remove();})(t0);}
/* ---------- drawing: a secret code in three boxes, or a star where every line is repeated eight times and mirrored ---------- */
function code(){const c=$('#cv'),x=c.getContext('2d'),C=['#27476f','#b8322c','#1f7a4d'];let p=null;
  const base=()=>{x.fillStyle='#fffaf0';x.fillRect(0,0,960,640);x.strokeStyle='#d8bd8a';x.lineWidth=5;x.setLineDash([16,14]);for(let i=0;i<3;i++)x.strokeRect(14+i*314,14,304,612);x.setLineDash([]);x.font='800 44px B2, sans-serif';x.fillStyle='#e6d3a8';for(let i=0;i<3;i++)x.fillText(i+1,34+i*314,62);};base();c._base=base;
  x.lineCap=x.lineJoin='round';const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*640/r.height];};
  const seg=(a,b)=>{x.strokeStyle=C[Math.max(0,Math.min(2,Math.floor(a[0]/320)))];x.lineWidth=16;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}p=at(e);seg(p,[p[0]+.1,p[1]]);};
  c.onpointermove=e=>{if(!p)return;const q=at(e);seg(p,q);p=q;};c.onpointerup=c.onpointercancel=()=>{p=null;};}
function star(){const c=$('#cv'),x=c.getContext('2d'),C=['#137c7b','#1f4fa8','#f3b02c','#a8452c','#1f7a4d'];let p=null,n=0;
  const base=()=>{x.clearRect(0,0,800,800);x.save();x.translate(400,400);x.strokeStyle='#eadfc8';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,0);x.lineTo(0,-395);x.stroke();x.rotate(Math.PI/4);}x.restore();};base();c._base=base;
  x.lineCap=x.lineJoin='round';const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*800/r.width-400,(e.clientY-r.top)*800/r.height-400];};
  const seg=(a,b)=>{x.save();x.translate(400,400);x.strokeStyle=C[n%C.length];x.lineWidth=16;for(let i=0;i<8;i++){for(const m of [1,-1]){x.beginPath();x.moveTo(a[0]*m,a[1]);x.lineTo(b[0]*m,b[1]);x.stroke();}x.rotate(Math.PI/4);}x.restore();};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}p=at(e);seg(p,[p[0]+.1,p[1]]);};
  c.onpointermove=e=>{if(!p)return;const q=at(e);seg(p,q);p=q;};c.onpointerup=c.onpointercancel=()=>{if(p)n++;p=null;};}
/* ---------- taps ---------- */
function nextPart(ui,skipQ){const s=stop(),P=parts(s);let to=S.ph+1,g=0;if(skipQ&&P[to]==='q')to++;
  if(P[to]==='spotted')g=award('s:'+s.id,1);
  if(P[to]==='win'){const nw=!S.done[s.id];S.done[s.id]=S.done[s.id]||Date.now();delete S.skip[s.id];S.last=s.id;S.n++;g=award('w:'+s.id,3);if(nw)ding([659,784,988,1319]);}
  go('stop',{ph:to,ui:{...(ui||{}),...(g?{g}:{})}});}
let PICKED='';// a quick double tap on a choice counts once
const ACT={
  // a recorded clip stops and carries on from the same word; the phone's own voice can only start again
  hear(){if(PAUSED){PAUSED=false;talking(true);AU.play().catch(()=>play(LAST));return;}
    if(app.classList.contains('talk')){if(!AU.paused){AU.pause();PAUSED=true;talking(false);}else hush();}else play(LAST.length?LAST:AUTO);},
  zoom(b){const f=b.closest('.pc');if(f&&Date.now()-(f.dataset.sw||0)<400)return;openPic(b.dataset.src,b.dataset.cap);},unzoom(){closeOver();},more(){const m=$('.main');const left=m.scrollHeight-m.clientHeight-m.scrollTop,st=m.clientHeight*.7;m.scrollBy({top:left<st*1.4?left:Math.round(st),behavior:'smooth'});},
  sheet(){over();sheet();},shut(){clearTimeout(ASK);ASK=0;closeOver();},unlock(){unlock();closeOver();},
  words(){grab();S.words=!S.words;save();const o=$('#sheet');again();if(o)sheet();},
  gps(){grab();askGps();again();},quietv(){grab();S.voice=!S.voice;S.qv=S.voice?0:1;save();if(!S.voice)hush();again();},voice(){grab();S.voice=!S.voice;S.qv=0;save();if(!S.voice){hush();unlock();}const o=$('#sheet');again();if(o)sheet();},
  spage(b){go('setup',{ui:{p:+b.dataset.p}});},to(b){go(b.dataset.v,{ui:{}});},
  named(){grab();ding([523,784]);go('how',{ui:{}});},tale(){go('tale',{ui:{}});},retell(){go('tale',{ui:{re:1}});},taletold(){ding([523,659,784,1047]);go(S.certseen?'cert':'book',{ui:{}});},met(){S.met=true;S.sleep=false;S.n++;go('here',{ph:0,ui:{}});},
  map(){go('map',{ui:{}});},setup(){go('setup',{ui:{p:0}});},guide(){go('guide',{ui:{}});},gotit(){APP.set({how:1});go('setup',{ui:{p:0}});},feedback(){go('feedback',{ui:{}});},
  fb(b){S.fb=S.fb||{};const q=b.dataset.q;S.fb[q]=S.fb[q]===b.dataset.k?'':b.dataset.k;save();b.parentNode.querySelectorAll('button').forEach(x=>{const on=x.dataset.k===S.fb[q];x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});},
  async sendfb(){grabFb();const r=await APP.send(APP.text(T.title,`${nDone()} of ${ALL} stamps`,S.fb||{}));const el=$('#fbs');if(el)el.innerHTML=r;},goto(b){go('walk',{cur:b.dataset.id,ph:0,ui:{}});},walk(){go('walk',{ui:{}});},check(){go('check',{ui:{}});},
  pv(b){S.pv=b.dataset.v;save();again();},pin(b){pinTap(b.dataset.id);},book(){go('book',{ui:{}});},carry(){if(STACK.length)goBack();else go('map',{ui:{}});},
  see(b){const k=b.dataset.k;S.ui.t=S.ui.t||{};S.ui.t[k]=!S.ui.t[k];save();const on=S.ui.t[k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.firstChild.textContent=on?'✓':'';checkBtn();},
  arrived(b){go('check',{cur:b.dataset.id,ph:0,ui:{}});},
  // the first time the child meets the guide; after that the guide is only asleep after a hand-over
  herenow(){if(!APP.get().lock)return lockTip();S.arr=S.cur;go(!S.met?'welcome':!S.sleep?'here':'asleep',{ph:0,ui:{}});},dohere(b){S.arr=b.dataset.id;go('check',{cur:b.dataset.id,ph:0,ui:{}});},
  // outdoors, before the child gets the phone: is this really the place?
  here(){const s=stop(),v=verdict(s);clearTimeout(ASK);ASK=0;if(wrongPlace(s,v))return wrongBox(s,v);
    if(v.k==='none'&&S.loc&&!GERR){alertBox('mid','📡','Checking where you are…','This takes a few seconds.',lnk('Carry on without GPS','herenow'));ASK=setTimeout(()=>{ASK=0;alertBox('mid','📡',"GPS can't find you",`Look at the photo: does it match <b>${esc(s.name)}</b>?`,big('Yes, it matches','herenow')+lnk('Look at the photo again','shut'));},10000);return;}
    ACT.herenow();},
  locked(){APP.set({lock:1});shut();ACT.herenow();},lockhow(){alertBox('mid','🔒','Lock the phone to this app','',big(`Done: give it to ${who()}`,'locked')+lnk('Carry on without it','locked'));$('#sheet p').outerHTML=`<div class="lk3">${APP.lock()}${WALK?'<p>Unlock it when you get the phone back, so Google Maps can open.</p>':''}</div>`;},
  wake(){ding([523,784]);S.sleep=false;S.n++;go('here',{ph:0,ui:{woke:1,back:S.ask}});S.ask=null;save();},start(){go('stop',{ph:0,ui:{}});},
  step(b){const s=stop();go('stop',{ph:stepPh(s,+b.dataset.k),ui:{}});},
  skip(){S.skip[S.cur]=1;go('map',{cur:null,ui:{}});},
  closed(){const s=stop();S.shut=S.shut||{};S.shut[s.id]=day();const kid=['here','stop'].includes(S.v);if(kid)S.sleep=true;go('map',{cur:null,ui:{shut:s.name}});if(kid)play(['closed']);},
  mini(b){go('stop',{ph:S.ph,ui:{d:S.ui.d||{},m:+b.dataset.k}});},minis(){go('stop',{ph:S.ph,ui:{d:S.ui.d||{}}});},minidone(){ding([660,880]);go('stop',{ph:S.ph,ui:{d:{...(S.ui.d||{}),[S.ui.m]:1}}});},
  next(){nextPart();},missing(){const P=parts(stop());if(P[S.ph]==='spot'){return go('stop',{ph:S.ph+(WALK&&P[S.ph+2]==='q'?3:2),ui:{miss:1}});}nextPart({miss:1});},
  back(){goBack();},
  clue(){S.ui.c=1;save();const s=stop(),p=parts(s)[S.ph];$('.main .pc').outerHTML=hintCard(s,hintOf(s,p),p==='spot'?1:2);$('#clue').remove();$('.main').scrollTo({top:0,behavior:'smooth'});},
  answer(b){const k=+b.dataset.k,o=stop().q.opts[k];if(o[2]){ding([660,880]);if(T.quick)return nextPart();S.ui.ok=1;}else{ding([300,240]);S.ui.w=[...(S.ui.w||[]),k];}save();const y=$('.main').scrollTop;AUTO=[];render();$('.main').scrollTop=y;play(AUTO);},
  pick(b){const t=step_(),k=+b.dataset.k,o=t.opts[k],spot=parts(stop())[S.ph]==='spot';if(t.ok!=null&&k!==t.ok){ding([300,240]);S.ui.w=[...(S.ui.w||[]),k];return again_();}
    const at=S.cur+S.ph;if(PICKED===at)return;PICKED=at;ding([660]);b.classList.add('on');setTimeout(()=>{PICKED='';if(S.v!=='stop'||S.cur+S.ph!==at)return;if(o[3]&&!spot){S.ui.r=o[3];top_();}else nextPart(o[3]?{sp:o[3]}:null);},350);},
  tick(b){const k=b.dataset.k,s=stop(),t=step_();S.ui.t=S.ui.t||{};const on=S.ui.t[k]=!S.ui.t[k];save();ding([on?740:440]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);$('.act .big').disabled=Object.values(S.ui.t).filter(Boolean).length<t.min;},
  wipe(){$('#cv')._base();},star(){const c=$('#cv');c.toBlob(async b=>{if(b)await put('star-'+S.cur,b);nextPart();},'image/png');},
  still(){countdown();},...GACT,
  finish(){S.sleep=true;S.ask=S.cur;save();const first=!S.certseen,all=nDone()>=ALL&&!S.allseen;if(all||first&&!left().length){S.certseen=true;if(all)S.allseen=true;return go('cert',{ui:{kid:1,...(all?{all:1}:{}),...(first?{first:1}:{})}});}go('rest',{ui:{}});},
  endday(){alertBox('ok','🏅','Time for the certificate!',`It has <b>${pl(nDone(),'stamp')}</b> on it. Give the phone to ${esc(who())}.`,big('Show the certificate','endgo')+lnk('Not yet','shut'));},
  endgo(){shut();S.sleep=true;const all=nDone()>=ALL&&!S.allseen,first=!S.certseen;S.certseen=true;if(all)S.allseen=true;go('cert',{ui:{kid:1,end:1,...(all?{all:1}:{}),...(first?{first:1}:{})}});},bye(){go('bye',{ui:{}});},
  rest(){go('rest',{ui:{}});},cert(){go('cert',{ui:{}});},album(){go('album',{ui:{}});},share(){share();},collage(){collageUI();},sharecol(){if(COL)send(COL,'collage.jpg');},
  quizgo(){go('quiz',{ui:{}});},quizstart(){const L=STOPS.filter(s=>S.done[s.id]).map(s=>s.id);for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]];}go('quiz',{ui:{l:L.slice(0,QN),i:0,r:0}});},
  peek(b){S.ui.peek=1;save();b.outerHTML=`<p style="font-size:20px">${esc(find(S.ui.l[S.ui.i]).quiz[1])}</p>`;},grade(b){const u=S.ui;u.a=b.dataset.k;if(u.a==='right')u.r=(u.r||0)+1;save();ding(u.a==='right'?[660,880]:[330,280]);AUTO=[];render();play(AUTO);},quiznext(){const u=S.ui;go('quiz',{ui:{l:u.l,i:u.i+1,r:u.r}});},
  reset(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to clear all the stamps and stars';return;}S=Object.assign(NEW(),{name:S.name,voice:S.voice,words:S.words,loc:S.loc,pv:S.pv});go('setup',{ui:{p:0}});}
};
let TMR;function countdown(){clearInterval(TMR);const s=stop(),t=s.steps[+parts(s)[S.ph].slice(1)];S.ui={run:1};render();let n=t.secs;ding([440]);
  TMR=setInterval(()=>{const el=$('#cd');if(!el)return clearInterval(TMR);n--;if(n<=0){clearInterval(TMR);ding([523,659,784]);if(t.done){S.ui={fin:1};save();AUTO=[];render();play(AUTO);}else{S.ui={};nextPart();}}else el.textContent=n;},1000);}
function grab(){const n=$('#nm');if(n){S.name=n.value.trim();save();APP.set({name:S.name});}grabFb();}
function grabFb(){const L=document.querySelectorAll('[data-fb]');if(!L.length)return;S.fb=S.fb||{};L.forEach(e=>{S.fb[e.dataset.fb]=e.value.trim();});save();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&ACT[b.dataset.a])ACT[b.dataset.a](b);});
document.addEventListener('change',async e=>{const i=e.target;if(i.dataset.photo&&i.files[0]){const id=i.dataset.photo;await keep('photo-'+id,i.files[0]);award('p:'+id,1);const p=$('.pill.star');if(p)p.outerHTML=starP();showMine(id);play(['photo']);}else if(i.id==='slot'){S.slot=i.value;S.slotd=day();save();}else if(i.id==='nm'||i.dataset.fb)grab();});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nm'){e.preventDefault();e.target.blur();ACT.named();}if(e.key==='Escape')closeOver();if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('mp')){e.preventDefault();ACT.pin(e.target);}});
document.addEventListener('visibilitychange',()=>{awake();if(document.hidden){hush();gpsOff();}else if(WALK&&S.loc&&GROWN.includes(S.v)){gpsOn();live();}});
if(WALK){setInterval(()=>{if(GROWN.includes(S.v))live();},15000);addEventListener('online',()=>{if($('#mslot'))mapSlot();});}
/* ---------- works without signal ---------- */
async function offline(){if(OFF.ok||OFF.none)return;try{const l=await (await fetch('assets.json',{cache:'no-store'})).json(),c=await caches.open(l.cache),k=new Set((await c.keys()).map(r=>new URL(r.url).pathname));
    OFF.t=l.files.length;OFF.n=l.files.filter(f=>k.has(new URL(f,location.href.split(/[?#]/)[0]).pathname)).length;OFF.ok=OFF.n>=OFF.t;}catch(e){}const el=$('#off');if(el)el.innerHTML=offTxt();if(!OFF.ok)setTimeout(offline,2000);}
if(!PREVIEW&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').then(r=>{offline();try{r.update();}catch(e){}}).catch(()=>{OFF.none=true;const el=$('#off');if(el)el.innerHTML=offTxt();});
  let had=!!navigator.serviceWorker.controller,newer=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)newer=true;had=true;});
  setInterval(()=>{if(newer&&['guide','setup','map','album'].includes(S.v)){newer=false;location.reload();}},2000);}else OFF.none=true;
/* ---------- start: the same screen if reopened within 3 hours ---------- */
const AT=S.at;
if(!S.ver){ // Marrakesh, saved by the version before stars, the welcome and the questions
  S.ver=T.ver;S.reach={};S.star={};S.stars=0;S.sleep=true;for(const s of STOPS)if(S.done[s.id]){award('s:'+s.id,1);award('w:'+s.id,3);}
  if(!nDone()){S.met=false;S.heard={};S.v='setup';S.ui={p:0};S.cur=null;S.ph=0;}else{if(S.v==='stop')S.ph=0;S.v='map';S.ui={};}save();}
if(S.goldseen)S.allseen=true;
if(AT&&Date.now()-AT>3*3600e3){S.sleep=true;S.ask=null;if(S.met||nDone()){S.v='map';S.ui={};STACK=[];}}
if(!VIEWS[S.v]||((S.v==='stop'||S.v==='walk'||S.v==='check'||S.v==='here'||S.v==='asleep')&&!stop())){S.v='map';S.ui={};}
if(S.v==='setup'&&!S.met&&(S.ui||{}).p>1)S.ui={p:1};
if(S.ui&&S.ui.run)S.ui={};
// the shared page comes first, once, before the first trail
if(S.met||nDone())APP.set({how:1});else if(!APP.get().how)S.v='guide';
if(location.hash==='#feedback'&&nDone())S.v='feedback';
if(S.name.trim()&&!APP.get().name)APP.set({name:S.name.trim()});
try{if(!(history.state&&history.state.m)){STACK=[];history.replaceState({m:1},'',location.pathname);}}catch(e){}
AUTO=[];render();LAST=AUTO;
if(OLD){save();carryPhotos();}
