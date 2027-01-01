// The words of the test for ages 8 to 12, "I dare you". The secrets are recorded in audio/: change a secret here and its recording must be made again.
// find: three dares, easy to nearly impossible. doit: one dare away from the phone. secret: at most about 30 seconds. walk: one thing to try on a grown-up on the way.
const STOPS=[
{id:'rosetta',name:'The Rosetta Stone',place:'British Museum, Room 4',photo:'../british-museum/photos/rosetta.jpg',
 look:'A dark, broken slab in a glass case, covered in tiny writing.',
 find:[
  {d:'find a tiny bird.',clue:'Look near the top. It looks like this.',pic:'../british-museum/photos/rosetta-close.jpg',yes:'Most of those little pictures are sounds, like our letters.'},
  {d:'find the king’s name.',clue:'It’s in the picture writing at the top, inside a long ring.',pic:'img/ring.jpg',yes:'Only a royal name gets a ring like that.'},
  {d:'find some words in English.',clue:'Look at the thin sides of the stone, for faint white paint.',yes:'It says: captured in Egypt by the British Army in 1801. Most people never see it.'}],
 doit:{kind:'name',d:'write your name like a king.',done:'I’ve written it'},
 secret:['This stone is a message about a king called Ptolemy. He was only thirteen. It says the same thing in three kinds of writing.','But people forgot how to read the picture writing. For more than a thousand years, nobody on earth could read it!','Then somebody noticed that the last part was Greek. And people could still read Greek. So this stone cracked the code.'],
 eyes:'Keep your eyes on the stone.',
 walk:{kind:'Quiz your grown-up',lines:['How old was the king on the stone?','How many kinds of writing are on it?'],answers:['Thirteen!','Three.'],tip:'No clues. Not even if they beg.'}},
{id:'chess',name:'The Lewis Chessmen',place:'British Museum, Room 40',photo:'../british-museum/photos/chess-2.jpg',
 look:'A crowd of little cream-coloured people with big, worried eyes.',
 find:[
  {d:'find a soldier biting his own shield.',clue:'Look at the mouths. You want teeth!',pic:'../british-museum/photos/chess-close.jpg',yes:'People said that some warriors did that before a battle. They were called berserkers.'},
  {d:'find a bishop holding a book.',clue:'Bishops have tall, pointed hats. Most of them only hold a long stick with a curly top.',yes:'In even older chess sets, that piece wasn’t a bishop. It was an elephant!'},
  {d:'find out what a king’s hair looks like from behind.',clue:'Walk all the way round the case.',pick:['Long plaits','Short and curly','Hidden in a hood'],right:0,no:'Hmm. Go and look again.',yes:'Long plaits! Most people never walk round the back.'}],
 doit:{kind:'plain',d:'choose the piece that looks most like somebody in your family.',more:'Don’t say who it is. Point at the piece. Can they guess?',done:'Done it!'},
 secret:['Somebody carved these chess pieces more than eight hundred years ago, out of walrus tusks. Then they got lost, and turned up in the sand, on a Scottish island. But a few were missing.','In 1964, a man bought a funny little soldier for five pounds. His family kept it in a drawer.','In 2019, they found out what it was, and sold it. For seven hundred and thirty-five thousand pounds!'],
 eyes:'Keep your eyes on the little soldiers.',
 walk:{kind:'Tell a joke',lines:['Why does the chess king look so tired?'],answers:['He’s been up all knight.'],tip:'Wait for them to give up first.'}},
{id:'traf',name:'Nelson and the lions',place:'Trafalgar Square',photo:'../big-sights/photos/traf-2.jpg',
 look:'The tall column with a man on top and four giant lions round the bottom.',
 find:[
  {d:'find out which arm Nelson has lost.',clue:'Right up at the top. One sleeve is empty. Zoom in with a camera.',pick:['His right arm','His left arm'],right:0,no:'Careful! He’s facing you, so your left is his right.',yes:'His right arm. So he learned to write again, with his left hand.'},
  {d:'find the big bronze picture where Nelson dies.',clue:'There are four pictures, one on each side of the column. Try the side facing Whitehall, the wide road.',yes:'On the left is a Black sailor with a gun. Men from Africa, the Caribbean and America sailed with Nelson.'},
  {d:'find a lookout box for just one policeman.',clue:'South-east corner of the square. It looks like a fat stone lamp post with a door.',yes:'A policeman stood inside with a telephone, and watched the crowds.'}],
 doit:{kind:'then',d:'stand where this photographer stood, in 1844.',more:'Church on the left, column on the right. Stay on the square, never in the road.',clue:'Try the south-west corner.',done:'I’m in the right place'},
 secret:['The man who made these lions was really a painter. So he wanted a real lion to copy.','When one died at London Zoo, he had it brought to his studio. But he worked very slowly, and the lion began to rot. Imagine the smell!','In the end, Nelson stood up there for more than twenty years before his lions came.'],
 eyes:'Keep your eyes on the lions.',
 walk:{kind:'Fool your grown-up',lines:['Nelson came home in a barrel of brandy.','Nelson wore a black eye patch.','The man who made the lions had a dead lion in his studio.'],answers:['The lie is number 2. He couldn’t see with one eye, but he never wore a patch.'],tip:'Say all three with a straight face. Two are true, one is a lie. Can they find it?',list:1}}
];
const LEVEL=['Easy','Hard','Nearly impossible'];
/* the picture alphabet: our letters and the signs */
const SIGNS=[['A','𓄿'],['B','𓃀'],['CK','𓎡'],['D','𓂧'],['EI','𓇋'],['FV','𓆑'],['G','𓎼'],['H','𓉔'],['J','𓆓'],['L','𓃭'],['M','𓅓'],['N','𓈖'],['O','𓍯'],['P','𓊪'],['Q','𓈎'],['R','𓂋'],['S','𓋴'],['T','𓏏'],['UW','𓅱'],['Y','𓇌'],['Z','𓊃']];
