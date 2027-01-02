'use strict';
/* The scrapbook. Each page is drawn once on a canvas (900 by 1200 units), and that picture is what the child sees, shares and prints.
   The child's photos are kept in this phone's own storage (IndexedDB) and never sent anywhere. */
const PW=900,PH=1200,SC=1.2;
const DB=new Promise((ok,no)=>{try{const r=indexedDB.open('kids-8-12-book',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);}catch(e){no(e);}});DB.catch(()=>{});
const MEM={}; // also kept here, in case the phone refuses to store pictures (private browsing)
const put=async(k,b)=>{MEM[k]=b;try{const d=await DB;await new Promise((ok,no)=>{const t=d.transaction('p','readwrite');b?t.objectStore('p').put(b,k):t.objectStore('p').delete(k);t.oncomplete=ok;t.onerror=()=>no(t.error);});}catch(e){}};
const get=async k=>{if(k in MEM)return MEM[k];try{const d=await DB;return MEM[k]=await new Promise(ok=>{const q=d.transaction('p').objectStore('p').get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null);});}catch(e){return null;}};
const wipe=async()=>{for(const k in MEM)delete MEM[k];try{(await DB).transaction('p','readwrite').objectStore('p').clear();}catch(e){}};
const img=src=>new Promise((ok,no)=>{const i=new Image(),u=typeof src==='string'?src:URL.createObjectURL(src);i.onload=()=>{ok(i);if(u!==src)setTimeout(()=>URL.revokeObjectURL(u),4000);};i.onerror=()=>no(new Error('picture'));i.src=u;});
const blob=(c,t='image/jpeg',q=.88)=>new Promise(ok=>c.toBlob(ok,t,q));
/* a phone photo is big: keep a copy of 1400 px at most */
async function shrink(f){const i=await img(f),k=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return blob(c);}
const FONTS=()=>Promise.all([['400 60px Hand','Ab'],['500 30px B2','Ab'],['700 30px B2','Ab'],['400 60px Hi','𓄿']].map(f=>document.fonts.load(...f))).catch(()=>{});
/* drawing tools */
function sheet(){const c=document.createElement('canvas');c.width=PW*SC;c.height=PH*SC;const x=c.getContext('2d');x.scale(SC,SC);x.fillStyle='#16202e';x.fillRect(0,0,PW,PH);x.fillStyle='#ffffff0b';for(let j=4;j<PH;j+=9)for(let i=(j%2)*4;i<PW;i+=9)x.fillRect(i,j,1.3,1.3);x.textBaseline='alphabetic';return [c,x];}
const turn=(x,cx,cy,deg,f)=>{x.save();x.translate(cx,cy);x.rotate(deg*Math.PI/180);f();x.restore();};
const shadow=(x,on)=>{x.shadowColor=on?'#0008':'transparent';x.shadowBlur=on?24:0;x.shadowOffsetY=on?10:0;};
/* a photo with a white edge, in a box: its own shape, unless it is very tall or very wide */
function photo(x,i,bx,by,bw,bh,deg,lo=.72,hi=1.5){const a=Math.min(hi,Math.max(lo,i.naturalWidth/i.naturalHeight));let w=bw,h=w/a;if(h>bh){h=bh;w=h*a;}
  turn(x,bx+bw/2,by+bh/2,deg,()=>{shadow(x,1);x.fillStyle='#fff';x.fillRect(-w/2,-h/2,w,h);shadow(x,0);const p=13,iw=w-2*p,ih=h-2*p,k=Math.max(iw/i.naturalWidth,ih/i.naturalHeight),sw=iw/k,sh=ih/k;x.drawImage(i,(i.naturalWidth-sw)/2,(i.naturalHeight-sh)/2,sw,sh,-iw/2,-ih/2,iw,ih);});return [w,h];}
const tape=(x,cx,cy,deg)=>turn(x,cx,cy,deg,()=>{x.fillStyle='#ffd84dd9';x.fillRect(-75,-21,150,42);});
function squared(x,w,h){x.fillStyle='#fdfdfb';x.fillRect(-w/2,-h/2,w,h);x.strokeStyle='#bcd6ec';x.lineWidth=1.3;x.beginPath();for(let i=34;i<w;i+=34){x.moveTo(-w/2+i,-h/2);x.lineTo(-w/2+i,h/2);}for(let j=34;j<h;j+=34){x.moveTo(-w/2,-h/2+j);x.lineTo(w/2,-h/2+j);}x.stroke();}
function lines(x,t,w){const out=[];for(const para of String(t).split('\n')){let l='';for(let word of para.split(/\s+/)){while(x.measureText(word).width>w&&word.length>1){let n=word.length-1;while(n>1&&x.measureText(word.slice(0,n)).width>w)n--;if(l){out.push(l);l='';}out.push(word.slice(0,n));word=word.slice(n);}const m=l?l+' '+word:word;if(l&&x.measureText(m).width>w){out.push(l);l=word;}else l=m;}out.push(l);}return out;}
/* handwriting that always fits its box */
function hand(x,t,bx,by,bw,bh,max,col,o={}){if(!t)return 0;let s=max,l;for(;s>26;s-=3){x.font=`400 ${s}px Hand, cursive`;l=lines(x,t,bw);if(l.length*s*.9<=bh)break;}const H=l.length*s*.9,y=by+(o.mid?(bh-H)/2:0);turn(x,bx,y,o.deg||0,()=>{x.fillStyle=col;x.textAlign=o.mid==='c'?'center':'left';l.forEach((q,i)=>x.fillText(q,o.mid==='c'?bw/2:0,s*.68+i*s*.9));x.textAlign='left';});return H;}
function fact(x,name,t){x.font='500 31px B2, sans-serif';const l=lines(x,t,PW-120),y=PH-62-(l.length-1)*40;l.forEach((q,i)=>{x.fillStyle='#d5deea';x.fillText(q,60,y+i*40);});x.font='700 35px B2, sans-serif';x.fillStyle='#ffd84d';x.fillText(name,60,y-46);return y-46-50;}
const clean=t=>t.normalize('NFD').replace(/[^a-zA-Z]/g,'').toUpperCase().slice(0,12),sign=c=>c==='X'?'𓎡𓋴':(SIGNS.find(k=>k[0].includes(c))||['',''])[1],hiero=t=>[...clean(t)].map(sign).join('');
function ringed(x,cx,cy,w,h,t){let s=h*.5;x.font=`400 ${s}px Hi`;while(x.measureText(t).width>w-h*.7&&s>16){s-=3;x.font=`400 ${s}px Hi`;}x.strokeStyle='#1b2a6b';x.lineWidth=7;x.beginPath();x.roundRect?x.roundRect(cx-w/2,cy-h/2,w,h,h/2):x.rect(cx-w/2,cy-h/2,w,h);x.stroke();x.fillStyle='#1b2a6b';x.textAlign='center';x.fillText(t,cx,cy+s*.34);x.textAlign='left';}
/* ---------- the pages ---------- */
const DRAW={
 async cover(x,S){const k=S.cover||firstPhoto(S),b=k&&await get(k),nm=(S.name||'').trim();
  if(b){photo(x,await img(b),90,70,720,740,-1.6);tape(x,455,84,3);}else{turn(x,450,430,-1.6,()=>{shadow(x,1);squared(x,720,420);shadow(x,0);ringed(x,0,0,620,220,hiero(nm||'London'));});tape(x,455,222,3);}
  hand(x,'My London',90,880,760,150,186,'#fff');hand(x,nm?'by '+nm:'',96,1040,420,110,96,'#ffd84d');x.font='700 32px B2, sans-serif';x.fillStyle='#fff';x.textAlign='right';x.fillText(S.date||'',806,1118);x.textAlign='left';},
 async stop(x,S,s){const at=S.at[s.id]||{},bot=fact(x,s.name,s.fact),P=[];for(const k of at.pics||[]){const b=await get(k);if(b)P.push(await img(b));}const pb=s.paper&&at.paper&&await get(s.id+'-paper'),pi=pb?await img(pb):null,t=(at.title||'').trim();
  if(pi){const many=P.length>1,ph=Math.min(many?270:330,bot-560),pw=Math.min(700,ph*2.1);
   const py=bot-ph-16;
   if(P.length){const top=50,hh=py-top+40;
     if(P.length===1){photo(x,P[0],56,top,470,hh,-2);hand(x,t,570,top+30,290,hh-110,92,'#fff',{mid:1});}
     else{const H=t?hh-238:hh-70,n=P.length;photo(x,P[0],40,top,430,H,-2);P.slice(1).forEach((p,i)=>photo(x,p,n===2?490:520,top+(n===2?0:i*(H/2+4)),n===2?360:300,n===2?H:H/2-8,i?2:1.4));hand(x,t,60,py-176,790,150,92,'#fff',{mid:1});}
   }else hand(x,t||s.q,70,70,760,py-130,130,'#fff',{mid:1});
   const [w]=photo(x,pi,P.length===1?130:100,py,pw,ph,1.5,.8,2.2);tape(x,(P.length===1?130:100)+pw/2,py+2,-4);}
  else if(P.length===1){const [,h]=photo(x,P[0],50,50,800,t?bot-260:bot-90,1.2);hand(x,t,66,bot-180,780,176,112,'#fff',{mid:1,deg:-1});}
  else if(P.length){const hh=(t?bot-250:bot-80);const two=P.length===2;photo(x,P[0],40,56,two?450:500,hh,-1.6);P.slice(1).forEach((p,i)=>photo(x,p,two?506:560,60+i*(hh/2+6),two?354:300,two?hh:hh/2-16,i?-2:2));hand(x,t,66,bot-176,780,172,104,'#fff',{mid:1,deg:-1});}
  else hand(x,t||s.q,70,110,760,bot-180,150,'#fff',{mid:1});},
 async lie(x,S){hand(x,LIE.t,60,70,790,110,104,'#fff');x.font='700 33px B2, sans-serif';x.fillStyle='#fff';lines(x,`${(S.name||'').trim()||'I'} told the grown-ups three things about Nelson. One isn’t true.`,770).forEach((l,i)=>x.fillText(l,64,222+i*40));
  turn(x,450,520,-1,()=>{shadow(x,1);squared(x,780,360);shadow(x,0);LIE.l.forEach((l,i)=>hand(x,`${i+1}. ${l}`,-346,-128+i*100,700,70,66,'#1b2a6b'));});tape(x,450,342,2);
  (S.lie.who||[]).slice(0,3).forEach((w,i)=>hand(x,`${w.n}: ${w.ok?'got it':'fooled!'}`,66,742+i*86,770,80,82,w.ok?'#fff':'#ffd84d'));fact(x,'The answer',LIE.truth);}
};
const firstPhoto=S=>{for(const s of STOPS){const a=S.at[s.id];if(a&&a.pics&&a.pics.length)return a.pics[0];}return '';};
const allPhotos=S=>STOPS.flatMap(s=>(S.at[s.id]||{}).pics||[]);
/* pictures of the pages, made again only when something on them changed */
const MADE={};
async function pageOf(id,S){const key=JSON.stringify(id==='cover'?[S.name,S.date,S.cover,firstPhoto(S)]:id==='lie'?[S.name,S.lie]:[S.at[id]]);if(MADE[id]&&MADE[id].key===key)return MADE[id];await FONTS();const [c,x]=sheet(),s=STOPS.find(s=>s.id===id);await (s?DRAW.stop(x,S,s):DRAW[id](x,S));const b=await blob(c,'image/jpeg',.9);if(MADE[id])URL.revokeObjectURL(MADE[id].url);return MADE[id]={key,b,url:URL.createObjectURL(b)};}
/* a PDF with one picture per page */
async function pdf(list){const en=new TextEncoder(),parts=[],off=[];let n=0;const add=d=>{const b=typeof d==='string'?en.encode(d):d;parts.push(b);n+=b.length;},obj=(i,d)=>{off[i]=n;add(`${i} 0 obj\n`);for(const q of [].concat(d))add(q);add('\nendobj\n');};
  add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${list.length}/Kids[${list.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
  for(let i=0;i<list.length;i++){const k=3+i*3,j=new Uint8Array(await list[i].arrayBuffer()),s='q 450 0 0 600 0 0 cm /I Do Q';obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 450 600]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`);obj(k+1,[`<</Type/XObject/Subtype/Image/Width ${PW*SC}/Height ${PH*SC}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`,j,'\nendstream']);obj(k+2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`);}
  const at=n,c=3+list.length*3;add(`xref\n0 ${c}\n0000000000 65535 f \n`);for(let i=1;i<c;i++)add(String(off[i]).padStart(10,'0')+' 00000 n \n');add(`trailer\n<</Size ${c}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);return new Blob(parts,{type:'application/pdf'});}
