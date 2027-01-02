'use strict';
/* if anything goes wrong on a real phone, say so on the screen instead of showing nothing */
const oops=m=>{let d=document.getElementById('err');if(!d){d=document.createElement('p');d.id='err';document.body.append(d);}d.textContent='Something went wrong. Please send Claude a screenshot: '+m;};
addEventListener('error',e=>{if(e.message)oops(e.message+' ('+(e.lineno||'')+')');});addEventListener('unhandledrejection',e=>oops(e.reason&&e.reason.message||e.reason));
/* start (grown-up) > name > places > a stop: story, spot, spotted | ask, yes, (name in hieroglyphs) | pose > places > … > book.
   The same four steps as ages 5 to 8. A clip is listened to once before going on; after that, or from Grown-ups, it's open. */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-four';
const NEW=()=>({v:'start',id:'',ph:'story',name:'',date:'',cover:'',at:{},heard:{},n:0,words:0});let S=NEW();
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));for(const k of['charge','missions','dares','story','calls','book'])for(const e of['','-pics','-pic'])localStorage.removeItem('kids-8-12-'+k+e);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const st=()=>STOPS.find(s=>s.id===S.id),me=()=>S.at[S.id]=S.at[S.id]||{pics:[],title:'',no:[]},isDone=id=>!!(S.at[id]||{}).done,nDone=()=>STOPS.filter(s=>isDone(s.id)).length,nm=()=>S.name.trim();
const parts=s=>['story','spot','spotted','ask','yes',...(s.paper?['name']:[]),'pose'],stepOf={story:0,spot:1,spotted:1,ask:2,yes:2,name:2,pose:3};
const svg=(d,x='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${x}>${d}</svg>`;
const PLAY=svg('<path d="M8 5v14l11-7z" fill="currentColor"/>'),PAUSE=svg('<path d="M9 5v14M15 5v14" stroke="currentColor" stroke-width="3.6"/>'),CAM=svg('<path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" fill="currentColor"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="#fff" stroke-width="2"/>');
const ZOOM='<i class="zi">'+svg('<path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20M10.5 8v5M8 10.5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')+'</i>';
const big=(t,a,x='',c='')=>`<button class="big ${c}" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`;
const file=(k,inner,c,roll)=>`<label class="${c}">${inner}<input type="file" accept="image/*" ${roll?'':'capture="environment"'} data-k="${k}" aria-label="${roll?'Pick a photo':'Take a photo'}"></label>`;
const draw=(main,act,keep,top=1)=>{const y=keep&&$('.main')?$('.main').scrollTop:0;app.innerHTML=`<div class="zel"></div>${top?`<div class="top"><button class="pill bk" data-a="back" aria-label="Back">‹</button><span class="sp"></span><button class="pill" data-a="sheet">Grown-ups</button></div>`:''}<div class="mid"><div class="main">${main}</div><button class="more" id="more" data-a="more" aria-label="Scroll down to see more" hidden>${svg('<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>')}</button></div>${act?`<div class="act">${act}</div>`:''}`;const m=$('.main');m.scrollTop=y;m.onscroll=more;more();};
const more=()=>{const m=$('.main'),b=$('#more');if(m&&b)b.hidden=m.scrollHeight-m.scrollTop-m.clientHeight<24;};addEventListener('resize',more);document.addEventListener('load',()=>setTimeout(more,30),true);document.addEventListener('toggle',()=>setTimeout(more,30),true);
const strip=k=>`<div class="steps">${['Story','Spot it','Challenge','Photo'].map((t,i)=>`<button class="${i===k?'on':i<k?'ok':''}" disabled ${i===k?'aria-current="step"':''}>${i<k?'✓ ':''}${t}</button>`).join('')}</div>`;
/* ---------- the voice ---------- */
let WL=null;const awake=on=>{try{if(on&&navigator.wakeLock&&!WL)navigator.wakeLock.request('screen').then(w=>{WL=w;w.onrelease=()=>{WL=null;};},()=>{});if(!on&&WL){WL.release().catch(()=>{});WL=null;}}catch(e){}};
const AU=new Audio();AU.preload='auto';let LT=0;
const hush=()=>{AU.ontimeupdate=AU.onended=AU.onerror=AU.onplay=AU.onpause=null;AU.pause();clearTimeout(LT);awake(0);};
const box=(id,i=0)=>{const l=CLIPS[id][i],t=S.words||!l[5]?l[0]:l[5],k=t.lastIndexOf(' ');return `${esc(t.slice(0,k+1))}<span class="nw">${esc(t.slice(k+1))}<button class="hear" id="hear" data-a="hear" aria-label="Play or pause the voice">${AU.paused?PLAY:PAUSE}</button></span>`;};
const says=id=>`<div class="talkrow solo st"><div class="say" id="say">${box(id)}</div></div>`;
const shot=l=>`<img class="on" src="${l[1]}" alt="${esc(l[2])}" style="object-position:${l[4]}">`,capt=l=>`${esc(l[2])}<small>${esc(l[3])}</small>`;
const card=(id,k)=>{const l=CLIPS[id][0];return `<figure class="pc" id="pc" data-k="${esc(l[1]+l[4])}">${shot(l)}<figcaption id="cp">${capt(l)}</figcaption><button class="zm" data-a="zoom" data-src="${esc(l[1])}" aria-label="See the whole picture">${ZOOM}</button>${strip(k)}</figure>`;};
let CLIP='',LINE=0;
/* play a clip: the photo and the words in the box follow the voice; the yellow button opens at the end */
function speak(id,lock){hush();CLIP=id;LINE=0;const L=CLIPS[id],T0=TIMES[id],b=$('.act .big[data-lock]');
  const open=()=>{S.heard[id]=1;save();const q=$('.act .big[data-lock]');if(q&&q.dataset.lock===id){q.disabled=false;q.classList.remove('locked');q.innerHTML=q.dataset.t;}};
  if(b&&lock){b.dataset.lock=id;if(!S.heard[id]){b.dataset.t=b.innerHTML;b.disabled=true;b.classList.add('locked');b.innerHTML='🎧 Listen first…';LT=setTimeout(open,T0[T0.length-1]*1150+12000);}}
  AU.src=`audio/${id}.mp3?9`;
  AU.ontimeupdate=()=>{let i=0;while(i+2<T0.length&&AU.currentTime>=T0[i+1]-.1)i++;if(i!==LINE){LINE=i;const e=$('#say');if(e)e.innerHTML=box(id,i);picture(L[i]);more();}};
  AU.onplay=AU.onpause=()=>{const e=$('#hear');if(e)e.innerHTML=AU.paused?PLAY:PAUSE;awake(!AU.paused);};
  AU.onended=open;AU.onerror=()=>{open();S.words=1;const e=$('#say');if(e)e.innerHTML=L.map(l=>esc(l[0])).join('<br><br>');};
  AU.play().catch(()=>{});}
function picture(l){const f=$('#pc');if(!f||!l[1])return;$('#cp').innerHTML=capt(l);f.querySelector('.zm').dataset.src=l[1];if(f.dataset.k===l[1]+l[4])return;f.dataset.k=l[1]+l[4];const o=f.querySelectorAll('img');f.insertAdjacentHTML('afterbegin',shot(l).replace('class="on"',''));const n=f.querySelector('img');n.getBoundingClientRect();n.classList.add('on');o.forEach(i=>{i.classList.remove('on');setTimeout(()=>i.remove(),800);});}
/* ---------- a stop ---------- */
const clip=k=>S.id+'-'+k;
const ringSize=t=>{const n=[...hiero(t)].length||1;return Math.max(15,Math.min(50,Math.floor((Math.min(innerWidth,480)-90)/n/1.05)));};
const ring=()=>nm()&&hiero(nm())?`<div class="rg" style="--s:${ringSize(nm())}px" role="img" aria-label="${esc(nm())} in hieroglyphs">${hiero(nm())}</div>`:'<p>Type your name, and see it in hieroglyphs.</p>';
const abc=()=>`<details class="q"><summary>All the letters, for a secret message</summary><div class="abc">${SIGNS.map(([a,h])=>`<div><i>${h}</i>${[...a].join(' ')}</div>`).join('')}</div><p class="sub">This is how visitors write their names. The real Egyptians had no exact letters for some of our sounds.</p></details>`;
const next=()=>{const P=parts(st()),i=P.indexOf(S.ph);S.ph=P[i+1]||'pose';save();V.stop();};
const P={
 story(){const c=clip('story');draw(card(c,0)+says(c),big('What can I spot?','next','data-lock="1"'));speak(c,1);},
 spot(s){const c=clip('spot'),m=me();draw(`${m.clue?`<figure class="pc"><img class="on" src="${s.spot.pic}" alt="${esc(s.spot.cap)}" style="object-position:${s.spot.ppos}${s.spot.fit?';object-fit:contain;background:#3a3a42':''}"><figcaption>${esc(s.spot.cap)}</figcaption><button class="zm" data-a="zoom" data-src="${s.spot.pic}" aria-label="See the whole picture">${ZOOM}</button>${strip(1)}</figure>`:card(c,1)}${says(c)}${m.hint?`<p class="note">${esc(s.spot.hint)}</p>`:''}`,`${big(s.spot.btn,'next')}<div class="two">${m.hint?(m.clue?'':lnk('🔎 Show me a picture','clue')):lnk('I need a hint','hint')}${m.hint?lnk('Can’t see it today?','next'):''}</div>`,m.hint);if(CLIP!==c||!m.hint)speak(c);else{const e=$('#hear');if(e)e.innerHTML=AU.paused?PLAY:PAUSE;}},
 spotted(){const c=clip('spotted');draw(card(c,1)+says(c),big('My challenge!','next','data-lock="1"'));speak(c,1);},
 ask(s,wrong){const c=clip('ask'),m=me(),n=wrong!=null?(CLIPS[clip('no'+wrong)]?clip('no'+wrong):clip('no')):'';
  draw(`${card(c,2)}${says(n||c)}${n&&!s.paper?'<p class="qh">Where was the man who fired?</p>':''}${s.ask.names?`<div class="names">${s.ask.names.map(([a,h])=>`<div class="nmc">${a}<i>${h}</i></div>`).join('')}</div>`:''}<div class="qa ${s.ask.small?'l':''}">${s.ask.opts.map((o,i)=>`<button data-a="answer" data-i="${i}" ${m.no.includes(i)?'disabled class="no"':''}>${esc(o)}</button>`).join('')}</div>`,'',!!n);speak(n||c);},
 yes(s){const c=clip('yes');draw(card(c,2)+says(c),big(s.paper?'Now my own name':'Photo time!','next','data-lock="1"'));speak(c,1);},
 async name(s){const c=clip('name'),m=me(),b=m.paper?await get(s.id+'-paper'):null;if(S.v!=='stop'||S.id!==s.id||S.ph!=='name')return;
  draw(`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(2)}${says(c)}${b?`<img class="pap" src="${URL.createObjectURL(b)}" alt="Your name in hieroglyphs">`:`<div id="rg">${ring()}</div><input class="fld" id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}">${file('paper','📷 I wrote it on paper: take a picture','big w fbtn')}${big('✏️ No paper? Write it here','pad','','w')}${abc()}`}`,b?`${big('Photo time!','next')}<div class="two">${lnk('Do it again','nopaper')}</div>`:`<div class="two">${lnk('Skip this','next')}</div>`,1);if(CLIP!==c)speak(c);},
 async pose(s){const c=clip('pose'),m=me(),b=m.pics[0]?await get(m.pics[0]):null;if(S.v!=='stop'||S.id!==s.id||S.ph!=='pose')return;
  draw(`<div class="hd"><h1>${esc(s.name)}</h1></div>${strip(3)}${says(c)}${b?'':`<p class="sub">${esc(s.alt)}</p>`}<div class="post"><div id="mine">${b?`<img src="${URL.createObjectURL(b)}" alt="Your photo">`:`<div class="pe">${CAM}<span>Your photo goes here</span></div>`}</div><div class="lab"><b>${esc(s.name)}</b><small>LONDON</small></div></div>${b?`<textarea class="fld ttl" id="tt" rows="${m.title?2:1}" maxlength="60" placeholder="Give it a title, if you like" aria-label="The title of your photo" autocomplete="off">${esc(m.title)}</textarea>`:''}`,
   b?`${big('All done!','finish')}<div class="two">${file('photo','Take it again','lnk')}</div>`:`<div class="shoot">${lnk('Skip','finish')}${file('photo',CAM,'shut')}${file('photo','Pick one','lnk',1)}</div>`,1);if(CLIP!==c)speak(c);}
};
/* writing with a finger */
function pad(){hush();draw(`<div class="hd"><h1>Write your name</h1></div><div id="rg">${ring()}</div><canvas id="pad" width="1050" height="560" aria-label="Squared paper. Write with your finger."></canvas><p class="sub">Use your finger. Don’t forget the ring!</p>`,`${big('That’s my name!','padok')}<div class="two">${lnk('Start again','pad')}${lnk('Go back','padx')}</div>`);
  const c=$('#pad'),x=c.getContext('2d');x.save();x.translate(525,280);squared(x,1050,560);x.restore();x.strokeStyle='#1b2a6b';x.lineWidth=11;x.lineCap=x.lineJoin='round';let on=null;const at=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*1050/r.width,(e.clientY-r.top)*560/r.height];};
  c.onpointerdown=e=>{on=at(e);try{c.setPointerCapture(e.pointerId);}catch(_){}x.beginPath();x.moveTo(...on);x.lineTo(on[0]+.1,on[1]);x.stroke();c.dataset.used=1;e.preventDefault();};c.onpointermove=e=>{if(!on)return;const p=at(e);x.beginPath();x.moveTo(...on);x.lineTo(...p);x.stroke();on=p;};c.onpointerup=c.onpointercancel=()=>{on=null;};}
/* ---------- the other screens ---------- */
const V={
 start(){draw(`<figure class="pc"><img class="on" src="${T}traf-2.jpg" alt="Nelson’s Column and a lion" style="object-position:50% 90%"><figcaption><em>Test page, for the grown-up</em>London, ages 8 to 12<small>Three places to try</small></figcaption></figure>
  <p>Every place starts with a question. Your child hears the story, looks for a clue, works it out and takes a photo. At the end, their photos become a scrapbook.</p><p>They can do it on their own, while you look round nearby.</p>
  <details class="q"><summary>Trying it at home?</summary><p>Everything works. For things to spot, tap “I need a hint”, then “Show me a picture”. Photograph anything you like.</p></details>
  <details class="q"><summary>Good to know</summary><p>At the Rosetta Stone, a pencil and a piece of paper help. At Trafalgar Square, stay in the square, away from the traffic.</p><p>The Rosetta Stone’s room is due to be closed from 11 to 22 January 2027. Check before you go.</p><p>One story is about how Nelson was shot. Nothing gory.</p><p>Photos stay on this phone. It’s a computer voice, just for this test.</p></details>
  <details class="q"><summary>Who made the pictures</summary>${CREDITS.map(c=>`<p class="sub"><b>${c[0]}:</b> ${c[1]}.</p>`).join('')}</details>`,big(S.date?'Carry on':'Start','begin'),0,0);},
 name(){draw(`<div class="hd"><h1>What’s your name?</h1></div><input class="fld" id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><p>It goes on your scrapbook. You’ll get that at the end, with your own photos.</p>`,big('Next','named'));},
 places(){const n=nDone(),all=n>=STOPS.length;draw(`<div class="hd"><h1>${n?all?'You did all three!':'Where next?':'Where are you?'}</h1></div>${n&&!all?'<p>Put the phone away for a bit, and have a look around.</p>':''}${STOPS.map(s=>`<button class="pl ${isDone(s.id)?'ok':''}" data-a="stop" data-id="${s.id}"><img src="${s.photo}" alt="" style="object-position:${s.pos}"><span style="all:unset;display:block"><b>${esc(s.q)}</b><span>${esc(s.name)}</span><small>${isDone(s.id)?'<em>✓ Done</em>':esc(s.where)}</small></span></button>`).join('')}`,n?big(all?'See my scrapbook':'We’re finished: my scrapbook','book','',all?'':'w'):'');},
 stop(){const s=st();if(!s){S.v='places';return render();}return (P[S.ph]||P.story)(s);},
 async book(){const ids=['cover',...STOPS.map(s=>s.id).filter(isDone)];draw(`<div class="hd"><h1>${nm()?esc(nm())+'’s scrapbook':'My scrapbook'}</h1></div><div class="sheets">${ids.map(i=>`<img data-sheet="${i}" alt="${i==='cover'?'The cover':esc(STOPS.find(s=>s.id===i).name)}">`).join('')}</div>${allPhotos(S).length>1?`<div class="two">${lnk('Use another photo on the cover','cover')}</div>`:''}`,`${big('Save or share it','share')}<div class="two">${lnk('Save as pictures','pics')}${lnk('More places','back')}</div>`);
  BOOK=null;const L=[];for(const i of ids){const p=await pageOf(i,S),e=$(`[data-sheet="${i}"]`);if(e)e.src=p.url;L.push(p.b);}BOOK={pdf:[new File([await pdf(L)],fname('')+'.pdf',{type:'application/pdf'})],pics:L.map((b,i)=>new File([b],`${fname(' page '+(i+1))}.jpg`,{type:'image/jpeg'}))};}
};
let BOOK=null;const fname=x=>`${(nm().replace(/[^\p{L}\p{N} ]/gu,'')||'My')} London scrapbook${x}`;
/* made before the tap, as a phone only lets a page share straight after one */
async function share(k){if(!BOOK)return;const files=BOOK[k];try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files});return;}}catch(e){if(e.name==='AbortError')return;}
  for(const f of files){const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9000);await new Promise(r=>setTimeout(r,350));}}
const shut=()=>{const g=document.getElementById('gs');if(g)g.remove();};
/* ---------- moving about; the phone's back button works too ---------- */
function render(){hush();CLIP='';shut();save();(V[S.v]||V.start)();}
function go(v,id=''){S.v=v;S.id=id;const d=(history.state&&history.state.d||0)+1;try{history.pushState({v,id,d},'');}catch(e){}render();}
function up(){if(history.state&&history.state.d)history.back();else{S.v=['places','name'].includes(S.v)?'start':'places';S.id='';try{history.replaceState({v:S.v,id:'',d:0},'');}catch(e){}render();}}
addEventListener('popstate',e=>{const z=document.getElementById('zoom');if(z){z.remove();return;}const t=e.state||{v:'start',id:''};S.v=t.v;S.id=t.id;render();});
const A={
 // inside a stop, back goes to the step before
 back(){if(S.v==='stop'){if($('#pad'))return V.stop();const Q=parts(st()),i=Q.indexOf(S.ph);if(i>0){S.ph=Q[i-1];return render();}}up();},
 begin(){if(!S.date)S.date=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});go(nm()?'places':'name');},
 named(){S.v='places';S.id='';try{history.replaceState({v:'places',id:'',d:history.state&&history.state.d||0},'');}catch(e){}render();},
 stop(b){const id=b.dataset.id,m=S.at[id];S.ph=m&&m.ph&&!m.done?m.ph:'story';go('stop',id);},
 next(){next();me().ph=S.ph;save();},hint(){me().hint=1;P.spot(st());},clue(){me().clue=1;P.spot(st());},
 answer(b){const s=st(),i=+b.dataset.i,m=me();if(s.ask.ok<0||i===s.ask.ok){m.pick=i;A.next();}else{m.no.push(i);save();P.ask(s,i);}},
 hear(){if(AU.ended)AU.currentTime=0;AU.paused?AU.play().catch(()=>{}):AU.pause();},
 more(){$('.main').scrollBy({top:$('.main').clientHeight*.7,behavior:'smooth'});},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.innerHTML=`<img src="${esc(b.dataset.src)}" alt=""><button data-a="unzoom" aria-label="Close">✕</button>`;document.body.append(z);z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;try{history.pushState(Object.assign({},history.state,{d:(history.state&&history.state.d||0)+1}),'');}catch(e){}},unzoom(){history.back();},
 pad(){if(!nm()){const i=$('#nm');i.placeholder='Type your name first';i.focus();return;}pad();},padx(){V.stop();},
 async padok(){const c=$('#pad');if(c.dataset.used){await put(S.id+'-paper',await blob(c,'image/jpeg',.92));me().paper=++S.n;save();}V.stop();},
 nopaper(){me().paper=0;V.stop();},
 finish(){me().done=1;me().ph='';save();up();},
 book(){go('book');},cover(){const l=allPhotos(S),i=l.indexOf(S.cover||firstPhoto(S));S.cover=l[(i+1)%l.length];save();pageOf('cover',S).then(render);},
 share(){return share('pdf');},pics(){return share('pics');},
 sheet(){shut();const g=document.createElement('div');g.id='gs';g.innerHTML=`<div role="dialog" aria-label="For grown-ups"><h2>For grown-ups</h2>${$('.big.locked')?big('Unlock Next','unlock'):''}${big(S.words?'Show short words':'Show all the words','words','','w')}${S.v==='stop'?big('Choose another place','toplaces','','w'):''}${big('About this test','about','','w')}${big(S.ask?'Yes, delete it all':'Start again from the beginning','fresh','','w')}<div class="two">${lnk('Close','shut')}</div></div>`;document.body.append(g);S.ask=0;},
 shut(){shut();},unlock(){shut();if(AU.onended)AU.onended();},words(){S.words=S.words?0:1;save();shut();const e=$('#say');if(e&&CLIP)e.innerHTML=box(CLIP,LINE);},
 toplaces(){shut();up();},about(){shut();go('start');},
 async fresh(){if(!S.ask){A.sheet();S.ask=1;const b=document.querySelector('#gs [data-a=fresh]');b.textContent='Yes, delete the photos and start again';return;}shut();await wipe();for(const k in MADE)delete MADE[k];S=NEW();render();}
};
document.addEventListener('click',e=>{if(e.target.id==='gs')return shut();const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='tt'){me().title=t.value.replace(/\s*\n\s*/g,' ');t.rows=t.value?2:1;save();}if(t.id==='nm'){S.name=t.value;save();const r=$('#rg');if(r)r.innerHTML=ring();}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input,textarea')){e.preventDefault();if(e.target.id==='nm'&&S.v==='name')A.named();else e.target.blur();}});
document.addEventListener('change',async e=>{const i=e.target;if(i.type!=='file'||!i.files[0])return;const f=i.files[0],id=S.id,m=S.at[id]||me();let b;try{b=await shrink(f);}catch(_){const p=document.createElement('p');p.className='note';p.textContent='That picture didn’t work. Please try another one.';$('.main').append(p);p.scrollIntoView();return;}
  if(i.dataset.k==='paper'){await put(id+'-paper',b);m.paper=++S.n;}else{const k=id+'-'+(++S.n),o=m.pics[0];await put(k,b);m.pics=[k];if(o){if(S.cover===o)S.cover=k;await put(o,null);}}save();if(S.v==='stop'&&S.id===id){await V.stop();const t=$('#tt');if(t)setTimeout(()=>t.scrollIntoView({block:'end',behavior:'smooth'}),250);}});
try{history.replaceState({v:S.v,id:S.id,d:history.state&&history.state.d||0},'');}catch(e){}
FONTS();render();
