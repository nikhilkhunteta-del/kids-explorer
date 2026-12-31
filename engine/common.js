'use strict';
/* Shared by the front page and every trail: what all trails remember together, the "How it works" page, and the parents' feedback form.
   Change these words here and they change everywhere. */
const APP={
  KEY:'kids-explorer-v1',
  get(){try{return JSON.parse(localStorage.getItem(this.KEY)||'{}')||{};}catch(e){return {};}},
  set(x){try{localStorage.setItem(this.KEY,JSON.stringify(Object.assign(this.get(),x)));}catch(e){}},
  /* ---------- for grown-ups: how it works (shown once, before the first trail) ---------- */
  guide(){const c=(i,b,s)=>`<div class="gc"><i>${i}</i><div><b>${b}</b>${s}</div></div>`;return `<div><small class="kick">For grown-ups</small><h1>How it works</h1></div>
    <ol class="gol"><li>A friendly guide leads your child from stop to stop</li><li>At each stop there's a story, something to spot, a challenge and a photo</li><li>Stories can't be skipped the first time, so your child really listens</li><li>Between stops, you carry the phone and find the way. Your child looks around, not at the screen</li><li>Stamps win a certificate. Skip a stop if you like, or stop early and carry on another day</li></ol>
    <h3>Set up your phone once</h3>${c('🔒','Pin the screen','So your child can\'t open other apps. iPhone: Settings, Accessibility, Guided Access. Android: Settings, Security, Screen pinning (or App pinning).')}${c('💤','Let the phone lock between stops','It carries on where you left off.')}
    <h3>Need help on the way?</h3>${c('🙋','Tap “Grown-ups” at the top','Where the stop is, the answers, the real history, skip, voice on or off.')}${c('🔐','Private','Photos, stamps and your location stay on this phone.')}`;},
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
