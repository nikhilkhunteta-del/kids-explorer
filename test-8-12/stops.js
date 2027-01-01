// The words of the test for ages 8 to 12, "Secret missions". The calls are recorded in audio/: change a call here and its recording must be made again.
const STOPS=[
{id:'rosetta',name:'The Rosetta Stone',place:'British Museum, Room 4',photo:'../british-museum/photos/rosetta.jpg',look:'../british-museum/photos/rosetta-2.jpg',title:'Code breaker',mission:'code',
 find:'A dark, broken slab in a glass case, covered in tiny writing.',
 call:[
  "Hello? Good, you picked up. Don't say anything. Just listen. And sorry, I can't wave at you. I never have a hand free.",
  "Look at the stone in front of you. More than two thousand years ago, Egypt had a new king, called Ptolemy. He was only thirteen. Some priests wanted to tell everybody what a good king he was. So they had this message carved, in three different kinds of writing.",
  "Then, slowly, people forgot how to read the old picture writing. For more than a thousand years, nobody on earth could read it. Nobody!",
  "In 1799, French soldiers found this stone in Egypt, in an old wall. Two years later, the British beat the French, and took it. Many people in Egypt would like it back.",
  "And then somebody noticed. One of the three kinds of writing was Greek, and people could still read Greek! So they used it to crack the code. And one of the first words they cracked was the king's name.",
  "Your mission is to crack the code, too. But first, I want to know how good your eyes are. Read my messages."],
 clue:'I never have a hand free.',
 intro:"Good, you're in. It gets crowded there, so here's a photo too.",
 spots:[
  {q:"Find a tiny bird. Look near the top.",clue:'Like this one.',pic:'../british-museum/photos/rosetta-close.jpg',yes:"Good eyes. Most of those little pictures are sounds, like our letters."},
  {q:"Find a long ring with signs inside it.",clue:"It's like a rope tied round a word. Try the top part.",yes:"That's the king's name! A ring means: this name is royal."},
  {q:"Find some words in English. Yes, really.",clue:'Look at the thin sides of the stone, for faint white paint.',yes:"It says: captured in Egypt by the British Army in 1801. Most people never see it."}],
 snap:"Send me proof. You, pointing at the king's name."},
{id:'chess',name:'The Lewis Chessmen',place:'British Museum, Room 40',photo:'../british-museum/photos/chess-close.jpg',look:'../british-museum/photos/chess-2.jpg',title:'Mood hunter',mission:'mood',
 find:'A crowd of little cream-coloured people with big, worried eyes.',
 call:[
  "Hello. Can you talk? No, don't talk. Listen.",
  "The little people in front of you are chess pieces. Somebody carved them more than eight hundred years ago, probably in Norway. And guess what from? Walrus tusks!",
  "Then they were taken across the sea, and they vanished. For about six hundred years, nobody saw them. In 1831, they turned up on a Scottish island called Lewis, buried in the sand. Kings, queens, knights, and some very strange soldiers. But a few pieces were missing.",
  "Now, this is the bit I like. In 1964, a man bought a little carved soldier, for five pounds. He didn't know what it was. His family kept it in a drawer, for years and years. And it was one of the missing pieces! In 2019, it was sold. For seven hundred and thirty-five thousand pounds!",
  "I've known some of those people for a very long time. See the king? He just sits there, all day long, with his sword on his knees. He never says a word.",
  "Your mission is to find out what mood they're in. But first, let's test your eyes. Read my messages."],
 clue:"I've known some of those people for a very long time.",
 intro:"Ready? Go and stand close. Here's a photo too.",
 spots:[
  {q:"Find a soldier who is biting his own shield.",clue:'Look at the mouths. You want teeth!',pic:'../british-museum/photos/chess-close.jpg',yes:"People said that some warriors did that before a battle. They were called berserkers."},
  {q:"Find a bishop holding a book. He's the one with the tall, pointed hat.",clue:'Look at their hands. Most of them only hold a long stick with a curly top.',yes:"In even older chess sets, that piece wasn't a bishop. It was an elephant!"},
  {q:"What does a king's hair look like from behind?",pick:['Long plaits','Short and curly','Hidden in a hood'],right:0,clue:'Walk all the way round the case.',no:'Hmm. Go and look again.',yes:"Long plaits! Most people never walk round the back."}],
 moods:['Worried','Furious','Bored'],
 snap:'Send me proof. Get your face level with them, and be the missing piece.'},
{id:'traf',name:'Nelson and the lions',place:'Trafalgar Square',photo:'../big-sights/photos/traf-2.jpg',look:'../big-sights/photos/traf-close.jpg',title:'Time traveller',mission:'time',
 find:'The tall column with a man on top and four giant lions round the bottom.',
 call:[
  "Hello? Can you hear me? No, don't speak. Just listen.",
  "It's the twenty-first of October, 1805. You're on a ship called the Victory, off the coast of Spain. Britain is at war with France, and the man in charge is Admiral Nelson. He's small. He gets seasick. He's lost one arm, and he can only see with one eye. But he never wore an eye patch. Somebody made that up.",
  "He has twenty-seven ships. The enemy has thirty-three. Everybody thinks he'll line up his ships, and shoot. But he sails straight at the middle of them! And it works.",
  "Then an enemy, high up on a mast, sees him. One shot. Three hours later, the battle is won, and Nelson is dead. His sailors put him in a barrel of brandy, so that he won't rot on the long way home. Yes. Really.",
  "I do like a battle. I've been in hundreds. I always stand next to the king.",
  "Later, London built Nelson that column. And the lions? The artist had a real dead lion in his studio, to copy. It started to rot. Imagine the smell!",
  "Your mission is to travel in time. But first, let's test your eyes. Read my messages."],
 clue:"I've been in hundreds of battles. I always stand next to the king.",
 intro:"Good, you're there. Stay on the square, away from the cars. Here's a photo of Nelson.",
 spots:[
  {q:"Look right up at Nelson. Which arm is missing?",pick:['His right arm','His left arm'],right:0,clue:'Zoom in with a camera. One sleeve is empty.',no:"Careful! He's facing you, so your left is his right.",yes:"His right arm. So he learned to write again, with his left hand."},
  {q:"Go to the side facing the wide road, Whitehall. In the bronze picture, find a Black sailor with a gun.",clue:"He's on the left.",yes:"Men from Africa, the Caribbean and America sailed with Nelson."},
  {q:"Somewhere on the edge of the square is a lookout box for just one policeman. Find it!",clue:"South-east corner. It looks like a fat stone lamp post with a door.",yes:"A policeman stood inside with a telephone, and watched the crowds."}],
 snap:'Send me proof. The same photo, from the same place, but today.'}
];
const LEVEL=['Easy','Hard','Nearly impossible'];
/* the picture alphabet: our letters, the signs, and how a sign is heard */
const SIGNS=[['A','𓄿'],['B','𓃀'],['CK','𓎡'],['D','𓂧'],['EI','𓇋'],['FV','𓆑'],['G','𓎼'],['H','𓉔'],['J','𓆓'],['L','𓃭'],['M','𓅓𓐝'],['N','𓈖'],['O','𓍯'],['P','𓊪'],['Q','𓈎'],['R','𓂋'],['S','𓋴'],['T','𓏏'],['UW','𓅱'],['Y','𓇌'],['Z','𓊃']];
const CODE=[
 {word:'LION',signs:'𓃭𓇋𓍯𓈖',say:'Every sign is a sound. What does this say? Find each sign below, and tap it.',yes:'LION! And look, the first sign is a lion.'},
 {word:'PTOLMYS',signs:'𓊪𓏏𓍯𓃭𓐝𓇌𓋴',ring:1,say:'Now a real one. This is the name in the ring.',yes:'PTOLMYS. That’s Ptolemy, the king who was thirteen! Here it is on the real stone. It starts on the right.'}];
const TIME=[
 {pic:'img/square-1844.jpg',alt:'Trafalgar Square in 1844',say:'You’re in 1844. This is a real photo, and cameras are almost new. Something is missing. What?',pick:['The church','The lions','The column'],right:1,no:'Look again. That’s there!',yes:'The lions! Nelson was up there for more than 20 years before they came.'},
 {pic:'img/fence.jpg',alt:'The fence in the 1844 photo, close up',say:'Now the fence. In white letters it says: NO BILLS TO BE… A bill is a poster. Did people listen?',pick:['Yes','Not at all'],right:1,no:'Are you sure? Look at the fence!',yes:'Not at all! It’s covered in posters.'},
 {pic:'img/square-1844.jpg',alt:'Trafalgar Square in 1844',say:'Now find the place where the photographer was. The church must be on the left, and the column on the right.',clue:'Try the south-west corner of the square. Don’t go into the road.'}];
const FOOL=['Nelson came home in a barrel of brandy.','Nelson wore a black eye patch.','The artist who made the lions had a dead lion in his studio.'];
const WHO=[
 {t:'A priest from Egypt',no:'In hundreds of battles? Not a priest.'},
 {t:'The chess queen',ok:1},
 {t:'One of Nelson’s sailors',no:'Next to the king? A sailor stands on a ship.'},
 {t:'The chess king',no:'Him? He never says a word.'}];
const QUEEN={id:'who',call:[
  "You found me! Yes, it's me. The queen, from the chess set.",
  "Look at my right hand. I've been holding it to my face for more than eight hundred years. And everybody asks. Is she worried? Is she bored? Does her tooth hurt? No! I'm on the phone.",
  "Thank you for today. You've got very good eyes. And next time you see a queen on a chessboard, give her a wave. She won't wave back. Now you know why. Bye!"]};
