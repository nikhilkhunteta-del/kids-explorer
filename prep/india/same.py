import asyncio,sys,hashlib,re,difflib
from playwright.async_api import async_playwright
TR=sys.argv[1].split(',')
INIT="""(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const D=Date,T=new D(2027,0,6,11,0,0).getTime();window.Date=class extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};})()"""
JS="""async()=>{const out={};const snap=t=>{out[t]=document.querySelector('#app').innerHTML+(document.querySelector('#sheet')||{innerHTML:''}).innerHTML};
const w=ms=>new Promise(r=>setTimeout(r,ms));
S.name='Maya';S.voice=false;APP.set({how:1,lock:1,name:'Maya'});save();
for(const v of ['home','hello','setup','bye','cert','book','album','quiz','tale','rest','help','grown','places']){try{go(v,{ui:{}});await w(20);snap(v)}catch(e){out[v]='ERR '+e.message}}
for(const pv of ['map','list']){S.pv=pv;try{go('map',{ui:{}});await w(60);snap('map-'+pv)}catch(e){out['map-'+pv]='ERR '+e.message}}
for(const id of ORDER){for(const v of ['walk','check','here','arrive']){try{go(v,{cur:id,ph:0,ui:{}});await w(15);snap(id+'-'+v)}catch(e){out[id+v]='ERR '+e.message}}
 let P=[];try{go('stop',{cur:id,ph:0,ui:{}});P=parts(stop())}catch(e){out[id]='ERR '+e.message}
 for(let i=0;i<P.length;i++){try{go('stop',{cur:id,ph:i,ui:{}});await w(15);snap(id+'-'+P[i])}catch(e){out[id+i]='ERR '+e.message}}
 const s=stop();try{out[id+'-room']=JSON.stringify(typeof room==='function'?room(s):0)}catch(e){}
 try{out[id+'-gm']=String(document.querySelectorAll('a[href*=google]').length)}catch(e){}}
return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for t in TR:
            R=[]
            for port in (8124,8123):
                c=await b.new_context(viewport={'width':412,'height':818},service_workers='block');pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:150]))
                await pg.add_init_script(INIT)
                await pg.goto(f'http://localhost:{port}/{t}/index.html');await pg.wait_for_timeout(300)
                o=await pg.evaluate(JS);R.append({k:v.replace(str(port),'PORT') for k,v in o.items()});await c.close();R.append(er)
            A,ea,B,eb=R;d=[k for k in A if A[k]!=B.get(k)]
            print(t,len(A),'screens; different:',len(d),d[:6],'| errors before/after',len(ea),len(eb),eb[:2],'| failed draws',sorted(set(v for v in B.values() if v.startswith('ERR')))[:3])
            for k in d[:2]:
                x=re.split(r'(?=<)',A[k]);y=re.split(r'(?=<)',B[k])
                print('   ',k,[l[:160] for l in difflib.unified_diff(x,y,lineterm='',n=0)][3:9])
        await b.close()
asyncio.run(main())
