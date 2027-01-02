import asyncio,json
from playwright.async_api import async_playwright
U='http://localhost:8123/'
def dt(y,m,d,h=11):return f"(()=>{{const D=Date,T=new D({y},{m-1},{d},{h}).getTime();window.Date=class extends D{{constructor(...a){{a.length?super(...a):super(T)}}static now(){{return T}}}}}})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        async def new(t,init=None,ll=None,W=412,H=818):
            c=await b.new_context(viewport={'width':W,'height':H},service_workers='block',geolocation=ll and {'latitude':ll[0],'longitude':ll[1],'accuracy':15},permissions=['geolocation'] if ll else [])
            pg=await c.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(str(e)[:200]))
            if init:await pg.add_init_script(init)
            await pg.goto(U+t+'/index.html');await pg.wait_for_timeout(300);return pg
        prep="APP.set({how:1,lock:1,name:'Maya'});S.name='Maya';S.met=1;S.voice=false;save();"
        for t,d,ids in(('agra',(2027,1,8),['taj','wall','fort']),('agra',(2027,1,9),['taj']),('delhi',(2027,1,11),['lotus','red']),('delhi',(2027,1,12),['lotus'])):
            pg=await new(t,dt(*d));await pg.evaluate(prep)
            print('closing',t,d,await pg.evaluate('ids=>ids.map(i=>[i,JSON.stringify(room(find(i)))])',ids),'suggests',await pg.evaluate('suggest().id'),pg.er);await pg.context.close()
        # returning child
        pg=await new('delhi');a=await pg.evaluate("[KNOWN,SAY.welcome]");await pg.evaluate("localStorage.setItem('jalebi-delhi-v1',JSON.stringify({met:1}))")
        await pg.goto(U+'jaipur/index.html');await pg.wait_for_timeout(300);print('first time',a,'\nreturning',await pg.evaluate("[KNOWN,SAY.welcome,SAY.hello]"));await pg.evaluate("go('welcome',{ui:{}})");await pg.wait_for_timeout(100);print('button',await pg.inner_text('.act'));await pg.screenshot(path='shots/known.png');await pg.context.close()
        # quiet stops
        pg=await new('agra');await pg.evaluate(prep)
        for i in('taj','wall','fort'):
            await pg.evaluate(f"go('walk',{{cur:'{i}',ph:0,ui:{{}}}})");await pg.evaluate("go('check',{ui:{}})");await pg.wait_for_timeout(100);print('quiet',i,await pg.evaluate("[QUIET(),/Before you hand over/.test(document.querySelector('#app').innerText)]"))
        await pg.context.close()
        # where am I: near, wrong place, far
        for t,ll,i in(('agra',(27.1751,78.0421),'taj'),('agra',(27.1786,78.0234),'taj'),('jaipur',(26.9239,75.8267),'hawa'),('jaipur',(26.9855,75.8513),'hawa'),('delhi',(28.6562,77.2410),'red'),('delhi',(51.5,-.12),'red')):
            pg=await new(t,None,ll);await pg.evaluate(prep)
            await pg.evaluate("typeof askGPS==='function'&&askGPS()")
            await pg.evaluate(f"go('walk',{{cur:'{i}',ph:0,ui:{{}}}})");await pg.wait_for_timeout(900)
            g=pg.locator('[data-a=gps],[data-a=loc],[data-a=locate]')
            if await g.count():await g.first.click();await pg.wait_for_timeout(900)
            km=await pg.evaluate("typeof POS!=='undefined'&&POS.ll?dist(POS.ll,stop().ll):null")
            await pg.evaluate("go('check',{ui:{}})");await pg.wait_for_timeout(150)
            await pg.locator('#ck').click();await pg.wait_for_timeout(300)
            sh=await pg.locator('#sheet').inner_text() if await pg.locator('#sheet').count() else '-'
            print('place',t,ll,i,'metres',km,'| sheet:',sh[:170].replace('\n',' / '),pg.er);await pg.context.close()
        await b.close()
asyncio.run(main())
