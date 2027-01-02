# polite Wikimedia client: one request at a time, always waits as long as the server asks
import json,time,subprocess,os,re,sys,urllib.parse
UA="KidsExplorer/1.0 (family web app; https://github.com/nikhilkhunteta-del/kids-explorer)"
def get(url,out,tries=40):
    for k in range(tries):
        r=subprocess.run(['curl','-sS','-L','-A',UA,'-D','/tmp/h'+str(os.getpid()),'-o',out,'-w','%{http_code}',url],capture_output=True,text=True)
        code=r.stdout.strip();h=open('/tmp/h'+str(os.getpid())).read()
        if code=='200':return True
        m=re.findall(r'(?i)retry-after: (\d+)',h);w=int(m[-1]) if m else 20
        print(code,'wait',w,url[-60:],flush=True)
        if code in('400','404','403'):return False
        time.sleep(w+2)
    return False
def search(key,q,n=24,tries=6):
    f=f'search/{key}.json'
    if os.path.exists(f):return
    p=dict(action='query',format='json',generator='search',gsrnamespace=6,gsrlimit=n,gsrsearch=q+' filetype:bitmap',prop='imageinfo|coordinates',colimit=50,iiprop='url|size|extmetadata|mime',iiurlwidth=960,iiextmetadatafilter='LicenseShortName|Artist|ImageDescription|DateTimeOriginal|Restrictions|Credit')
    if get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),f+'.t'):
        j=json.load(open(f+'.t'))
        if 'error' in j:
            print(key,'busy',flush=True);time.sleep(15);return search(key,q,n,tries-1) if tries>0 else None
        os.rename(f+'.t',f);print('ok',key,len(j.get('query',{}).get('pages',{})),flush=True)
    time.sleep(4)
