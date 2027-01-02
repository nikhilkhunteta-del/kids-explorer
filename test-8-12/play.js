'use strict';
/* if anything goes wrong on a real phone, say so on the screen instead of showing nothing */
const oops=m=>{let d=document.getElementById('err');if(!d){d=document.createElement('p');d.id='err';document.body.append(d);}d.textContent='Something went wrong. Please send Claude a screenshot: '+m;};
addEventListener('error',e=>{if(e.message)oops(e.message+' ('+(e.lineno||'')+')');});addEventListener('unhandledrejection',e=>oops(e.reason&&e.reason.message||e.reason));
/* start (grown-up) > name > home (the book, as pages) > stop: ask > a (story) > look > b (story) > make > done > home; also lie, book.
   One page per stop: it starts empty, and the child fills it. Nothing is locked. */
const app=document.getElementById('app'),$=q=>app.querySelector(q),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kids-8-12-book';
const NEW=()=>({v:'start',id:'',name:'',date:'',cover:'',at:{},lie:{},n:0,read:0});let S=NEW();
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'));for(const k of['charge','missions','dares','story','calls'])for(const e of['','-pics','-pic'])localStorage.removeItem('kids-8-12-'+k+e);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const st=()=>STOPS.find(s=>s.id===S.id),me=()=>S.at[S.id]=S.at[S.id]||{step:'ask',pics:[],title:''},isDone=id=>id==='lie'?!!S.lie.done:!!(S.at[id]||{}).done,nm=()=>S.name.trim();
const svg=(d,x='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" ${x}>${d}</svg>`;
const CAM=svg('<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>'),PLAY=svg('<path d="M6 3l15 9-15 9z" fill="currentColor"/>'),PAUSE=svg('<path d="M8 4v16M16 4v16" stroke-width="5" stroke-linecap="butt"/>'),BACK=svg('<path d="M15 4l-8 8 8 8" stroke-width="2.6"/>'),PEN=svg('<path d="M4 20l1-5L16 4l4 4L9 19z"/>');
const big=(t,a,x='',c='')=>`<button class="big ${c}" data-a="${a}" ${x}>${t}</button>`,lnk=(t,a,x='')=>`<button class="lnk" data-a="${a}" ${x}>${t}</button>`,lnks=(...l)=>`<div class="lnks">${l.filter(Boolean).join('')}</div>`;
const cam=(k,inner,c,roll)=>`<label class="${c}">${inner}<input type="file" accept="image/*" ${roll?'':'capture="environment"'} data-k="${k}"></label>`;
const pic=p=>PICS[p]||p;
const page=(title,main,act,keep)=>{const y=keep&&$('.main')?$('.main').scrollTop:0;app.innerHTML=`${title===null?'':`<div class="top"><button data-a="back" aria-label="Back">${BACK}</button>${title}</div>`}<div class="main">${main}</div>${act?`<div class="act">${act}</div>`:''}`;$('.main').scrollTop=y;};
/* keep the screen on while the story plays */
let WL=null;const awake=on=>{try{if(on&&navigator.wakeLock&&!WL)navigator.wakeLock.request('screen').then(w=>{WL=w;w.onrelease=()=>{WL=null;};},()=>{});if(!on&&WL){WL.release().catch(()=>{});WL=null;}}catch(e){}};
/* one sound player for everything */
const AU=new Audio();AU.preload='auto';let CUR='';
const hush=()=>{AU.ontimeupdate=AU.onended=AU.onerror=AU.onplay=AU.onpause=null;AU.pause();CUR='';awake(0);};
/* ---------- the story on the page ---------- */
function tell(k){const s=st(),L=s[k],id=s.id+'-'+k,T0=TIMES[id],len=T0[T0.length-1];
  page(esc(s.name),`<figure class="ph fr" id="pc"></figure><p class="cap" id="cp"></p>${k==='a'?'<p class="say">Listen, and look at the real thing.</p>':''}<div class="bar"><i></i></div><div class="words" ${S.read?'':'hidden'}>${L.map(l=>`<p hidden>${esc(l[0])}</p>`).join('')}</div>`,
   `<button class="big q" data-a="pp" id="pp">${PAUSE}Pause</button>${lnks(lnk('Back 10 seconds','b10'),lnk(S.read?'Hide the words':'Show the words','read'),lnk('Skip','nx'))}`);
  let last=-1;const at=t=>{let i=0;while(i+2<T0.length&&t>=T0[i+1]-.1)i++;if(i===last)return;last=i;show(L[i]);[...$('.words').children].forEach((p,j)=>{p.hidden=j>i;p.classList.toggle('now',j===i);});};
  at(0);if(CUR!==id){CUR=id;AU.src=`audio/${id}.mp3?8`;}
  AU.ontimeupdate=()=>{at(AU.currentTime);const b=$('.bar i');if(b)b.style.width=Math.min(100,AU.currentTime/len*100)+'%';};
  AU.onplay=AU.onpause=()=>{const b=$('#pp');if(b)b.innerHTML=AU.paused?PLAY+'Play':PAUSE+'Pause';awake(!AU.paused);};
  AU.onended=()=>step(k==='a'?'look':'make');
  AU.onerror=()=>{S.read=1;const w=$('.words');if(w){w.hidden=false;[...w.children].forEach(p=>{p.hidden=false;p.className='now';});}const a=$('.act');if(a)a.innerHTML=big('Go on','nx');};
  AU.play().catch(()=>{const b=$('#pp');if(b)b.innerHTML=PLAY+'Play';});}
function show(l){const f=$('#pc'),src=pic(l[1]),key=src+l[3];if(!f||f.dataset.k===key)return;f.dataset.k=key;f.innerHTML=`<img class="in" src="${src}" alt="${esc(l[2])}" style="object-position:${l[3]}">`;$('#cp').textContent=l[2];}
/* ---------- a stop: one page that fills up ---------- */
const ringSize=t=>{const n=[...hiero(t)].length||1;return Math.max(15,Math.min(50,Math.floor((Math.min(innerWidth,520)-130)/n/1.05)));};
const ring=()=>nm()&&hiero(nm())?`<div class="ring" style="--s:${ringSize(nm())}px" role="img" aria-label="${esc(nm())} in hieroglyphs">${hiero(nm())}</div>`:'';
const abc=()=>`<details><summary>All the letters, for a secret message</summary><div class="abc">${SIGNS.map(([a,h])=>`<div><i>${h}</i>${[...a].join(' ')}</div>`).join('')}</div><p class="sub">This is how visitors write their names. The real Egyptians had no exact letters for some of our sounds.</p></details>`;
const STEP={
 ask(s){const t=Math.round((TIMES[s.id+'-a'].at(-1))/5)*5;page(esc(s.name),`${s.paper?`<div class="e fr sm">Your name in hieroglyphs goes here</div>`:''}<div class="e fr ${s.paper?'sm':''}">Your photo goes here</div><h1 class="q1">${esc(s.q)}</h1><p class="sub">${esc(s.where)}</p>`,`${big(PLAY+`Listen, ${t} seconds`,'step','data-v="a"')}`);},
 a(){tell('a');},
 look(s){page(esc(s.name),`<h1 class="q1" style="margin-top:4vh">${esc(s.look.t)}</h1><p class="say">${esc(s.look.n)}</p>${me().clue?`<button class="ph fr" data-a="zoom" data-src="${s.look.pic}"><img src="${s.look.pic}" alt="${esc(s.look.cap)}" style="object-position:50% 30%"></button><p class="cap">${esc(s.look.cap)}. Tap it to make it bigger.</p>`:''}`,`${big(s.look.btn,'step','data-v="b"')}${lnks(me().clue?'':lnk('I can’t find it','clue'),lnk('Hear the story again','step','data-v="a"'))}`);},
 b(){tell('b');},
 async make(s){const m=me(),P=[];for(const k of m.pics){const b=await get(k);if(b)P.push([k,URL.createObjectURL(b)]);}const pb=s.paper&&m.paper?await get(s.id+'-paper'):null;if(S.v!=='stop'||S.id!==s.id||m.step!=='make')return;
  const needP=s.paper&&!pb,lit=x=>x?'lit':'';
  const paper=!s.paper?'':pb?`<div class="ph"><img src="${URL.createObjectURL(pb)}" alt="Your name in hieroglyphs" style="max-height:30vh;object-fit:contain;background:#fff"></div><div class="lnks">${lnk('Do my name again','nopaper')}</div>`
   :`<div class="box"><h2>Your name, like a king’s</h2><div id="rg">${ring()||'Type your name, and see it in hieroglyphs.'}</div><input class="field" id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><p>Copy it onto paper, with the ring round it.</p>${cam('paper',CAM+'Take a picture of my paper','big')}<button class="big q o" data-a="pad">${PEN}No paper? Write it here</button></div>`;
  const pics=P.length?`<div class="pics n${P.length}">${P.map(([k,u],i)=>`<div class="ph"><img src="${u}" alt="Your photo ${i+1}"><button data-a="rm" data-k="${k}" aria-label="Take this photo out">✕</button></div>`).join('')}</div>${P.length<3?`<div class="lnks">${cam('new','Add another photo','lnk')}${cam('new','Pick one from the phone','lnk',1)}</div>`:''}`
   :`${cam('new',`${CAM}<span>${esc(s.photo)}</span>`,`e fr ${lit(!needP)}`)}<div class="lnks">${cam('new','Pick one from the phone','lnk',1)}</div>${s.alt?`<p class="sub" style="text-align:center;margin-top:-10px">${esc(s.alt)}</p>`:''}`;
  page(esc(s.name),`${paper}${paper&&needP?abc():''}${pics}<textarea class="ttl ${lit(P.length&&!m.title)}" id="tt" rows="${m.title?2:1}" maxlength="60" placeholder="Give your page a title" aria-label="The title of your page" autocomplete="off">${esc(m.title)}</textarea>`,`${big('Finish my page','finish')}${lnks(lnk('Hear the story again','step','data-v="a"'))}`,1);},
 async done(s){page(esc(s.name),`<div class="sheets"><img id="sh" alt="Your finished page"></div>`,`${big(me().done?'Back to my book':'Put it in my book','stick')}${lnks(lnk('Change something','step','data-v="make"'))}`);const p=await pageOf(s.id,S),e=$('#sh');if(e)e.src=p.url;}
};
function step(v){hush();me().step=v;save();STEP[v](st());}
/* writing with a finger */
function pad(){hush();page('Write your name',`${ring()}<canvas id="pad" class="paper" width="1050" height="560" aria-label="Squared paper. Write with your finger."></canvas><p class="sub">Use your finger. Don’t forget the ring!</p>`,`${big('Stick it in','padok')}${lnks(lnk('Start again','padno'),lnk('Go back','padx'))}`);
  const c=$('#pad'),x=c.getContext('2d');x.save();x.translate(525,280);squared(x,1050,560);x.restore();x.strokeStyle='#1b2a6b';x.lineWidth=11;x.lineCap=x.lineJoin='round';let on=null,used=0;const at=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*1050/r.width,(e.clientY-r.top)*560/r.height];};
  c.onpointerdown=e=>{on=at(e);try{c.setPointerCapture(e.pointerId);}catch(_){}x.beginPath();x.moveTo(...on);x.lineTo(on[0]+.1,on[1]);x.stroke();c.dataset.used=1;e.preventDefault();};c.onpointermove=e=>{if(!on)return;const p=at(e);x.beginPath();x.moveTo(...on);x.lineTo(...p);x.stroke();on=p;};c.onpointerup=c.onpointercancel=()=>{on=null;};}
/* ---------- the other screens ---------- */
const V={
 start(){page(null,`<div class="hero"><img src="${T}traf-2.jpg" alt="Nelson’s Column and a lion"><div><p class="kick">Test page, ages 8 to 12. For the grown-up</p><h1>My London</h1></div></div>
  <p class="say">Your child makes their own book of the day: one page for each place, with their photos and their words.</p>
  <p class="say">Give them the phone when you reach a place. They listen, look, and make their page. You can look round nearby.</p>
  <details><summary>The two places in this test</summary><p>The Rosetta Stone, in Room 4 of the British Museum. Trafalgar Square. They’re about 20 minutes’ walk apart, and either can come first.</p><p>Each has about a minute and a half of listening, in two parts. At the Rosetta Stone, a pencil and a piece of paper help.</p><p>At Trafalgar Square, stay on the square, away from the traffic.</p></details>
  <details><summary>Trying it at home?</summary><p>Everything works. Tap “I can’t find it” to see what they’d be looking for, and photograph anything you like.</p></details>
  <details><summary>Good to know</summary><p>The photos stay on this phone. Nothing is sent anywhere, unless you share the book yourself.</p><p>Nelson is shot and dies in one of the stories. Nothing gory.</p><p>It’s a computer voice, just for this test.</p></details>
  <details><summary>Who made the pictures</summary>${CREDITS.map(c=>`<p><b>${c[0]}:</b> ${c[1]}.</p>`).join('')}</details>
  ${S.date?lnks(lnk(S.ask?'Yes, delete this book for good':'Start a new book','fresh')):''}`,big(S.date?'Carry on with the book':'Start, and give them the phone','begin'));},
 name(){page('',`<h1 class="q1" style="margin-top:3vh">Whose book is this?</h1><input class="field" id="nm" maxlength="14" placeholder="Your name" aria-label="Your name" autocomplete="off" value="${esc(S.name)}"><p class="say">You’re going to make a book about today. It’s empty. Every place gets a page, and you fill it.</p>`,big('Start my book','named'));},
 async home(){const any=STOPS.some(s=>isDone(s.id)),lieOK=['make','done'].includes((S.at.tra||{}).step)||isDone('tra');
  const card=(id,name,sub,inner,a,x='')=>`<button class="pg" data-a="${a}" data-id="${id}" ${x}><span class="sheet" data-sheet="${id}">${inner}</span><span><b>${name}</b><br><small>${sub}</small></span></button>`;
  page(nm()?esc(nm())+'’s book':'My book',`<div class="grid">${card('cover','The cover',any?'Your photos':'It fills up as you go','','openbook')}${STOPS.map(s=>card(s.id,esc(s.name),esc(s.where),esc(s.q),'goto')).join('')}${card('lie','Fool a grown-up',lieOK?'Three things, and one lie':'After Trafalgar Square','Can you catch the lie?','golie',lieOK?'':'disabled')}</div>`,any?big('Open my book','openbook'):`<p class="sub" style="text-align:center">Tap the place where you are.</p>`);
  for(const id of['cover',...STOPS.map(s=>s.id),'lie'])if(id==='cover'||isDone(id)){const p=await pageOf(id,S),e=$(`[data-sheet="${id}"]`);if(e){e.className='sheet done';e.innerHTML=`<img src="${p.url}" alt="">`;}}},
 stop(){STEP[me().step](st());},
 lie(){const w=S.lie.who||[];page('Fool a grown-up',`<p class="say">Read these three things about Nelson to a grown-up. One of them is a lie. Keep a straight face.</p><ol class="lies paper">${LIE.l.map((l,i)=>`<li>${i+1}. ${esc(l)}</li>`).join('')}</ol>${S.lie.see?`<p class="box">${esc(LIE.truth)}</p>`:lnks(lnk('Only for you: which one is the lie?','truth'))}
   ${w.length?`<p class="say">${w.map(p=>`${esc(p.n)}: ${p.ok?'got it':'fooled!'}`).join('<br>')}</p>`:''}${w.length<3?`<input class="field" id="who" maxlength="12" placeholder="Who did you try it on?" aria-label="Who did you try it on?" autocomplete="off"><div class="two">${big('Fooled!','who','data-ok="0"')}${big('They got it','who','data-ok="1"','q')}</div>`:''}`,w.length?big('Put it in my book','liedone'):'');},
 async book(){const ids=['cover',...STOPS.map(s=>s.id).filter(isDone),...(isDone('lie')?['lie']:[])];page(nm()?esc(nm())+'’s book':'My book',`<div class="sheets">${ids.map(i=>`<img data-sheet="${i}" alt="${i==='cover'?'The cover':i==='lie'?'Can you catch the lie?':esc(STOPS.find(s=>s.id===i).name)}">`).join('')}</div>${allPhotos(S).length>1?lnks(lnk('Use another photo on the cover','cover')):''}`,`${big('Save or share my book','share')}${lnks(lnk('Save it as pictures','pics'),lnk('Keep filling it','back'))}`);
  BOOK=null;const L=[];for(const i of ids){const p=await pageOf(i,S),e=$(`[data-sheet="${i}"]`);if(e)e.src=p.url;L.push(p.b);}const f=new File([await pdf(L)],fname('')+'.pdf',{type:'application/pdf'});BOOK={pdf:[f],pics:L.map((b,i)=>new File([b],`${fname(' page '+(i+1))}.jpg`,{type:'image/jpeg'}))};}
};
let BOOK=null;const fname=x=>`${(nm().replace(/[^\p{L}\p{N} ]/gu,'')||'My')} London book${x}`;
/* made before the tap, as a phone only lets a page share straight after one */
async function share(k){if(!BOOK)return;const files=BOOK[k];try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files});return;}}catch(e){if(e.name==='AbortError')return;}
  for(const f of files){const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9000);await new Promise(r=>setTimeout(r,350));}}
/* ---------- moving about; the phone's back button works too ---------- */
function render(){hush();save();(V[S.v]||V.start)();}
function go(v,id=''){if(S.v===v&&S.id===id)return render();S.v=v;S.id=id;const d=(history.state&&history.state.d||0)+1;try{history.pushState({v,id,d},'');}catch(e){}render();}
function back(){if(history.state&&history.state.d)history.back();else{S.v=S.v==='home'||S.v==='name'?'start':'home';S.id='';try{history.replaceState({v:S.v,id:'',d:0},'');}catch(e){}render();}}
addEventListener('popstate',e=>{const z=document.getElementById('zoom');if(z){z.remove();return;}const t=e.state||{v:'start',id:''};S.v=t.v;S.id=t.id;render();});
const A={
 back,begin(){if(!S.date)S.date=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});S.ask=0;go(nm()?'home':'name');},
 named(){S.v='home';S.id='';try{history.replaceState({v:'home',id:'',d:history.state&&history.state.d||0},'');}catch(e){}render();},
 async fresh(){if(!S.ask){S.ask=1;return render();}await wipe();for(const k in MADE)delete MADE[k];S=NEW();render();},
 goto(b){const id=b.dataset.id;S.id=id;const m=me();S.id='';if(m.done)m.step='done';go('stop',id);},golie(){go('lie');},openbook(){if(STOPS.some(s=>isDone(s.id)))go('book');else go('name');},
 step(b){step(b.dataset.v);},nx(){step(me().step==='a'?'look':'make');},
 pp(){AU.paused?AU.play().catch(()=>{}):AU.pause();},b10(){AU.currentTime=Math.max(0,AU.currentTime-10);if(AU.paused)AU.play().catch(()=>{});},
 read(b){S.read=S.read?0:1;save();$('.words').hidden=!S.read;b.textContent=S.read?'Hide the words':'Show the words';},
 clue(){me().clue=1;step('look');},
 zoom(b){const z=document.createElement('div');z.id='zoom';z.innerHTML=`<img src="${b.dataset.src}" alt=""><button data-a="unzoom" aria-label="Close">✕</button>`;document.body.append(z);z.scrollLeft=(z.scrollWidth-z.clientWidth)/2;try{history.pushState(Object.assign({},history.state,{d:(history.state&&history.state.d||0)+1}),'');}catch(e){}},unzoom(){history.back();},
 pad(){if(!nm()){const i=$('#nm');i.placeholder='Type your name first';i.focus();return;}pad();},padno(){pad();},padx(){step('make');},
 async padok(){const c=$('#pad');if(!c.dataset.used)return step('make');await put(S.id+'-paper',await blob(c,'image/jpeg',.92));me().paper=++S.n;step('make');},
 nopaper(){me().paper=0;step('make');},
 async rm(b){const m=me();m.pics=m.pics.filter(k=>k!==b.dataset.k);if(S.cover===b.dataset.k)S.cover='';await put(b.dataset.k,null);step('make');},
 finish(){step('done');},stick(){me().done=1;save();back();},
 truth(){S.lie.see=1;render();},who(b){const i=$('#who'),n=i.value.trim();if(!n){i.placeholder='Write who it was first';i.focus();return;}(S.lie.who=S.lie.who||[]).push({n,ok:+b.dataset.ok});S.lie.see=1;render();},liedone(){S.lie.done=1;save();back();},
 cover(){const l=allPhotos(S),i=l.indexOf(S.cover||firstPhoto(S));S.cover=l[(i+1)%l.length];save();pageOf('cover',S).then(()=>render());},
 share(){return share('pdf');},pics(){return share('pics');}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b);});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='tt'){me().title=t.value.replace(/\s*\n\s*/g,' ');t.rows=t.value?2:1;save();}if(t.id==='nm'){S.name=t.value;save();const r=$('#rg');if(r)r.innerHTML=ring()||'Type your name, and see it in hieroglyphs.';}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input,textarea')){e.preventDefault();if(e.target.id==='nm'&&S.v==='name')A.named();else e.target.blur();}});
document.addEventListener('change',async e=>{const i=e.target;if(i.type!=='file'||!i.files[0])return;const f=i.files[0],id=S.id,m=S.at[id];let b;try{b=await shrink(f);}catch(_){const p=document.createElement('p');p.className='box';p.textContent='That picture didn’t work. Please try another one.';i.closest('.main').append(p);p.scrollIntoView();return;}
  if(i.dataset.k==='paper'){await put(id+'-paper',b);m.paper=++S.n;}else{const k=id+'-'+(++S.n);await put(k,b);m.pics.push(k);}save();if(S.v==='stop'&&S.id===id)step('make');});
try{history.replaceState({v:S.v,id:S.id,d:history.state&&history.state.d||0},'');}catch(e){}
FONTS();render();
