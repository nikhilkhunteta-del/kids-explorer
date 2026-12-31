'use strict';
/* Shared by the front page and every trail: what all trails remember together, the "How it works" page, and the parents' feedback form.
   Change these words here and they change everywhere. */
const APP={
  KEY:'kids-explorer-v1',
  get(){try{return JSON.parse(localStorage.getItem(this.KEY)||'{}')||{};}catch(e){return {};}},
  set(x){try{localStorage.setItem(this.KEY,JSON.stringify(Object.assign(this.get(),x)));}catch(e){}},
  /* ---------- for grown-ups: how it works. Six steps with real screens (engine/how/1.webp to 6.webp): on the front page, and once before the first trail for anyone who comes straight to a trail ---------- */
  HOW:['We help you find the place','A guide tells the story','They play, and you join in','They take a photo','Phone back to you, walk on','They win a certificate and a photo collage to share'],
  how(){return `<div class="howto"><div class="scr" aria-hidden="true">${this.HOW.map((t,i)=>`<img src="../engine/how/${i+1}.webp" alt="" class="${i?'':'on'}">`).join('')}</div><div class="sts">${this.HOW.map((t,i)=>`<button type="button" class="${i?'':'on'}" data-how="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div></div>`;},
  step(h,n){h.querySelectorAll('.scr img').forEach((e,i)=>e.classList.toggle('on',i===n));h.querySelectorAll('.sts button').forEach((e,i)=>{e.classList.toggle('on',i===n);e.setAttribute('aria-pressed',i===n);});},
  guide(){const c=(i,b,s)=>`<div class="gc"><i>${i}</i><div><b>${b}</b>${s}</div></div>`;return `<div><small class="kick">For grown-ups</small><h1>How it works</h1></div>${this.how()}
    <details class="card"><summary>Tips for the day</summary><p><b>Need help?</b> Tap “Grown-ups” at the top: where the stop is, the answers, the real history, voice on or off.</p><p><b>Between stops</b> let the phone go to sleep. It carries on where you left off.</p><p><b>Tired?</b> Skip a stop, or stop early and carry on another day. The stamps are kept.</p><p><b>Private:</b> photos, stamps and your location stay on this phone.</p></details>
    <details class="card"><summary>Lock the phone to this app</summary>${this.lock()}</details>`;},
  /* how to keep a child inside the app: a setting of the phone, a page can't switch it on */
  ios:()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1),
  lock(){const a=`<p><b>iPhone: Guided Access</b></p><ol><li>Just once: open Settings, Accessibility, Guided Access, and turn it on.</li><li>Come back here. Press the side button 3 times (older phones: the Home button), then tap Start.</li><li>To unlock: press it 3 times again, type your code, then tap End.</li></ol>`,
    b=`<p><b>Android: App pinning</b></p><ol><li>Just once: open Settings, search for “pin”, and turn on App pinning (Samsung: Pin app).</li><li>Come back here. Open your recent apps, tap the small icon above this page, then tap Pin.</li><li>To unlock: swipe up from the bottom and hold. With 3 buttons: hold Back and Recent apps together.</li></ol>`;
    return this.ios()?a:/Android/.test(navigator.userAgent)?b:a+b;},
  /* ---------- one minute of questions for the grown-up ---------- */
  Q:[['age','How old is your child?',['4 or under','5','6','7','8','9 or over']],['liked','Did they enjoy it?',['Loved it','It was OK','Not really']],['stuck','Did you get stuck or lost?',['No','A little','Yes']],['again','Would you do another one?',['Yes','Maybe','No']]],
  form(stops,a){const e=t=>String(t||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=([k,q,o])=>`<fieldset class="fq"><legend>${q}</legend><div>${o.map(x=>`<button type="button" class="${a[k]===x?'on':''}" data-a="fb" data-q="${k}" data-k="${e(x)}" aria-pressed="${a[k]===x}">${e(x)}</button>`).join('')}</div></fieldset>`,
    box=(k,q,p)=>`<label class="fq"><b>${q}</b><textarea data-fb="${k}" rows="2" placeholder="${p}">${e(a[k])}</textarea></label>`;
    return `<div><small class="kick">For grown-ups · one minute</small><h1>How did it go?</h1></div>${this.Q.map(pick).join('')}${stops.length?pick(['best','Which stop was the favourite?',stops]):''}${box('where','Where did you get stuck?','A stop, a word, a direction…')}${box('learned','What did your child tell you afterwards?','Something they remembered')}${box('change','What should we change?','Anything at all')}`;},
  text(trail,how,a){const L=[`How it went: ${trail} (${how})`];[...this.Q,['best','Favourite stop:'],['where','Stuck at:'],['learned','What they remembered:'],['change','To change:']].forEach(([k,q])=>{if(a[k])L.push(q+' '+a[k]);});return L.join('\n');},
  // opens the phone's share menu (WhatsApp, email…); if there isn't one, copies the text
  async send(t){try{if(navigator.share){await navigator.share({text:t});return 'Thank you!';}}catch(e){if(e.name==='AbortError')return 'Not sent. Tap the button to try again.';}
    try{await navigator.clipboard.writeText(t);return 'Copied! Paste it into a message to whoever gave you the link.';}catch(e){return 'Sorry, this phone can\'t share it. A screenshot works too.';}}
};
/* the six steps change by themselves until one is tapped (not with reduced motion) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(!b)return;const h=b.closest('.howto');h.dataset.held=1;APP.step(h,+b.dataset.how);});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{if(document.hidden)return;document.querySelectorAll('.howto:not([data-held])').forEach(h=>{const r=h.getBoundingClientRect();if(!r.height||r.bottom<60||r.top>innerHeight-60)return;const I=[...h.querySelectorAll('.scr img')];APP.step(h,(I.findIndex(i=>i.classList.contains('on'))+1)%I.length);});},2500);
