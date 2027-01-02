import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for t in('delhi','agra','jaipur','barcelona'):
            c=await b.new_context(viewport={'width':412,'height':818});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:100]))
            await pg.goto(f'http://localhost:8123/{t}/index.html');await pg.wait_for_timeout(5000)
            n=await pg.evaluate("caches.keys().then(async k=>{let o={};for(const x of k)o[x]=(await(await caches.open(x)).keys()).length;return o})")
            await c.set_offline(True);await pg.reload();await pg.wait_for_timeout(800)
            print(t,n,'no signal:',(await pg.inner_text('#app'))[:60].replace('\n',' / '),er);
            await pg.evaluate("S.met=1;S.name='Maya';S.voice=false;go('map',{ui:{}})");await pg.wait_for_timeout(300);print('   map without signal:',(await pg.inner_text('#app'))[:110].replace('\n',' / '));await c.close()
        # the page with all the places
        for w,h in((412,818),(360,640)):
            c=await b.new_context(viewport={'width':w,'height':h},service_workers='block');pg=await c.new_page();await pg.goto('http://localhost:8123/start/');await pg.wait_for_timeout(500)
            print('start',w,await pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>/delhi|agra|jaipur/.test(h))"),'overflow',await pg.evaluate('document.documentElement.scrollWidth-innerWidth'));await pg.screenshot(path=f'shots/start{w}.png',full_page=True);await c.close()
        await b.close()
asyncio.run(main())
