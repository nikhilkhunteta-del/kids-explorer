'use strict';
/* The kinds of Spot it and Challenge that need more than one button. Loaded before engine.js, which calls them from vDo().
   Each one gets {s: the stop, t: the step from content.js, u: what has been done on this screen, id: the name of its spoken line}
   and gives back {say, ids, mid, act, pose, ...}: the words, the lines to play, what goes under the words, and the main button.
   Extra spoken lines sit in t.lines (key: words). Their recording is audio/<id>-<key>.mp3. */
const slider_=(v,o)=>`<div class="gs"><output id="gv">${v}${o.unit?' '+esc(o.unit):''}</output><div class="gsr"><button class="rb" data-a="gstep" data-k="-1" aria-label="Less">−</button><input type="range" id="gr" min="${o.min}" max="${o.max}" step="${o.step||1}" value="${v}" data-u="${esc(o.unit||'')}" aria-label="Your number"><button class="rb" data-a="gstep" data-k="1" aria-label="More">+</button></div></div>`;
const say_=(id,t,k)=>({say:t.lines[k],ids:[id+'-'+k]});
const BELL='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6c2.2 0 4 1.8 4 4v1.6c8.6 1.9 14 9.2 14 18.4v9.5c0 3.4 1.6 6.6 4.4 8.6l1.6 1.2V52H8v-2.7l1.6-1.2c2.8-2 4.4-5.2 4.4-8.6V30c0-9.2 5.4-16.5 14-18.4V10c0-2.2 1.8-4 4-4z" fill="currentColor"/><circle cx="32" cy="56" r="5" fill="currentColor"/><path d="M20 30c0-6 3.5-10.5 8-12" stroke="#fff6" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
const GAME={
  // tap + for every one you find, while standing still
  count:({t,u})=>({mid:`<div class="cnt"><button class="rb" data-a="cadd" data-k="-1" aria-label="One less">−</button><output id="cn" aria-live="polite">${u.n||0}</output><button class="rb plus" data-a="cadd" data-k="1" aria-label="One more">+</button></div>`,act:big(esc(t.btn),'cdone',u.n?'':'disabled')}),
  // count in your head while walking, then tap the number once
  num:({t,u,id})=>({...(u.lo?say_(id,t,u.lo):{}),ids:u.lo?[id+'-'+u.lo]:t.lines.ask?[id,id+'-ask']:[id],say:u.lo?t.lines[u.lo]:t.say+(t.lines.ask?' '+t.lines.ask:''),pose:u.lo?'encourage':0,mid:`<p class="qh">${esc(t.head)}</p><div class="nums">${Array.from({length:t.max},(_,i)=>`<button data-a="num" data-k="${i+1}">${i+1}</button>`).join('')}</div>`,act:''}),
  // guess a length, walk it, then put in what you counted
  pace:({t,u})=>u.g==null?{mid:slider_(u.v??t.start,t),act:big("That's my guess!",'pguess')}:{say:t.walk,ids:[],mid:`<p class="note">Your guess: <b>${u.g}</b> ${esc(t.unit)}</p>${slider_(u.v??u.g,t)}`,act:big("That's what I counted!",'pdone')},
  // guess a number, and hear how close it was
  slide:({t,u})=>({mid:slider_(u.v??t.start,t),act:big("That's my guess!",'sdone')}),
  // two challenges to choose from: the usual one, or a recording of the child's own voice
  choice:({t,u,id,s})=>{if(!u.ch)return {mid:`<div class="opts">${t.opts.map(([k,e,x])=>`<button class="o" data-a="choose" data-k="${k}"><i>${e}</i>${esc(x)}</button>`).join('')}</div>`,act:''};
    if(u.ch==='find')return {...say_(id,t,'find'),act:big(esc(t.btn),'next'),hint:1};
    if(u.err)return {...say_(id,t,'nomic'),pose:'encourage',act:big(esc(t.opts[0][2]),'choose','data-k="find"')};
    if(u.on)return {say:t.lines.rec,ids:[],mid:'<div class="recd"><button class="rec on" data-a="recstop" aria-label="Stop"><i></i></button><p>I\'m listening… tap to stop</p></div>',act:''};
    if(u.has)return {...say_(id,t,'recdone'),pose:'celebrate',mid:'<div class="recd" id="recp"></div>',act:big('Next','nextskip')+`<div class="two">${lnk('Record it again','recgo')}</div>`};
    return {...say_(id,t,'rec'),mid:'<div class="recd"><button class="rec" data-a="recgo" aria-label="Start recording"><i></i></button><p>Tap to record</p></div>',act:`<div class="two">${lnk('Choose the other challenge','choose','data-k=""')}</div>`};},
  // grown-up covers ears, the guide tells a secret, the child teaches it
  secret:({t,u,id})=>u.e?{...say_(id,t,'secret'),pose:'talk',act:big(esc(t.btn),'next')}:{act:big(esc(t.ready),'ears')},
  // guess yes or no, try it with your body, tap what happened
  guesstry:({t,u,id})=>u.g==null?{mid:`<div class="opts">${t.guess.map(([e,x],k)=>`<button class="o" data-a="gguess" data-k="${k}"><i>${e}</i>${esc(x)}</button>`).join('')}</div>`,act:''}
    :{...say_(id,t,'try'),mid:`<p class="note">Your guess: <b>${esc(t.guess[u.g][1])}</b></p><div class="opts">${t.res.map(([e,x,k])=>`<button class="o" data-a="res" data-k="${k}"><i>${e}</i>${esc(x)}</button>`).join('')}</div>`,act:''},
  // the grown-up carries the phone for a while
  climb:({t})=>({nosay:1,ids:[],mid:`<div class="card d" style="background:var(--terra)"><small class="kick">For the grown-up</small><p style="font-size:20px;font-weight:700;margin:4px 0">${esc(t.grown)}</p></div>`,act:big(esc(t.btn),'next')}),
  // find the bells, then copy tunes on two bells
  bells:({t,u,id})=>{if(!u.f)return {act:big(esc(t.btn),'bfound')};const r=Math.min(u.rd||0,t.tunes.length-1);
    return {...say_(id,t,'game'),nocard:1,mid:`<div class="bells"><div class="brs" aria-label="Tune ${r+1} of ${t.tunes.length}">${t.tunes.map((x,i)=>`<i class="${i<r?'done':i===r?'on':''}">${i<r?'✓':x.length}</i>`).join('')}</div><div class="brow"><button class="bell bb" data-a="bell" data-k="0" aria-label="Big bell">${BELL}<b>DONG</b></button><button class="bell bs" data-a="bell" data-k="1" aria-label="Little bell">${BELL}<b>ding</b></button></div><p id="bsay" aria-live="polite">${T.bellsay}</p></div>`,act:big('🎵 Play the tune','btune')};},
  // follow a faint pattern with a finger; or draw on one half while the other half copies
  trace:({t})=>({mid:'<canvas class="dr" id="cv" width="800" height="800" aria-label="Trace the pattern with your finger"></canvas>',act:big(esc(t.btn),'star','disabled')+`<div class="two">${lnk('Start again','wipe')}</div>`,after:()=>trace(t.pat)}),
  mirror:({t})=>({mid:'<canvas class="dr" id="cv" width="800" height="800" aria-label="Mirror drawing: draw on one half"></canvas>',act:big(esc(t.btn),'star')+`<div class="two">${lnk('Start again','wipe')}</div>`,after:()=>mirror()}),
  // the photo starts upside down
  flip:({t,u})=>({cls:u.fl?'':'upside',act:u.fl?big(esc(t.btn),'next'):big('🔄 Turn the photo','flip')})
};
/* what the buttons do */
const again_=()=>{save();const m=$('.main'),y=m?m.scrollTop:0;AUTO=[];render();const n=$('.main');if(n)n.scrollTop=y;play(AUTO);};
const top_=()=>{save();AUTO=[];render();play(AUTO);};
const step_=()=>{const s=stop(),p=parts(s)[S.ph];return p==='spot'?s.spot:s.steps[+p.slice(1)];};
const val_=()=>+$('#gr').value;
const GACT={
  cadd(b){const n=S.ui.n=Math.max(0,Math.min(99,(S.ui.n||0)+ +b.dataset.k));save();ding([n?500+Math.min(n,20)*18:300]);$('#cn').textContent=n;$('.act .big').disabled=!n;},
  cdone(){const t=step_(),n=S.ui.n||0;if(t.target==null)return nextPart();S.ui.r=n===t.target?'right':n<t.target?'low':'high';top_();},
  num(b){const t=step_(),u=S.ui,n=+b.dataset.k,k=n===t.target?'right':n<t.target?'low':'high';ding(k==='right'?[660,880]:[300,240]);if(k==='right'||!t.retry){u.r=k;return top_();}u.tr=(u.tr||0)+1;if(u.tr>t.retry)u.r='tell';else u.lo=k;top_();},
  gstep(b){const r=$('#gr');r.value=+r.value+ +b.dataset.k*(+r.step||1);r.dispatchEvent(new Event('input',{bubbles:true}));},
  pguess(){S.ui.g=val_();S.ui.v=null;ding([660]);top_();},
  pdone(){const u=S.ui,n=val_(),d=n-u.g;u.v=n;u.r=Math.abs(d)<=Math.max(5,u.g*.12)?'close':d>0?'longer':'shorter';u.nt=`Your guess: ${u.g}. You counted: ${n}.`;top_();},
  sdone(){const t=step_(),u=S.ui,v=val_();u.v=v;u.r=Math.abs(v-t.answer)<=t.near?'close':v<t.answer?'older':'younger';u.nt=`Your guess: ${v} ${t.unit}.`;top_();},
  choose(b){const u=S.ui;S.ui={ch:b.dataset.k,...(u.miss?{miss:0}:{})};top_();},
  ears(){S.ui.e=1;top_();},gguess(b){S.ui.g=+b.dataset.k;ding([660]);top_();},res(b){S.ui.r=b.dataset.k;ding([660,880]);top_();},
  flip(){S.ui.fl=1;save();ding([523,784]);const c=$('.pc');c.classList.remove('upside');const t=step_();$('.act .big').outerHTML=big(esc(t.btn),'next');},
  nextskip(){nextPart(null,1);},
  /* the child's own voice, kept on this phone only */
  async recgo(){hush();S.ui.has=0;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true});REC=new MediaRecorder(st);}catch(e){if(st)st.getTracks().forEach(t=>t.stop());S.ui.err=1;return top_();}
    const id=S.cur,C=[];REC.ondataavailable=e=>{if(e.data&&e.data.size)C.push(e.data);};REC.onstop=async()=>{st.getTracks().forEach(t=>t.stop());const b=new Blob(C,{type:REC&&REC.mimeType||'audio/webm'});REC=null;clearTimeout(RECT);if(!b.size)return;await put('rec-'+id,b);if(S.cur===id&&S.v==='stop'&&S.ui.on){S.ui.on=0;S.ui.has=1;top_();}};
    REC.start();S.ui.on=1;AUTO=[];render();RECT=setTimeout(()=>GACT.recstop(),30000);},
  recstop(){try{if(REC&&REC.state==='recording')REC.stop();}catch(e){}},
  /* the bell ringer: a big bell and a little bell, made here without sound files */
  bfound(){S.ui.f=1;top_();},
  btune(){hush();bellTune();},
  bell(b){const k=+b.dataset.k,u=S.ui,t=step_();bellHit(k);if(!BR.ready)return;const tune=t.tunes[u.rd||0];BR.inp.push(k);const i=BR.inp.length-1;
    if(BR.inp[i]!==tune[i]){BR.ready=0;BR.miss++;if(BR.miss>1)return void bellLater(bellNext,700);$('#bsay').textContent=t.lines.again;return void bellLater(()=>bellSay('again',bellTune),600);}
    if(BR.inp.length===tune.length){BR.ready=0;bellLater(bellNext,700);}}
};
let REC=null,RECT=0;
document.addEventListener('input',e=>{const r=e.target;if(r.id!=='gr')return;S.ui.v=+r.value;$('#gv').textContent=r.value+(r.dataset.u?' '+r.dataset.u:'');});
const BR={ready:0,inp:[],miss:0,T:[]};
const bellLater=(f,ms)=>BR.T.push(setTimeout(()=>{if($('.bells'))f();},ms));
function bellStop(){BR.T.forEach(clearTimeout);BR.T=[];BR.ready=0;}
function bellSound(b){snd(()=>{const t=AC.currentTime+.01,f0=b?660:196,len=b?1.4:2.6;[[.5,.35],[1,1],[1.19,.45],[1.5,.3],[2,.5],[2.5,.18],[3,.12]].forEach(([r,a])=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f0*r;o.connect(g);g.connect(AC.destination);const v=.22*a*(b?.8:1),d=len/(r>1?r*.8:1);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.05);});});}
function bellHit(k){bellSound(k);const e=document.querySelector(`.bell[data-k="${k}"]`);if(e){e.classList.remove('rung');void e.offsetWidth;e.classList.add('rung');}}
function bellTune(){bellStop();const t=step_(),tune=t.tunes[S.ui.rd||0],B=document.querySelectorAll('.bell');BR.inp=[];$('#bsay').textContent='Listen…';B.forEach(x=>{x.disabled=true;});
  tune.forEach((b,i)=>bellLater(()=>bellHit(b),300+i*750));bellLater(()=>{BR.ready=1;B.forEach(x=>{x.disabled=false;});$('#bsay').textContent='Your turn! Copy the tune.';},300+tune.length*750+250);}
// says a line, then carries on when it is over
function bellSay(k,f){const s=stop(),id=`${s.id}-${parts(s)[S.ph]==='spot'?'spot':'c'+(+parts(s)[S.ph].slice(1)+1)}-${k}`;play([id]);bellLater(f,(S.voice?(AUDIO.get(id)||LINES[id].length/11)*1000:0)+700);}
function bellNext(){const t=step_(),u=S.ui;u.rd=(u.rd||0)+1;BR.miss=0;if(u.rd>=t.tunes.length){bellStop();u.r='right';u.rd=0;ding([659,784,988]);return top_();}
  save();document.querySelectorAll('.brs i').forEach((x,i)=>{x.className=i<u.rd?'done':i===u.rd?'on':'';x.textContent=i<u.rd?'✓':t.tunes[i].length;});$('#bsay').textContent=t.lines.next;bellSay('next',bellTune);}
/* tracing a net of diamonds, or zigzags: it lights up where the finger goes; most of it is enough */
function trace(pat){const c=$('#cv'),x=c.getContext('2d'),W=800,P=60,U=(W-2*P)/6,V=(W-2*P)/4,at=(u,v)=>[P+u*U,P+v*V],G=[];
  if(pat==='zigzag'){for(const v of [.5,2,3.5])for(let u=0;u<6;u++)G.push([at(u,v+(u%2?.5:-.5)),at(u+1,v+(u%2?-.5:.5))]);}
  else{for(const s of [2,4,6,8]){const a=Math.max(0,s-6),b=Math.min(4,s);G.push([at(s-a,a),at(s-b,b)]);}for(const q of [-2,0,2,4]){const a=Math.max(0,-q),b=Math.min(4,6-q);G.push([at(q+a,a),at(q+b,b)]);}}
  let D=[],got=0,l=null;const base=()=>{D=[];got=0;x.fillStyle='#fffaf0';x.fillRect(0,0,W,W);x.lineCap='round';x.setLineDash([14,18]);x.strokeStyle='#cdb98f';x.lineWidth=11;G.forEach(([a,b])=>{x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/18);for(let i=0;i<=n;i++)D.push({x:a[0]+(b[0]-a[0])*i/n,y:a[1]+(b[1]-a[1])*i/n});});x.setLineDash([]);const k=$('.act .big');if(k)k.disabled=true;};base();c._base=base;
  const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*W/r.height];};
  const go_=e=>{if(!l)return;const q=pt(e);x.strokeStyle='#f0b43c99';x.lineWidth=24;x.beginPath();x.moveTo(...l);x.lineTo(...q);x.stroke();l=q;D.forEach(p=>{if(!p.on&&Math.hypot(p.x-q[0],p.y-q[1])<36){p.on=1;got++;x.fillStyle='#1d6f6a';x.beginPath();x.arc(p.x,p.y,12,0,7);x.fill();}});if(got>=D.length*.5){const k=$('.act .big');if(k&&k.disabled){k.disabled=false;ding([659,784]);}}};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}l=pt(e);go_(e);};c.onpointermove=go_;c.onpointerup=c.onpointercancel=()=>{l=null;};}
function mirror(){const c=$('#cv'),x=c.getContext('2d'),W=800,C=T.col;let p=null,n=0;
  const base=()=>{x.fillStyle='#fffaf0';x.fillRect(0,0,W,W);x.fillStyle='#2f80b522';x.fillRect(0,W/2,W,W/2);x.strokeStyle='#2f80b5';x.lineWidth=6;x.setLineDash([20,16]);x.beginPath();x.moveTo(0,W/2);x.lineTo(W,W/2);x.stroke();x.setLineDash([]);};base();c._base=base;x.lineCap=x.lineJoin='round';
  const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*W/r.height];};
  const seg=(a,b)=>{x.strokeStyle=C[n%C.length];x.lineWidth=18;for(const f of [y=>y,y=>W-y]){x.globalAlpha=f(0)?.55:1;x.beginPath();x.moveTo(a[0],f(a[1]));x.lineTo(b[0],f(b[1]));x.stroke();}x.globalAlpha=1;};
  c.onpointerdown=e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(_){}p=at(e);seg(p,[p[0]+.1,p[1]]);};c.onpointermove=e=>{if(!p)return;const q=at(e);seg(p,q);p=q;};c.onpointerup=c.onpointercancel=()=>{if(p)n++;p=null;};}
