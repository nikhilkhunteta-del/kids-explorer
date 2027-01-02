import asyncio,sys,json,os,re
from playwright.async_api import async_playwright
# plays trails start to finish at phone size. usage: play.py trail[,trail] WxH [shots]
TR=sys.argv[1].split(',');W,H=map(int,sys.argv[2].split('x'));SH=len(sys.argv)>3
OUT='/home/claude/work/shots';os.makedirs(OUT,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for tr in TR:
            c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,service_workers='block');pg=await c.new_page();errs=[];miss=set()
            pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
            pg.on('response',lambda r:miss.add(r.url.split('/',3)[3]) if r.status>=400 else None)
            await pg.goto(f'http://localhost:8123/{tr}/index.html');await pg.wait_for_timeout(300)
            n=0;bad=[];seen=set()
            async def shot(tag):
                nonlocal n
                n+=1;t=await pg.inner_text('#app');
                if re.search(r'undefined|NaN|\[object|null',t):bad.append((tag,re.findall(r'.{20}(?:undefined|NaN|\[object|null).{10}',t)[:2]))
                ov=await pg.evaluate('document.documentElement.scrollWidth-innerWidth+Math.max(0,...[...document.querySelectorAll(".main *")].map(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).position!=="absolute"&&!e.closest(".mslot,.pc,canvas")?r.right-innerWidth:0}))')
                if ov>2:bad.append((tag,'wider than the screen',ov))
                a=await pg.evaluate('(()=>{const x=document.querySelector(".act");if(!x)return 0;const r=x.getBoundingClientRect();return r.bottom-innerHeight})()')
                if a>1:bad.append((tag,'button below the screen',a))
                if SH:await pg.screenshot(path=f'{OUT}/{tr}-{W}-{n:03d}-{tag}.png')
            async def tap(sel):
                el=pg.locator(sel).first
                await el.click(timeout=4000);await pg.wait_for_timeout(120)
            await pg.evaluate("APP.set({how:1,lock:1,name:'Maya'});S.name='Maya';S.voice=false;save();go('setup',{ui:{p:0}})");await shot('setup')
            await tap('.act .big');await shot('setup2')
            await pg.evaluate("go('map',{ui:{}})");await shot('map');await pg.evaluate("S.pv='list';go('map',{ui:{}});again()");await shot('list');await pg.evaluate("S.pv='map'")
            O=await pg.evaluate('ORDER')
            for k,sid in enumerate(O):
                await pg.evaluate(f"go('walk',{{cur:'{sid}',ph:0,ui:{{}}}})");await shot(f'{sid}-walk')
                await tap('.act .big');await shot(f'{sid}-check')
                await tap('#ck')
                if await pg.locator('#sheet').count():await pg.evaluate("ACT.herenow()");await pg.wait_for_timeout(100)
                for _ in range(40):
                    v=await pg.evaluate('S.v+"|"+(S.v==="stop"?parts(stop())[S.ph]:"")');key=sid+'-'+v.replace('|','-')
                    await shot(key)
                    if v=='map|' or v.startswith('rest'):break
                    if v=='hello|':await pg.fill('#nm','Maya')
                    if v=='stop|q':
                        await pg.locator('.qa button').nth([i for i,o in enumerate(await pg.evaluate('stop().q.opts')) if not o[2]][0]).click();await pg.wait_for_timeout(80);await shot(key+'-wrong')
                        await pg.locator('.qa button').nth([i for i,o in enumerate(await pg.evaluate('stop().q.opts')) if o[2]][0]).click();await pg.wait_for_timeout(80)
                    if v=='stop|spot' and await pg.evaluate('stop().spot.k==="pick"'):
                        await pg.locator('.opts .o').nth(k%5).click();await pg.wait_for_timeout(500);continue
                    if v=='stop|spot' and await pg.locator('#clue button').count():await tap('#clue button');await shot(key+'-clue')
                    if v=='stop|photo':await pg.evaluate("ACT.finish()");await pg.wait_for_timeout(120);continue
                    await tap('.act .big')
            st=await pg.evaluate('[nDone(),S.stars,S.v]')
            await pg.evaluate("go('map',{ui:{}})");await shot('map-end')
            await pg.evaluate("go('cert',{ui:{}})");await pg.wait_for_timeout(700);await shot('cert')
            await pg.evaluate("go('book',{ui:{}})");await shot('book');await pg.evaluate("go('album',{ui:{}})");await pg.wait_for_timeout(200);await shot('album')
            await pg.evaluate("go('tale',{ui:{re:1}})");await shot('retell');await pg.evaluate("go('quiz',{ui:{}})");await shot('quiz');await pg.evaluate("go('bye',{ui:{}})");await shot('bye')
            print(tr,f'{W}x{H}',n,'screens, done/stars/view',st,'| errors',errs[:3],'| problems',bad[:8],'| missing',len(miss),sorted(miss)[:6]);await c.close()
        await b.close()
asyncio.run(main())
