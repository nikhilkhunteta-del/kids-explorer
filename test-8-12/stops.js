// The words of the test for ages 8 to 12. In a story, [1:...] is a numbered line; lie says which one is the lie.
// the warm-up on the first page
const WARM={short:['Big Ben is the name of the clock tower.','Pelicans live in a park next to Buckingham Palace.','Buckingham Palace has 775 rooms.'],lie:1,truth:"Got it! Big Ben is the bell inside. The tower is called the Elizabeth Tower."};
const STOPS=[
{id:'rosetta',name:'The Rosetta Stone',place:'British Museum, Room 4',photo:'../british-museum/photos/rosetta.jpg',look:'../british-museum/photos/rosetta-2.jpg',
 find:'A dark, broken slab in a glass case of its own, covered in tiny writing.',
 story:[
  "Egypt, 2,200 years ago. The new king is called Ptolemy, and you don't say the P. [1:He's only thirteen.] He needs the priests on his side, so he does their temples some very big favours.",
  "In return, the priests have a message carved in stone. [2:It's a curse on anybody who moves it.]",
  "It didn't work! In 1799, French soldiers found the stone at an old fort. Two years later, the British beat the French, and took it.",
  "It has been in this museum almost ever since. But in the First World War, when bombs were falling on London, [3:the museum hid it in a station on an underground railway.]"],
 short:["The king was only thirteen.","The message is a curse on anybody who moves the stone.","The museum hid it in an underground station."],
 clue:"Look how much writing there is. How many words does a curse need?",lie:2,
 truth:"There's no curse. It's a thank-you letter from the priests. It says what a good king he is, and lists everything he did for their temples.",
 rest:[
  "So why is it the most famous stone in the world? Because it says the same thing three times: in hieroglyphs, in everyday Egyptian writing, and in Greek.",
  "For more than a thousand years, nobody alive could read hieroglyphs. All those tombs and temples were covered in words, and nobody knew what they said. But people could still read Greek!",
  "An Englishman, Thomas Young, worked out that some of the signs spelled the sounds of a king's name. Then a Frenchman, Jean-François Champollion, cracked the rest in 1822. One thank-you letter to a teenage king opened up three thousand years of Egypt.",
  "Now go round to the side of the stone, if you can. Look for faint white words, painted on by somebody in London: “Captured in Egypt by the British Army in 1801”."],
 argue:"Egyptians made it. The French found it. The British took it. Egypt has asked for it back. Who should have it?"},
{id:'chess',name:'The Lewis Chessmen',place:'British Museum, Room 40',photo:'../british-museum/photos/chess-close.jpg',look:'../british-museum/photos/chess.jpg',
 find:'A crowd of little cream-coloured people with big, worried eyes.',
 story:[
  "Norway, probably, more than 800 years ago. [1:Somebody picks up a walrus tusk] and a sharp knife, and carves a king. Then a queen, a bishop, and a knight on a chubby little horse. [2:Some of the soldiers are so wild that they're biting their own shields.]",
  "Then the whole crowd sets off across the sea, perhaps to be sold. And they vanish. Nobody knows why. Maybe a trader hid them from thieves, and never came back.",
  "For six hundred years, nobody sees them. Then, in 1831, they turn up on a Scottish island called Lewis, buried in the sand. There are enough pieces for at least four chess sets. [3:And buried with them is the red and white board they're standing on today.]"],
 short:["They're carved from walrus tusks.","Some of the soldiers are biting their shields.","The red and white board was buried with them."],
 clue:"Look at the board, not the people. Does it look 800 years old?",lie:3,
 truth:"No board was ever found. The one in the case is modern. But the red is a clever choice: when the pieces were dug up, some of them were stained red. So they probably played red against white.",
 rest:[
  "Why would you bite your own shield? In old Norse stories, there were warriors called berserkers. Before a battle, they worked themselves into such a rage that they howled, and bit their shields. When somebody “goes berserk”, that's where the word comes from.",
  "Now find a queen. All eight of them have one hand on their cheek. Are they worried? Bored? Thinking three moves ahead? Nobody knows.",
  "But here's the best part. Five of the big pieces were missing. In 1964, a man in Edinburgh bought a little carved warrior for five pounds. He didn't know what it was. His family kept it in a drawer.",
  "In 2019, an expert finally took a proper look. It was one of the missing five! It sold for £735,000. So four of them are still out there, somewhere."],
 argue:"You open a drawer at your gran's house, and there's one of the last four. Do you sell it, keep it, or give it to the museum? Be honest!"},
{id:'traf',name:'Nelson and the lions',place:'Trafalgar Square',photo:'../big-sights/photos/traf-2.jpg',look:'../big-sights/photos/traf-close.jpg',
 find:'The tall column with a man on top and four giant lions round the bottom.',
 story:[
  "October 1805. Britain is at war with France, and everything depends on one small, seasick man: Admiral Nelson. He has already lost an arm in battle, and the sight in his right eye. [1:He wears a black patch over it.]",
  "Off the coast of Spain, near Cape Trafalgar, he has 27 ships. The enemy has 33. Everybody expects him to line up side by side, and shoot. Instead, he sails straight into the middle of them. And it works! But an enemy with a gun, high up on a mast, picks him out and shoots him. Three hours later, he's dead. But he has won.",
  "His men want to take him home, and it will take weeks. [2:So they put his body in a barrel of brandy.]",
  "London builds him this column. The lions come much, much later. [3:The sculptor used a real dead lion from the zoo, and it began to rot.]"],
 short:["Nelson wore a black patch over his blind eye.","His body came home in a barrel of brandy.","The sculptor used a real dead lion, and it began to rot."],
 clue:"One of these you can check from here. Zoom in on Nelson with your phone's camera, or tap the photo.",lie:1,
 truth:"He never wore an eye patch. His blind eye looked almost the same as the other one, so people didn't always believe him! The patch was made up after he died. The brandy is true. And so is the smelly lion.",
 rest:[
  "Brandy stops things from rotting. The barrel was tied to the ship's mast, with a guard to look after it. Back in London, Nelson got one of the biggest funerals the city had ever seen.",
  "Now walk to the side of the column that faces down the wide road, Whitehall. There's a big bronze picture of the moment he was shot. Find the Black sailor on the left, holding a gun. He really belongs there. The men on Nelson's ship came from Africa, the Caribbean, America, and all over Europe.",
  "And the column nearly went on a journey of its own. In 1940, the Nazis were planning to invade Britain. They had a list of what to do when they won. One of the plans was to take Nelson's Column to pieces, and put it up in Berlin. They never got the chance."],
 argue:"Nelson is up there because he won a battle. If you could put one person on top of a column today, who would it be? And how would people know what they did?"}
];
