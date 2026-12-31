// The list of trails on the front page. To add one, copy a block. Nothing on the page says how many there are.
// city: the heading it goes under. say: what the guide says when tapped; voice: the recording, if there is one. key: where that trail keeps its stamps on the phone
const TRAILS=[
 {id:'british-museum',city:'London',name:'The British Museum',guide:'Crumb',url:'../british-museum/',key:'crumb-british-museum-v1',
  photo:'../british-museum/photos/lion.jpg',pos:'50% 70%',char:'../british-museum/chars/wave.webp',tease:'Crack a secret code, guard a king’s palace, and find the dragon hiding in a helmet.',
  say:'Squeak! I’m Crumb, the museum mouse! At night, when everybody goes home, I come out and explore!',voice:''},
 {id:'marrakesh',city:'Morocco',name:'Marrakesh',guide:'Mishmish',url:'../marrakesh/',key:'mishmish-marrakesh-v1',
  photo:'../marrakesh/photos/kout.jpg',pos:'70% 40%',char:'../marrakesh/chars/wave.webp',tease:'Listen to a noisy square, copy a stork, and hunt for the bluest blue.',
  say:'Meow! I’m Mishmish. I’m a street cat, and I know every corner of Marrakesh!',voice:'../marrakesh/audio/hello.mp3'},
 {id:'city',city:'Seville',name:'Seville city centre',guide:'Lagarto',url:'../#city',key:'pepe-city-v2',
  photo:'../photos/c17-espana-walk.jpg',pos:'50% 60%',char:'../chars/lagarto-wave.webp',tease:'Order churros in Spanish, be a bell ringer, and find a crocodile on a ceiling.',
  say:'It’s me, Lagarto the crocodile! I came to Seville more than seven hundred years ago, as a present for a king.',voice:'../audio/city-hello.mp3'},
 {id:'alcazar',city:'Seville',name:'The Alcázar palace',guide:'Pepe',url:'../#alcazar',key:'pepe-alcazar-v4x',
  photo:'../photos/hero.jpg',pos:'50% 40%',char:'../chars/pepe-wave.webp',tease:'Find a painted lion, tiny hidden faces, and a dome made of gold and wood.',
  say:'¡Hola! I’m Pepe the peacock. I’m an explorer, and I love old palaces, castles and churches!',voice:'../audio/meet-1.mp3'}
];
// why parents would use it: the child first
const WHY=[
 ['../british-museum/chars/tiptoe.webp','They explore, not trail behind','A cheeky guide gives them secrets to find and challenges to win.'],
 ['../marrakesh/chars/celebrate.webp','You do it together','Pack a treasure ship, copy a funny face, crack a secret code.'],
 ['../chars/pepe-think.webp','They go home with stories to tell','Real history, told for ages 5 to 8.'],
 ['../chars/lagarto-churro.webp','You enjoy the day too','More “look at this!”, less “can we go now?”']
];
