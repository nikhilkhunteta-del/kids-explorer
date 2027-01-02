# Makes the files that let each page work with no signal. Run after any change:  python3 build.py
# Pages built here: start/ (front page) and one folder per trail. They share engine/.
# Seville and the Alcázar (index.html in the main folder) still have their own sw.js and assets.json: this doesn't touch them.
import os,re,json,hashlib,subprocess
R=os.path.dirname(os.path.abspath(__file__))
def walk(d):return sorted(os.path.relpath(os.path.join(a,f),R+'/'+d) for a,_,fs in os.walk(R+'/'+d) for f in fs if f not in('sw.js','assets.json') and not f.startswith('.'))
ENGINE=['../engine/'+f for f in walk('engine')]
sec=lambda f:round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout),1)
json.dump({"id":"../start/","name":"Kids Explorer","short_name":"Kids Explorer","start_url":"./","scope":"../","display":"standalone","orientation":"portrait","background_color":"#16305c","theme_color":"#16305c",
 "icons":[{"src":f"icon-{z}.png","sizes":f"{z}x{z}","type":"image/png"} for z in(192,512)]},open(R+'/start/manifest.webmanifest','w'),indent=1)
SW=open(R+'/engine/sw-template.txt').read()
for d,pre in(('british-museum','crumb-'),('natural-history','crumbnhm-'),('big-sights','crumbsights-'),('tower-of-london','crumbtower-'),('paris','truffle-'),('louvre','trufflelouvre-'),('edinburgh','tattie-'),('barcelona','ploma-'),('delhi','jalebidelhi-'),('agra','jalebiagra-'),('jaipur','jalebijaipur-'),('marrakesh','mishmish-'),('seville','seville-'),('alcazar','alcazar-'),('alhambra','alhambra-'),('start','front-')):
    if not os.path.isdir(R+'/'+d):continue
    p=R+'/'+d
    if d!='start':
        au=sorted(f[:-4] for f in os.listdir(p+'/audio') if f.endswith('.mp3')) if os.path.isdir(p+'/audio') else []
        open(p+'/audio.js','w').write('// every recorded clip and its length in seconds (made by build.py)\nconst AUDIO=new Map('+json.dumps([[i,sec(p+'/audio/'+i+'.mp3')] for i in au])+');\n')
    files=walk(d)+[f for f in ENGINE if not f.endswith('sw-template.txt')]
    if d=='start':
        t=open(p+'/trails.js').read();files=[f for f in files if not f.startswith('../engine/') or f.endswith(('common.js','how.css','.woff2')) or f.startswith('../engine/how/')]
        files+=sorted(set(re.findall(r"'(\.\./[^'#]+\.(?:jpg|webp|mp3))'",t)))
    h={}
    for f in files:
        q=os.path.normpath(p+'/'+f);assert os.path.exists(q),('missing',f);h[f]=hashlib.sha256(open(q,'rb').read()).hexdigest()[:16]
    h['./']=h['index.html'];cache=pre+hashlib.sha256(json.dumps(h,sort_keys=True).encode()).hexdigest()[:10]
    json.dump({'cache':cache,'files':['./']+files,'hash':h},open(p+'/assets.json','w'))
    open(p+'/sw.js','w').write(SW.replace('@@PRE@@',pre).replace('@@CACHE@@',cache))
    print(d,len(files),'files',cache)
