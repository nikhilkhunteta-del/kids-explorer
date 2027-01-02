# turns delhi.txt, agra.txt and jaipur.txt (words) + photos.json (chosen photos) into the trail folders
import re,json,os,sys,shutil
R='/home/claude/kids-explorer/';W='/home/claude/work/'
J=lambda x:json.dumps(x,ensure_ascii=False)
PH=json.load(open(W+'photos.json')) if os.path.exists(W+'photos.json') else {}
def load(c):
    S=[];cur=None
    for l in open(W+c+'.txt'):
        l=l.rstrip('\n')
        if not l.strip():continue
        if l[0]=='@':cur={'id':l[1:].strip()};S.append(cur);continue
        k,v=l.split(': ',1);assert k not in cur,(c,cur['id'],k);cur[k]=v.strip()
    return S
sp=lambda v:[x.strip() for x in v.split(' | ')]
def stop(c,s):
    P=PH.get(c,{}).get(s['id'],{});o={'id':s['id'],'photo':P.get('main',s['id'])}
    if P.get('close'):o['close']=P['close']
    o['pics']=P.get('pics',[])
    o['area']=s['area'];o['ll']=[float(x) for x in s['ll'].split(',')] if 'll' in s else None;o['r']=int(s.get('r',0));o['gps']='good' if 'll' in s else 'none'
    if 'wk' in s:o['wk']=[int(s['wk'])]
    if 'hush' in s:o['hush']=s['hush']
    if 'gq' in s:o['gq']=s['gq']
    for a,b in(('name','name'),('es','es'),('short','short'),('stamp','stamp'),('icon','icon'),('did','did')):o[a]=s[b]
    if 'skip' in s:o['skipLbl']=s['skip']
    o['where']=s['where'];o['see']=sp(s['see']);o['wrong']=s.get('wrong','');o['more']=s['more'];o['here']=s['here'];o['back']=s['back']
    if P.get('ph'):o['ph']=P['ph']
    if P.get('win'):o['win']=P['win']
    o['story']=s['story'];o['story2']=s['story2'];o['box']={'story':s['b1'],'story2':s['b2'],'fact':s['b3']}
    sp_={'say':s['spot']}
    if 'food' in s:
        F=[x.split('=') for x in sp(s['food'])];E={'dal':'🥨','petha':'🧊','sam':'🥟','lassi':'🥛','jal':'🥨','kulfi':'🍨','ghe':'🍩','kach':'🥟'}
        sp_.update(k='pick',opts=[[E[a],b,'food-'+a if os.path.exists(f'{R}{c}/photos/food-{a}.jpg') else '',a,s['spotted']] for a,b in F]+[['😋','Something else','','any',s['spotted']]])
    else:
        sp_['btn']=s['sbtn']
        if 'scap' in s:sp_['cap']=s['scap']
        if P.get('hint'):sp_['hint']=P['hint']
    o['spot']=sp_;o['spotted']=s['spotted']
    if 'q' in s:
        Q=[];
        for x in sp(s['opts']):
            ok=x[0]=='*';e,t=x.lstrip('*').split(' ',1);Q.append([e,t,int(ok)])
        assert sum(a[2] for a in Q)==1;o['q']={'say':'Quick question! '+s['q'],'opts':Q}
    d={'k':'do','pose':s['cpose'],'say':s['do'],'btn':s['cbtn']}
    if 'solo' not in s:d['two']=1
    o['steps']=[d];o['fact']=s['fact'];o['pose']=s['pose'];o['ask']=s['ask'];o['answers']=sp(s['ans']);o['quiz']=[s['quizq'],s['quiza']];o['hist']=sp(s['hist'])
    for k in('story','story2'):pass
    n=len((s['story']+' '+s['story2']).split());
    if n>146:print('long story',c,s['id'],n)
    return o
YEAR='CC BY-SA 4.0'
HELLO=lambda city,extra='':"Namaste! I'm ${GUIDE}, and I'm a squirrel. A jalebi is a sweet that goes round and round, just like my tail. And you can eat it. The sweet, not my tail! My family lives in gardens all over "+city+"."+extra+" What's your name?"
def say(c):
    X=CITY[c];return dict(
 welcome="Chip, chip, chip! Up here! No, not that tree. This one! I've got tiny paws, a big bushy tail, and five stripes down my back. Can you guess what I am?",
 hello=HELLO(X['name'],X.get('hello','')),
 again=X['again'],
 hello2="Namaste! Tell me your name again, so that I can put it on your new certificate!",
 nice="What a lovely name!",
 how="Here's how we explore! First, I tell you a story. Next, you spot something. Then comes a challenge. And last, a photo of you!",
 how2="Every stop wins you a stamp, and lots of stars. At the end, you get your very own certificate!",
 rules="Three wise squirrel rules! Hold hands near every road, and only cross when your big human says: now! Look at the animals, but never touch them. And stay close to your big human. Ready? Paws up, let's go!",
 wake="Chip, chip! I'm awake! What did I miss?",
 stamp="Here's your stamp!",more="Look, a new stamp on your certificate!",
 missing="Oh! It's hiding today! Never mind. I know lots more secrets. The stamp is still yours!",
 photo="What a brilliant photo!",
 handover="Give me to your grown-up, please! I'm going to curl up under my tail. Eyes up, hold hands, and listen: your grown-up has a question for you!",
 right="That's right! Clever you!",wrong="Nearly! Have a little think, and try again.",
 cert="Ta-da! You're an official "+X['name']+" Explorer, and this is your certificate! You know secrets that lots of grown-ups don't know. Shabash! That means: well done! And shukriya for exploring with me!",
 bye="Phir milenge, explorer! That means: see you again. Come back soon!",
 **{'bye-early':"What a lot you've seen! The rest will still be here next time. And me too. I'll keep a nut for you!",
 'quiz-right':"They got it right! Clever grown-up!",'quiz-wrong':"Oh dear! You know more than your grown-up!"},
 quiz="Bonus challenge! Let's quiz your grown-up. I'll ask the questions. Do they know the answers?",
 retell=X['retell'])
CITY={
'delhi':dict(name='Delhi',pre='jalebidelhi-',
 areas={'north':'Old Delhi','mid':'The middle of New Delhi','south':'The south of Delhi','any':'Anywhere, any time'},
 hints={'north':'A trip of its own. Traffic can be very slow here','mid':'All three are within about 3 km','south':'Far apart. The Lotus Temple is closed on Mondays','any':"When you're hungry"},
 order=['red','gur','step','gate','hum','lotus','qut','yum'],did=['qut','red','gate','hum','gur','lotus','step','yum'],
 at=[28.600,77.222],offs={'red':[0,-24,'middle'],'gur':[-24,-6,'end'],'step':[24,-6,'start'],'gate':[24,22,'start'],'hum':[24,6,'start'],'lotus':[24,6,'start'],'qut':[0,36,'middle']},
 note="😋 <b>8 Something yummy</b>: anywhere, whenever you're hungry<br>The stops are far apart, so take a taxi or the metro. One to three in a day is plenty: any number of stops wins the certificate.",
 again="Chip, chip, chip! It's me, Jalebi! I came all the way to Delhi, and I only got lost twice.",
 tale=[['👑','Lots of cities',"Here's the big story! Delhi is very, very old. Lots of kings came here, and each one built a new city, next to the last one.",'Delhi is very, very old. Each king built a new city, next to the last one!'],
  ['🗼','The sultans','Eight hundred years ago, the sultans came. They were Muslim kings, and they built a giant tower.','Eight hundred years ago, Muslim kings called sultans built a giant tower.'],
  ['🏰','The Mughals','Then came the Mughals, a family of emperors. They loved gardens, and they built a huge red fort.','Then came the emperors. They loved gardens, and built a huge red fort!'],
  ['🎉','India is free','Later, Britain ruled India, for a long time. But in 1947, India was free! Today, Hindus, Muslims, Sikhs, Jains, Christians and many others live here. Let\'s go and find the clues!','In 1947, India was free! Today, all kinds of people live here.']],
 retell="Who built the giant tower? And who built the huge red fort? Look at the pictures, and tell your grown-up the big story!",
 special=[['🚕','Too far to walk','The stops are spread all over the city. Each one stands on its own, so do them in any order, over as many days as you like.'],['🚦','Very busy roads','Cross only at the lights, and hold hands. Put the phone away before you walk.'],['🧣','Covering up','At the gurdwara, everybody covers their head and takes off their shoes, children too.']],
 desc='from the giant red fort to a tower 800 years old',did_='',
 secrets=[dict(icon='🛺',name='The green and yellow beetles',kick='Something for the ride',ways=[['*','gate'],['*','lotus'],['*','red']],find="Count the little cars with only three wheels! How many can you find before we get there?",where='on nearly every road in Delhi.',secret="They're called autorickshaws, or autos. They're green because they run on a cleaner gas. There used to be so much smoke here that the judges said: everybody has to change!"),
  dict(icon='🐿️',name='How the squirrel got her stripes',kick='Something for the garden',ways=[['*','hum']],find="Look for a striped squirrel!",where="in the trees and on the grass of the garden. They're small and quick.",secret="Hindus tell a story about a prince called Rama. He had to cross the sea, to save his wife. So his friends built a bridge, with huge rocks. And a tiny squirrel helped, too! She rolled in the sand, and shook it out between the stones. Somebody laughed at her. But Rama said: everybody's help matters! And he stroked her back, very gently. You can still see where his fingers were!")],
 closed={'red':[['2027-01-19','2027-01-26','maybe','May be closed for Republic Day','The fort and the roads around it are often closed on and before 26 January. This stop is outside, but check first.'],['2027-08-07','2027-08-15','maybe','May be closed for Independence Day',"The prime minister speaks here on 15 August. The fort and the area in front are closed off for some days before, and on the day."]],
  'gate':[['2027-01-10','2027-01-29','maybe','Parade: roads may be closed','The big Republic Day parade is on 26 January. The roads and lawns here are closed off on the day, and for practice on some days before it.']]},
 sources="History: the Archaeological Survey of India, Delhi Tourism, the Commonwealth War Graves Commission, the Baha'i community, Live History India, Sahapedia and Wikipedia, checked January 2027."),
'agra':dict(name='Agra',pre='jalebiagra-',
 areas={'taj':'The Taj Mahal','river':'Along the river','out':'Outside the city','any':'Anywhere, any time'},
 hints={'taj':'Two stops, one ticket. Closed on Fridays','river':'A short ride from each other','out':"Akbar's Tomb is about 10 km away, Fatehpur Sikri about 40 km",'any':"When you're hungry"},
 order=['taj','wall','fort','meh','baby','sik','fat','yum'],did=['taj','wall','fort','fat','baby','meh','sik','yum'],far=['fat','sik'],
 at=[27.183,78.030],offs={'taj':[0,36,'middle'],'wall':[0,36,'middle'],'meh':[24,-4,'start'],'fort':[-4,36,'middle'],'baby':[0,-24,'middle'],'sik':[0,-24,'middle'],'fat':[0,36,'middle']},
 merge={'ids':['taj','wall'],'icon':'🕌','name':'Taj Mahal: 1 and 2'},
 note="🕌 <b>1 and 2</b> are both at the Taj Mahal, closed on Fridays<br>📖 <b>6 Akbar's Tomb</b>: about 10 km from the middle of Agra<br>🎲 <b>7 Fatehpur Sikri</b>: about 40 km away, a trip of its own<br>😋 <b>8 Something yummy</b>: anywhere, whenever you're hungry",
 hello=' Some of them even live at the Taj Mahal!',
 again="Chip, chip, chip! It's me, Jalebi! I came all the way to Agra, and I didn't even buy a ticket.",
 tale=[['📚','The Mughals',"Here's the big story! Five hundred years ago, a family of Muslim kings came to India. They were called the Mughals, and lots of them lived right here. One was Akbar. He loved stories, and he built a whole new city.",'A family of kings called the Mughals lived here. Akbar built a whole new city!'],
  ['👸','The empress','Then came his son, Jahangir, and the empress, Nur Jahan. She helped to rule!','Then came the empress, Nur Jahan. She helped to rule!'],
  ['🕌','The Taj Mahal','Then came Shah Jahan. He loved white stone, and he built the Taj Mahal.','Then came Shah Jahan. He built the Taj Mahal!'],
  ['🎉','India is free',"Later, Britain ruled India, for a long time. But in 1947, India was free! And today, people come here from all over the world. Let's go and find the clues!",'In 1947, India was free! Today, people come here from all over the world.']],
 retell="Who built a whole new city? And who built the Taj Mahal? Look at the pictures, and tell your grown-up the big story!",
 special=[['🤫','Whispering at the Taj Mahal','Jalebi whispers at both stops there. Turn the sound right down. The official rule is phones on silent, so if anybody minds, switch the voice off and read her words softly. No headphones.'],['🚕','Too far to walk','Each stop stands on its own, so do them in any order, over as many days as you like.'],['🚦','Very busy roads','Cross only with care, and hold hands. Put the phone away before you walk.']],
 desc='from the Taj Mahal to a giant board game in an empty city',
 secrets=[dict(icon='🚌',name='The clean bus',kick='Something for the ride',ways=[['*','taj']],find="Listen! What's different about this bus?",where='on the electric bus or cart to the gate of the Taj Mahal.',secret="It's electric, so it makes no smoke! Smoke turns white stone yellow. So smoky cars have to stay away. And sometimes the Taj Mahal even gets a mud mask, to make it clean again. Just like a face!"),
  dict(icon='🎨',name='What colour is it now?',kick='Something to look for',ways=[['*','meh'],['*','fort']],find="Look at the Taj Mahal! What colour is it right now?",where='any time you can see the Taj Mahal.',secret="It's white stone, but it changes with the light! Early in the morning it can look pink. At lunchtime it's bright white. And in the evening it can look golden.")],
 closed={'meh':[['2027-01-01','2027-01-31','maybe','Mist in the morning','In winter, mist can hide the Taj Mahal until late morning. After lunch is usually better.'],['2027-12-10','2028-01-31','maybe','Mist in the morning','In winter, mist can hide the Taj Mahal until late morning. After lunch is usually better.']],
  'fort':[['2027-01-01','2027-01-31','maybe','Mist in the morning','In winter, mist can hide the Taj Mahal from here until late morning. After lunch is usually better.'],['2027-12-10','2028-01-31','maybe','Mist in the morning','In winter, mist can hide the Taj Mahal from here until late morning. After lunch is usually better.']]},
 sources="History: the official Taj Mahal website, the Smithsonian, the Archaeological Survey of India, the World Monuments Fund, Live History India, Sahapedia and Wikipedia, checked January 2027."),
'jaipur':dict(name='Jaipur',pre='jalebijaipur-',
 areas={'old':'The old town','hill':'The lake and the hills','any':'Anywhere, any time'},
 hints={'old':'The first three are close together. Albert Hall is just outside the walls','hill':'All on the road to Amber, up to about 11 km out','any':"When you're hungry"},
 order=['hawa','city','jan','alb','jal','amb','jai','yum'],did=['amb','jan','hawa','jai','city','jal','alb','yum'],far=['amb','jai'],
 at=[26.935,75.832],offs={'hawa':[24,6,'start'],'city':[0,-24,'middle'],'jan':[-24,16,'end'],'alb':[0,36,'middle'],'jal':[0,-24,'middle'],'amb':[24,-4,'start'],'jai':[-24,8,'end']},
 note="🌟 <b>6 Amber Fort</b> and 💥 <b>7 the giant cannon</b>: about 11 km out, on two hills next to each other<br>😋 <b>8 Something yummy</b>: anywhere, whenever you're hungry",
 again="Chip, chip, chip! It's me, Jalebi! I came all the way to Jaipur, and look: everything's pink! Except me.",
 tale=[['🏰','The fort on the hill',"Here's the big story! Long ago, a family of kings lived in a fort on a hill. A great king here is called a maharaja.",'Long ago, great kings lived in a fort on a hill. They were called maharajas!'],
  ['📐',"Jai's city","Three hundred years ago, one of them, Jai Singh, had a big idea. He loved stars and numbers. So he built a whole new city, with long, straight streets. It's called Jaipur: Jai's city!","Jai Singh loved stars and numbers. So he built a whole new city: Jai's city!"],
  ['🎨','The pink paint','Later, Britain ruled India. A prince came to visit, and the city was painted pink.','A prince came to visit, and the city was painted pink!'],
  ['🎉','India is free',"In 1947, India was free! Soon, the maharajas didn't rule any more. But their palaces are still here. Let's go and find the clues!",'In 1947, India was free! But the palaces are still here.']],
 retell="Who built the new city, with the straight streets? And why is it pink? Look at the pictures, and tell your grown-up the big story!",
 special=[['🚕','Too far to walk','Each stop stands on its own, so do them in any order, over as many days as you like.'],['🚦','Very busy roads','Cross only with care, and hold hands. Put the phone away before you walk.'],['🐒','Monkeys','They live at the forts and on the roofs. Keep food in the bag, and don\'t get close.']],
 desc='from a palace for peeking to a room full of stars',
 secrets=[dict(icon='📐',name='Straight or wiggly?',kick='Something for the ride',ways=[['*','hawa'],['*','alb'],['*','city']],find="Look down the street! Is it straight, or wiggly?",where='on any big street in the old town.',secret="It's straight as a ruler! Most old cities grew bit by bit, so their streets are wiggly. But Jaipur was planned first, on paper, in nine big squares. Like a page in your maths book!"),
  dict(icon='🦋',name='The magic flower',kick='A secret to find in the fort',ways=[['*','amb']],find="Somebody carved a flower into the white stone. But it's a trick! Cover a bit of it with your hand, without touching. Now what is it?",where='low down on a pillar by the Mirror Palace, with two butterflies above it. Ask a guard or a guide.',secret="There are lots of pictures hiding in one flower. People see an elephant's trunk, a fish's tail, and even a scorpion!")],
 closed={k:[['2027-03-22','2027-03-22','maybe','May be closed for Holi','Some monuments close, or open late, on the day of Holi. Check first.'],['2027-10-30','2027-10-30','maybe','May be closed after Diwali','Some monuments close on the day after Diwali. Check first.']] for k in('city','jan','amb')},
 sources="History: Rajasthan's state booking site, UNESCO, the Guinness World Records, Sky at Night Magazine, Live History India, Lonely Planet and Wikipedia, checked January 2027."),
}
def js(o):return J(o)
def build(c):
    X=CITY[c];S=[stop(c,s) for s in load(c)];ids=[s['id'] for s in S]
    assert sorted(ids)==sorted(X['order'])==sorted(X['did']),(c,ids)
    S.sort(key=lambda s:X['order'].index(s['id']))
    d=R+c;[os.makedirs(d+'/'+x,exist_ok=True) for x in('photos','chars','frames')]
    fx=PH.get(c,{}).get('_fx',{});cr=PH.get(c,{}).get('_credits',[])
    Y=say(c);q=lambda v:'`'+v.replace('`',"'")+'`' if '${' in v else J(v)
    t=f"// All the words of Jalebi's {X['name']} adventure (draft 1, 2 Jan 2027). Change the guide's name here and it changes everywhere.\nconst GUIDE='Jalebi',PLACE={J(X['name'])};\n"
    t+=f"const AREAS={J(X['areas'])};\n// one line about each part of the city, for the list\nconst HINTS={J(X['hints'])};\n"
    t+=f"// which part of each photo shows in the square card\nconst FX={J(fx)};\n// every photo is from Wikimedia Commons: [what, who took it, licence, page on commons.wikimedia.org/wiki/]\nconst CREDITS={J(cr)};\n"
    t+="// when a stop may be closed: [from, to, kind, short label, note for the grown-up]. Weekly closing days are wk in the stop (0 is Sunday)\nconst CLOSED={\n"+',\n'.join(f" {k}:{J(v)}" for k,v in X['closed'].items())+"\n};\n"
    t+="// ll: [lat, lon] of the place to stand; r: how close (metres) counts as \"here\"; gq: what Google Maps looks for; hush: a stop where the guide whispers\nconst STOPS=[\n"+',\n'.join('{'+',\n '.join(f'{k}:{J(v)}' for k,v in s.items())+'}' for s in S)+"\n];\n"
    t+=f"const ORDER={J(X['order'])};\n// the big story: [picture, title, what the guide says, the short words in the box]\nconst TALE=[\n"+',\n'.join(' '+J(x) for x in X['tale'])+"\n];\n"
    t+="const SAY={\n"+',\n'.join(f" {J(k)}:{q(v)}" for k,v in Y.items())+"\n};\n"
    t+="""// short lines with the child's name
const NAMED={'n-hello':"Namaste, {n}!",'n-well1':"Shabash, {n}!",'n-well2':"Well done, {n}!",'n-cert':"{n}, this is for you!"};
// the short words shown in the box on the first screens
const BOX={welcome:"Chip, chip, chip! Up here! Can you guess what I am?",hello:`Namaste! I'm ${GUIDE}, and I'm a squirrel! What's your name?`,again:"Chip, chip, chip! It's me again!",hello2:"Namaste! What's your name again?",how:"Four things to do at every stop!",rules:"Hold hands near every road. Look at animals, but never touch. Stay close to your big human!"};
"""
    t+="// Two small extras for the ride or the garden, for the grown-up to read out. ways: [from, to]; '*' is any stop\nconst SECRETS=[\n"+',\n'.join(' '+J(x) for x in X['secrets'])+"\n];\n"
    t+="if(typeof module!=='undefined')module.exports={STOPS,SAY,NAMED,BOX,ORDER,AREAS,HINTS,FX,CREDITS,TALE,SECRETS,CLOSED};\n"
    open(d+'/content.js','w').write(t)
    oth=[f'jalebi-{k}-v1' for k in CITY if k!=c];mp={'at':{'lat':X['at'][0],'lng':X['at'][1]},'note':X['note'],'offs':X['offs']}
    if X.get('far'):mp['far']=X['far'];mp['out']=1
    if X.get('merge'):mp['merge']=X['merge']
    cg=json.load(open(W+'cg.json')) if os.path.exists(W+'cg.json') else {'frame':'cert.webp','x':451,'badge':58,'y':[292,360,410,490,540,580,640,690,752,905],'left':200,'w':[450,430,425]}
    T=f"""// Settings of this trail. The words are in content.js. Jalebi's pictures and certificate are the same in Delhi, Agra and Jaipur
const T={{id:'{c}',kind:'walk',ver:1,key:'jalebi-{c}-v1',db:'jalebi-{c}-photos',sk:'jalebi-{c}-back',
 title:GUIDE+"'s {X['name']} adventure",sub:'8 stops · a few at a time, over as many days as you like',city:'{X['name'].upper()}',badge:'{X['name']} Explorer',
 // drive: nobody walks from stop to stop. again: the saved names of Jalebi's other cities, so that she knows a child she has met before
 drive:1,again:{J(oth)},
 voiced:false,pitch:1.45,wells:2,hi:'Namaste',mark:'🐿️',hello:['hello'],rules:{{k:'rules',pose:'point',btn:"Paws up, let's go!"}},rest:'Eyes up. Hold hands near the road.',cant:1,
 welcome:{{photo:'hero',title:{J(X['name'])},pics:{J(PH.get(c,{}).get('_welcome',[]))}}},mine:{J(X['name'])},
 // only what is special about this trail; the rest is on the "How it works" page
 special:{J(X['special'])},
 did:{J(X['did'])},col:['#c2456b','#f0a830','#2b4a8b'],cc:{{R:'#b8322c',N:'#2b4a8b',K:'#2a2430'}},
 // where the words go on the certificate picture
 cg:{J(cg)},
 map:{J(mp)},
 about:["All from Wikimedia Commons, some cropped.",{J(X['sources'])},"This trail was made by a family. It isn't from any of the places on it, and they haven't checked it."]}};
"""
    open(d+'/trail.js','w').write(T)
    h=open(R+'barcelona/index.html').read()
    h=h.replace("Ploma's Barcelona walk",f"Jalebi's {X['name']} adventure")
    h=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="A family-made exploring adventure for children aged 5 to 8 around {X["name"]}, {X["desc"]}, with Jalebi the squirrel. Eight stops, each with a story, something to spot, a challenge and a photo.">',h)
    h=h.replace('content="#1d5f96"','content="#2b4a8b"')
    h=re.sub(r':root\{[^}]*\}',':root{--ink:#2b2433;--cream:#fdf4e3;--sand:#ecdcc2;--terra:#c2456b;--red:#b8322c;--teal:#1a8a86;--teal2:#0f6a68;--saff:#f0a830;--saffd:#ad6f0c;--panel:#2b3f78}',h)
    open(d+'/index.html','w').write(h)
    print(c,len(S),'stops')
for c in(sys.argv[1:] or CITY):build(c)
