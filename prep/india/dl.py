from wm import *
import glob
# downloads the 960 px version of each wanted photo, one at a time, from Wikimedia's main file address
def index():
  try:
    return index_()
  except Exception as e:
    time.sleep(3);return index_()
def index_():
    D={}
    for f in glob.glob('search/*.json'):
        for p in json.load(open(f)).get('query',{}).get('pages',{}).values():
            if 'imageinfo' in p:D[p['title'][5:]]=p['imageinfo'][0]
    return D
idle=0;turn=0
while idle<240:
    D=index();todo=[]
    for l in open('want.txt'):
        if '|' not in l:continue
        k,t=l.strip().split('|',1)
        if os.path.exists(f'raw/{k}.jpg') or os.path.exists(f'raw/{k}.no'):continue
        m=[x for x in D if x==t or x.startswith(t)]
        if m:todo.append((k,m[0]))
    if not todo:idle+=1;time.sleep(15);continue
    idle=0;k,t=todo[turn%min(len(todo),12)];turn+=1;i=D[t]
    u=i.get('thumburl','').split('?')[0].replace('thumb.wikimedia.org','upload.wikimedia.org') if i['width']>960 else i['url'].split('?')[0]
    if get(u,f'raw/{k}.t',1):
        os.rename(f'raw/{k}.t',f'raw/{k}.jpg');json.dump({'title':t,'lic':i['extmetadata'].get('LicenseShortName',{}).get('value'),'by':i['extmetadata'].get('Artist',{}).get('value')},open(f'raw/{k}.json','w'));print('got',k,flush=True)
    else:time.sleep(75)
    time.sleep(3)
