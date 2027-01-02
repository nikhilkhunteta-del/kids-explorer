// The words of the test for ages 8 to 12, "My book": two stops, one scrapbook page each.
// Everything in "say" is recorded (audio/<clip>.mp3, made with /home/claude/tts/make4.py): change the words and it must be recorded again.
// say: [what the voice says, the picture shown meanwhile, its caption, which part of the picture to show]
const R='../british-museum/photos/',T='../big-sights/photos/';
const STOPS=[
{id:'ros',name:'The Rosetta Stone',where:'British Museum, Room 4',
 q:'Why does everybody crowd round a broken bit of rock?',
 a:[
  ["You're in the British Museum, and this is the Rosetta Stone. Everybody crowds round it. So what's so special about a broken bit of rock?",'ros-photo','The Rosetta Stone','50% 20%'],
  ["It comes from Egypt, and it's about two thousand two hundred years old. In those days, the Egyptians wrote with little pictures, called hieroglyphs. They covered their temples and their tombs with them.",'img/karnak.jpg','The temple of Karnak in Egypt, drawn in 1838','50% 60%'],
  ["Then, little by little, people stopped using them. And everybody forgot how to read them. For about fourteen hundred years, nobody on Earth could read a single word.",'img/karnak.jpg','The temple of Karnak in Egypt, drawn in 1838','10% 75%'],
  ["In 1799, French soldiers were digging at an old fort in Egypt, near a town called Rosetta. And out of the ground came this stone.",'img/napoleon.jpg','Napoleon. They were his soldiers','50% 8%'],
  ["Now look at it closely. The writing isn't the same all the way down. It changes. Twice. Can you find where?",'ros-photo','The Rosetta Stone','50% 30%']],
 look:{t:'The writing changes twice. Find where.',n:'Look from the top to the bottom. Go close, but don’t touch the glass.',btn:'I’ve seen it',pic:'img/three.jpg',cap:'It changes at the yellow lines'},
 b:[
  ["Three kinds of writing. At the top, hieroglyphs. In the middle, everyday Egyptian handwriting. And at the bottom, Greek.",'img/three.jpg','Hieroglyphs, everyday Egyptian, Greek','50% 50%'],
  ["People could still read Greek! So what if it said the same thing three times? It would be like a secret code, with the answer written underneath.",'img/three.jpg','Hieroglyphs, everyday Egyptian, Greek','50% 90%'],
  ["It still took more than twenty years. In the end, a Frenchman called Champollion worked it out. Lots of the little pictures are sounds, like our letters. They say he ran to his brother, shouted: I've got it! And fainted.",'img/champollion.jpg','Jean-François Champollion','50% 15%'],
  ["And what does it say? It's a message from some priests, about how wonderful their king is. He was thirteen.",'img/ring.jpg','The king’s name: Ptolemy','50% 50%'],
  ["See the ring? Only kings and queens had one round their name. Today, you get one too. Write your own name in hieroglyphs.",'img/ring.jpg','The king’s name: Ptolemy','50% 50%']],
 paper:1,
 photo:'Now a photo. Anything you like here.',
 fact:'Found in Egypt in 1799. It says the same thing in three kinds of writing. That’s how people learned to read hieroglyphs again, after 1,400 years.'},
{id:'tra',name:'Trafalgar Square',where:'In the middle, by the tall column',
 q:'Who’s the man up there? And why is he so high?',
 a:[
  ["This is Trafalgar Square, in the middle of London. And the man at the top of that column is Horatio Nelson. He was an admiral. That means he was in charge of a whole fleet of warships.",'tra-photo','Nelson’s Column','50% 15%'],
  ["Just over two hundred years ago, Napoleon ruled France. He was beating one country after another, and he wanted Britain too. But Britain is an island. To get his army across, he had to win at sea.",'img/napoleon.jpg','Napoleon','50% 8%'],
  ["In 1805, near a place in Spain called Trafalgar, Nelson met the enemy. He had twenty-seven ships. They had thirty-three. He didn't wait. He sailed straight at them, right into their guns. And he won.",'img/battle.jpg','The Battle of Trafalgar, painted by Turner','55% 50%'],
  ["Napoleon never did get across to Britain. So London built a whole square, and put Nelson at the top.",'tra-photo','Nelson’s Column','50% 15%'],
  ["Now look up at him. Zoom in with the camera, if you like. Something's missing. What is it?",'tra-photo','Nelson’s Column','50% 5%']],
 look:{t:'Look up at Nelson. Something’s missing.',n:'You can zoom in with the phone’s camera, from where you are.',btn:'I’ve seen it',pic:T+'traf-close.jpg',cap:'Nelson, close up'},
 b:[
  ["It's his right arm. He lost it in a battle, eight years before this one. He couldn't see properly with one eye, either. And he still went back to sea.",T+'traf-close.jpg','Nelson, close up','50% 30%'],
  ["At Trafalgar, he walked up and down on deck, with four big silver stars on his coat. Very easy to see. Somebody high up on a French ship shot him.",'img/nelson.jpg','Nelson','50% 12%'],
  ["He lived for about three more hours. Long enough to hear that he'd won.",'img/death.jpg','The bronze picture at the bottom of the column','50% 50%'],
  ["The lions came much later. The artist was a painter, and he'd never made a statue before. So he got a dead lion from London Zoo, to copy. But he was so slow that it began to rot.",'img/landseer.jpg','Edwin Landseer and his lions','60% 50%'],
  ["Now it's your turn to be the artist. Stay in the square, away from the road. Crouch down low by a lion. And line him up so that he's eating a bus.",'tra-photo','Nelson’s Column','50% 100%']],
 photo:'Crouch down low. Make a lion eat a bus.',alt:'No bus? Take any photo you like here.',
 fact:'Nelson beat Napoleon’s navy at the Battle of Trafalgar in 1805. He was shot in the battle, and died the same day, knowing that he’d won.'}];
// pictures used more than once, and the ones shown at the start
const PICS={'ros-photo':R+'rosetta.jpg','tra-photo':T+'traf-2.jpg'};
// the last page: read these out to a grown-up
const LIE={t:'Can you catch the lie?',l:['He only had one arm.','He wore a black eye patch.','He sailed straight at the enemy.'],n:2,truth:'Number 2. He couldn’t see properly with one eye, but he never wore a patch. People made that up later.'};
// our letters and the signs: A to Z
const SIGNS=[['A','𓄿'],['B','𓃀'],['CK','𓎡'],['D','𓂧'],['EI','𓇋'],['FV','𓆑'],['G','𓎼'],['H','𓉔'],['J','𓆓'],['L','𓃭'],['M','𓅓'],['N','𓈖'],['O','𓍯'],['P','𓊪'],['Q','𓈎'],['R','𓂋'],['S','𓋴'],['T','𓏏'],['UW','𓅱'],['Y','𓇌'],['Z','𓊃']];
const CREDITS=[['Rosetta Stone','APK, CC BY 4.0, Wikimedia Commons (cropped, yellow lines added)'],['Karnak, 1838','David Roberts and Louis Haghe, Wellcome Collection, CC BY 4.0'],['Champollion, 1831','Léon Cogniet, public domain'],['The king’s name','Gary Todd, CC0'],['Napoleon, 1812','Jacques-Louis David, public domain'],['Nelson, about 1800','Lemuel Francis Abbott, public domain'],['The Battle of Trafalgar, 1822 to 1824','J. M. W. Turner, public domain'],['The bronze picture by J. E. Carew','photo by Eluveitie, CC BY-SA 3.0, Wikimedia Commons (cropped)'],['Landseer and his lions, about 1865','John Ballantyne, public domain'],['Nelson’s Column and statue','see the London Big Sights credits'],['Handwriting','Reenie Beanie by James Grieshaber, Open Font License'],['Hieroglyphs','Noto Sans Egyptian Hieroglyphs, Open Font License']];
