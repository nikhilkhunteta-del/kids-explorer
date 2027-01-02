// Settings of this trail. The words are in content.js. Jalebi's pictures and certificate are the same in Delhi, Agra and Jaipur
const T={id:'agra',kind:'walk',ver:1,key:'jalebi-agra-v1',db:'jalebi-agra-photos',sk:'jalebi-agra-back',
 title:GUIDE+"'s Agra adventure",sub:'8 stops · a few at a time, over as many days as you like',city:'AGRA',badge:'Agra Explorer',
 // drive: nobody walks from stop to stop. again: the saved names of Jalebi's other cities, so that she knows a child she has met before
 drive:1,again:["jalebi-delhi-v1", "jalebi-jaipur-v1"],
 voiced:false,pitch:1.45,wells:2,hi:'Namaste',mark:'🐿️',hello:['hello'],rules:{k:'rules',pose:'point',btn:"Paws up, let's go!"},rest:'Eyes up. Hold hands near the road.',cant:1,
 welcome:{photo:'hero',title:"Agra",pics:[]},mine:"Agra",
 // only what is special about this trail; the rest is on the "How it works" page
 special:[["🤫", "Whispering at the Taj Mahal", "Jalebi whispers at both stops there. Turn the sound right down. The official rule is phones on silent, so if anybody minds, switch the voice off and read her words softly. No headphones."], ["🚕", "Too far to walk", "Each stop stands on its own, so do them in any order, over as many days as you like."], ["🚦", "Very busy roads", "Cross only with care, and hold hands. Put the phone away before you walk."]],
 did:["taj", "wall", "fort", "fat", "baby", "meh", "sik", "yum"],col:['#c2456b','#f0a830','#2b4a8b'],cc:{R:'#b8322c',N:'#2b4a8b',K:'#2a2430'},
 // where the words go on the certificate picture
 cg:{"frame": "cert.webp", "x": 451, "badge": 58, "y": [292, 360, 410, 490, 540, 580, 640, 690, 752, 905], "left": 200, "w": [450, 430, 425]},
 map:{"at": {"lat": 27.183, "lng": 78.03}, "note": "🕌 <b>1 and 2</b> are both at the Taj Mahal, closed on Fridays<br>📖 <b>6 Akbar's Tomb</b>: about 10 km from the middle of Agra<br>🎲 <b>7 Fatehpur Sikri</b>: about 40 km away, a trip of its own<br>😋 <b>8 Something yummy</b>: anywhere, whenever you're hungry", "offs": {"taj": [0, 36, "middle"], "wall": [0, 36, "middle"], "meh": [24, -4, "start"], "fort": [-4, 36, "middle"], "baby": [0, -24, "middle"], "sik": [0, -24, "middle"], "fat": [0, 36, "middle"]}, "far": ["fat", "sik"], "out": 1, "merge": {"ids": ["taj", "wall"], "icon": "🕌", "name": "Taj Mahal: 1 and 2"}},
 about:["All from Wikimedia Commons, some cropped.","History: the official Taj Mahal website, the Smithsonian, the Archaeological Survey of India, the World Monuments Fund, Live History India, Sahapedia and Wikipedia, checked January 2027.","This trail was made by a family. It isn't from any of the places on it, and they haven't checked it."]};
