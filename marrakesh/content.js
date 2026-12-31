// All the words of Mishmish's Marrakesh trail
const GUIDE='Mishmish',PLACE='Marrakesh';
const ORDER=['kout','jemaa','tea','bahia','badi','souk','youssef','maj'];
const CREDITS=[['Koutoubia','Misa.stefanovic.07','CC BY-SA 4.0'],['Koutoubia, the top','JasmineartGallery','CC BY-SA 4.0'],['Koutoubia and palm trees','Jakub Hałun','CC BY 4.0'],['Jemaa el-Fna at sunset','Herokk','CC BY-SA 4.0'],['Teapot and glass','الحمازي','CC BY-SA 4.0'],['Bahia Palace hall','Dahbi fatima zahrae','CC BY-SA 4.0'],['Lane to El Badi','Draceane','CC BY-SA 4.0'],['Jemaa el-Fna','Jakub Hałun','CC BY 4.0'],['Juice cart, El Badi Palace','Draceane','CC BY-SA 4.0'],['Tea on a tray','Munfarid1','CC BY-SA 4.0'],['Glass of mint tea','Adam Harangozó','CC BY-SA 4.0'],['Bahia Palace garden','Dahbi fatima zahrae','CC BY-SA 4.0'],['Bahia Palace ceilings','Vassia Atanassova (Spiritia)','CC BY-SA 4.0'],['Storks on the nest','Jakub Hałun','CC BY 4.0'],['Storks on the wall','Elgaard','CC BY-SA 4.0'],['Dyers\' souk','Laurenz','CC BY-SA 2.5'],['Red wool','Urbain J. Kinet','no known restrictions'],['Ben Youssef courtyard','Ymblanter','CC BY-SA 4.0'],['Ben Youssef tiles','Elena Tatiana Chis','CC BY-SA 4.0'],['Majorelle blue house','FriedrichFrisch','CC BY-SA 4.0'],['Majorelle cactuses','Thibdx','CC BY 4.0'],['Majorelle pots','Luc Viatour','CC BY-SA 3.0']];
const AREAS={square:'Around the main square',south:'South: the palaces',north:'North: the souks',new:'New town (short taxi)',any:'Any café, any time'};
// ll: [lat, lon] of the place; r: how close (metres) counts as "here"
// which part of each photo shows in the square card (the whole photo opens with a tap)
const FX={'kout-2':'50% 40%','jemaa-2':'50% 70%','tea-2':'50% 60%','bahia-2':'50% 40%','badi-2':'50% 60%',kout:'88% 30%','kout-close':'50% 0%',jemaa:'72% 60%','jemaa-close':'32% 50%',tea:'50% 90%','tea-close':'50% 60%',bahia:'50% 50%','bahia-close':'12% 50%','bahia-win':'50% 45%',badi:'22% 40%','badi-close':'42% 20%','badi-win':'25% 30%',souk:'40% 50%','souk-close':'50% 15%',youssef:'50% 70%','youssef-close':'50% 50%',maj:'50% 60%','maj-close':'50% 25%','maj-win':'85% 60%'};
const STOPS=[
{id:'kout',photo:'kout',close:'kout-close',open:[8,20],area:'square',name:'The Koutoubia Tower',es:'Koutoubia · الكتبية',stamp:'PATTERN SPOTTER',icon:'🕌',ll:[31.6237205,-7.9936196],r:75,gps:'good',
 short:"Koutoubia",did:"Found the tower's patterns",here:"We're here! This is the tall, tall Koutoubia tower.",
 back:"Do you remember what goes round and round inside the Koutoubia tower? Ramps!",
 q:{"at": "before", "say": "Quick question! What did people sell around this tower, long ago?", "opts": [["🐟", "Fish", 0], ["📚", "Books", 1], ["👟", "Shoes", 0]]},
 quiz:["The Koutoubia tower has no stairs inside. So how did people get to the top?", "Up ramps, going round and round inside the tower."],
 // for the grown-up
 hist:["Built by the Almohad ruler Abd al-Mu'min. The first mosque here was begun in about 1147. It was rebuilt right next to the first one around 1158, and the tower was probably finished by about 1195.", "The tower is 77 metres tall, counting the spire. It was the model for two others: the Giralda in Seville and the Hassan Tower in Rabat.", "Koutoubia comes from the Arabic word for booksellers, who had their stalls around it."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["kout-2"],
 where:"The big square in front of the Koutoubia, the tallest tower in the old town, a few minutes' walk from the main square. Stand far enough back to see the very top.",
 see:["A tall, square, sand-coloured tower with golden balls on the tip","A wide open paved square, with palm trees"],
 wrong:"If the tower is small and right above a narrow street, that's another mosque.",
 more:"Look from outside only: visitors who aren't Muslim can't go into the mosque. The gardens behind it are good for a run around.",
 answers:["Spot it: the golden balls on the spike at the very top. Guidebooks disagree on whether to count three or four, because the top one is tiny.","Challenge: green tiles in bands near the top, criss-cross lines just under them, and curvy arches round the windows."],
 ask:"Which pattern did you like best? Why?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"This is the Koutoubia tower. It's more than eight hundred years old!",spotted:"You found the golden balls!",fact:"Inside, there are ramps instead of stairs!", story2:"It belongs to a mosque, a place where Muslims pray. People say the first one pointed the wrong way!"},
 story:"Look up, up, up! This is the Koutoubia tower. It's more than eight hundred years old. Long ago, people sold books all around here, and that's how it got its name. You can see this tower from all over the city. So if you ever feel lost, look for the tower. That's what cats do!",
 story2:"This tower belongs to a mosque. That's a place where Muslims pray, and Muslims are people who follow a religion called Islam. Two sultans built it, one after the other. A sultan is a Muslim king. Can you see the old walls on the ground? That was their first mosque! People say it pointed the wrong way, so they built another one, right next door. Even kings get it wrong sometimes! Five times a day, a voice calls from the tower: it's time to pray. If you hear it, stop and listen. My ears go up all by themselves!",
 spot:{say:"Look at the very tip of the tower. Can you spot some golden balls, one on top of the other?",btn:'I spotted them!',cap:'Look at the spike on the very top.'},
 spotted:"You found them! There's an old story that a sultan's wife gave her golden jewellery to make one of them. Nobody knows if it's true!",
 steps:[{k:'list',pic:'kout-close',min:3,cap:'Look up at the real tower too!',say:"This tower is covered in patterns! Can you find all three? Tap each one when you see it!",items:[['','Green tiles','k-tiles'],['','Criss-cross lines','k-cross'],['','Curvy arches','k-arch']],btn:"Found them all!"}],
 fact:"Here's a secret! Inside this tower there are ramps, instead of stairs. They go round and round, up and up!",
 pose:"Photo time! Put your hands together, high above your head. You're a tall, tall tower! Now say hello: salam!"},
{id:'jemaa',photo:'jemaa',close:'jemaa-close',open:[10,22],area:'square',name:'The Noisy Square',es:'Jemaa el-Fna · جامع الفنا',stamp:'SUPER EARS',icon:'🥁',ll:[31.6259521,-7.9890491],r:95,gps:'good',
 short:"Noisy Square",did:"Listened with super ears",here:"We're here! I call this place the Noisy Square. You'll soon hear why!",
 back:"Do you remember what you heard in the Noisy Square? Tell me one sound!",
 quiz:["What does the word bezzaf mean?", "Lots and lots! This square has bezzaf sounds."],
 // for the grown-up
 hist:["The square is about as old as the city, which was founded in the 11th century. Its name may mean “mosque of ruins”, after a mosque here that was never finished or fell down. Nobody is sure.", "It has been protected since 1922. In 2001 UNESCO honoured it for its living traditions: the storytellers, musicians and performers, not the buildings."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["jemaa-2"],
 where:"The huge open square in the middle of the old town. Stop at the edge, near the orange juice carts. Late afternoon is best, when the food stalls are being set up.",
 see:["A huge, flat, open space full of people","Green umbrellas, and carts piled high with fruit"],
 wrong:"If you're in a narrow covered street, you're in the souks: the square is to the south.",
 more:"Keep well away from the snake charmers and the men with monkeys: the animals are often badly treated, and they ask for money for photos. Hold hands: it's crowded, and bikes cross the square.",
 answers:["Spot it: the juice carts stand in long rows.","Challenge: any sounds are fine. Hold your child's hand while their eyes are shut.", "For two: you tell a story together, one bit each."],
 ask:"What was the funniest sound you heard?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"This is Jemaa el-Fna, the noisiest square in Marrakesh!",spotted:"Yum, you found one!",fact:"Bezzaf means lots and lots. What super ears!", story2:"Storytellers stopped at the most exciting part. So everybody had to come back tomorrow!"},
 story:"This is Jemaa el-Fna, the biggest, busiest, noisiest square in Marrakesh! For hundreds of years, people have come here to tell stories, play music and eat. In the daytime, it's a bit sleepy. But when the sun goes down, it wakes up, with drums, singing and dinner!",
 story2:"The best part is the storytellers. Long ago, there was no television and no phone. So people sat on the ground in a big circle, and one person told a story. It had kings in it, and tricks, and talking animals. And just when it got really exciting, the storyteller stopped! If you wanted to know what happened next, you had to come back tomorrow. Clever, isn't it? I only ever came for the fish.",
 spot:{say:"Can you spot a cart piled high with oranges? They squeeze them into juice, right in front of you!",btn:'I spotted one!',cap:'The carts look like this.'},
 spotted:"Yum, you found one! All those oranges look just like me, rolled up in a ball.",
 steps:[{k:'still',pic:'jemaa',secs:10,pose:'listen',say:"Now a listening challenge! Stand still, hold your grown-up's hand, and close your eyes. What can you hear? Tap go!",done:"Open your eyes!"},
  {k:'list',pic:'jemaa',min:1,pose:'listen',say:"What did you hear? Tap everything!",items:[['🥁','Drums'],['🎶','A flute'],['🗣️','People talking'],['🛵','A motorbike'],['🐦','Birds'],['🐴','A horse']],btn:"That's what I heard!"},
  {k:"do",x:1,two:1,pose:"encourage",say:"Now you're the storytellers! You start: once upon a time, there was a cat who... and say one thing. Your grown-up says the next bit. Then you, then your grown-up. Can you finish the story before I fall asleep?",btn:"The end!"}],
 fact:"What super ears! In Morocco, the word for lots and lots is bezzaf. This square has bezzaf sounds! They're so special that the whole world has promised to look after them.",
 pose:"Photo time! Pretend to play a great big drum. Boom, boom, boom!"},
{id:'tea',photo:'tea',close:'tea-close',open:[9,22],area:'any',name:'Mint Tea Time',es:'Atay · أتاي',stamp:'TEA TASTER',icon:'🫖',ll:null,r:0,gps:'none',
 short:"Mint tea",did:"Said shukran for mint tea",here:"Sit down, explorer. It's mint tea time!",
 back:"Do you remember how to say thank you in Arabic? Shukran!",
 q:{"at": "before", "say": "Quick question! In Morocco, what does a glass of mint tea mean?", "opts": [["🤗", "Welcome!", 1], ["👋", "Goodbye!", 0], ["😴", "Good night!", 0]]},
 quiz:["How do you say thank you in Arabic?", "Shukran!"],
 // for the grown-up
 hist:["Tea isn't from Morocco: Chinese green tea came by ship, through traders, in the 18th and 19th centuries, and slowly became everybody's drink.", "You may hear that British merchants brought it here when the Crimean War closed their usual ports. It's a popular story, but a historian of Moroccan tea found no proof for it."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["tea-2"],
 where:"Any café or rooftop, whenever you want a rest. Ask for one mint tea (in French: un thé à la menthe). Ask them to pour it at the table, from high up.",
 see:["A teapot and small glasses","Fresh green mint"],wrong:"",
 more:"It's very hot, and usually very sweet: you can ask for sugar on the side. It's made with green tea, so there's some caffeine: a small, cooled-down taste is plenty for a child. No tea for your child? Watching it being poured is enough.",
 answers:["Spot it: mint leaves in the glass or the teapot.","Challenge: small bubbles on top, made by pouring from high up. If they didn't pour it, you can."],
 ask:"What did the tea smell like?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"In Morocco, mint tea means: welcome, come and sit down!",spotted:"There they are! Careful, it's hot!",fact:"Pouring from high up makes the bubbles!"},
 story:"Teatime! In Morocco, a glass of mint tea means: welcome, come and sit down. People here call it atay. It's made with green tea, lots of fresh mint, and usually lots and lots of sugar!",
 spot:{say:"Look for the mint. Can you spot green leaves, in the glass or in the teapot?",btn:'I spotted them!',cap:'Mint leaves look like this.'},
 spotted:"There they are! Have a little sniff. Careful, it's hot!",
 steps:[{k:'do',pic:'tea',pose:'tea',say:"Now watch the tea being poured. The teapot goes up, up, up, like a waterfall! Then look in the glass. Can you see tiny bubbles on top?",btn:'I see bubbles!'},
  {k:'do',pic:'tea-close',pose:'wave',say:"Now say thank you in Arabic, to the person who brought it. Say it with me: shukran!",btn:'Shukran!'}],
 fact:"What good manners! Pouring from high up makes the bubbles, and it cools the tea down too. If there are no bubbles, some people say it isn't ready yet!",
 pose:"Photo time! Pretend to pour some tea, from high, high above your head!"},
{id:'bahia',photo:'bahia',close:'bahia-close',win:'bahia-win',open:[9,16.3],area:'south',name:'The Brilliant Palace',es:'Bahia Palace · قصر الباهية',stamp:'CEILING JUDGE',icon:'🎨',ll:[31.6217067,-7.9819688],r:110,gps:'ok',
 short:"Bahia",did:"Judged the palace ceilings",here:"We're here! I call this one the Brilliant Palace.",
 back:"Do you remember what nobody could take away from the Bahia Palace? The ceilings!",
 quiz:["What does the word Bahia mean?", "Brilliant!"],
 // for the grown-up
 hist:["Begun around 1860 by Si Musa, the sultan's grand vizier (his chief minister). His son Ba Ahmed made it much bigger between 1894 and 1900, when he was running the country for a very young sultan.", "The Brilliant is said to have been the name of his favourite wife. When Ba Ahmed died in 1900, the sultan had the furniture taken away within hours."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["bahia-2"],
 where:"The entrance is on Rue Riad Zitoun el Jdid, about 15 minutes' walk from the main square. Go through the garden path to the first rooms with painted ceilings.",
 see:["A shady garden with tall trees and a tiled floor","Rooms all round it, with painted wooden ceilings"],
 wrong:"If the palace has no roof and is mostly bare walls, you're at El Badi, the other palace.",
 more:"Usually open 9:00 to 17:00. Google lists Friday as 9:00 to 12:00, so check if you're going on a Friday. Bring cash. It's busiest from mid-morning. Some rooms may be closed for repairs.",
 answers:["Spot it: painted flowers are on most of the ceilings.","Challenge: any ceiling your child likes. There's no wrong answer.", "For two: lead your child by the hand into another room, eyes shut. Watch for steps. Then swap.", "Little missions, all optional: the biggest room outside; coloured windows; the cosy corner; the garden inside a house. Each has a note for you on its screen."],
 ask:"If you had a palace, what would you paint on the ceiling?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"Welcome to the Bahia Palace! Bahia means brilliant.",spotted:"Every flower was painted by hand!",fact:"In Morocco, beautiful is zween. Say it: zween!", story2:"The new sultan was only a boy. So his helper, Ba Ahmed, ran the whole country, and built this!"},
 story:"Welcome to the Bahia Palace! Bahia means brilliant. It belonged to the sultan's most important helper. A sultan is a kind of king. This palace has about a hundred and fifty rooms! I've had a nap in nearly all of them.",
 story2:"The helper was called Ba Ahmed. More than a hundred years ago, the old sultan died, and the new sultan was only a boy. A boy, in charge of a whole country! So Ba Ahmed ran it for him. And he got very, very rich. He kept adding more rooms, and more courtyards, until his palace grew into a maze! And look: there's hardly any upstairs. People say Ba Ahmed was a very big man, and he didn't like climbing. I agree with him. Stairs are for dogs.",
 spot:{say:"Look up at the ceiling. Can you spot flowers, painted on the wood?",btn:'I spotted flowers!',cap:'Look straight up.'},
 spotted:"Beautiful! Every flower was painted by hand. And the wood comes from cedar trees, up in the mountains.",
 steps:[{k:'do',pic:'bahia',pose:'point',say:"Now you're the judge! Walk through the rooms, and look up in every one. When you find the best ceiling in the whole palace, stand right under it!",btn:'This is the best one!'},
  {k:'pick',pic:'bahia-close',any:1,pose:'think',say:"Why did it win?",opts:[['🌈','The colours'],['✴️','The patterns'],['🌸','The flowers'],['😮','It just did!']]},
  {k:"do",x:1,two:1,pose:"encourage",say:"Lost in the palace! Close your eyes. Your grown-up is your guide: they hold your hand, and walk you slowly into another room. Now open your eyes. What's the first thing you see? Then swap, and you be the guide!",btn:"We both had a go!"},
  {k:"minis",x:1,say:"This palace is huge! So here are four little missions. Do one, or two, or all four!",
   items:[["🐾","The biggest room outside","It's about 50 by 30 metres. Any number is right."],
    ["🌈","Coloured windows","Look in the rooms round the small and large garden courtyards. Best on a sunny day."],
    ["🔥","The cosy corner","Several big rooms have one, against the wall."],
    ["🌳","The garden inside a house","The large riad has tall trees; the small one has orange trees."]],
   lines:{m1:"Find the giant courtyard with the white marble floor. Now walk from one side to the other, with your quietest cat steps. How many steps did you take?",
    m2:"Find a window with coloured glass. Is the sun shining through it? Put your hand in the light. What colour are you now?",
    m3:"Even hot places get cold at night! Can you find a fireplace, covered in tiny tiles?",
    m4:"Find a garden with a house all around it. It's called a riad. Say it with me: ree-ad! Which tree would you like to have in your bedroom?"}}],
 fact:"Good judging! Long ago, people took all the furniture away. But nobody could take the ceilings! In Morocco, beautiful is zween. Look up and say it: zween!",
 pose:"Photo time! Look straight up, and show me your biggest wow face!"},
{id:'badi',photo:'badi',close:'badi-close',win:'badi-win',open:[9,16.3],area:'south',name:"The Storks' Palace",es:'El Badi Palace · قصر البديع',stamp:'CLACKY BEAK',icon:'🪺',ll:[31.6182364,-7.9858623],r:120,gps:'good',
 short:"El Badi",did:"Stood on one leg like a stork",here:"We're here! I call this one the Storks' Palace. I wonder if they're home?",
 back:"Do you remember how a stork says hello? Clack, clack, clack!",
 q:{"at": "after", "say": "Quick question! What do storks do, instead of singing?", "opts": [["🎵", "They whistle", 0], ["👏", "They clap their beaks", 1], ["🦁", "They roar", 0]]},
 quiz:["What sound does a stork make with its beak?", "Clack, clack, clack! It claps its beak."],
 // for the grown-up
 hist:["Sultan Ahmad al-Mansur began it in 1578, just after a great victory over Portugal, and it was finished in 1593. El Badi means “the incomparable”.", "In about 1707 Sultan Moulay Ismail had it stripped, and used the materials for his own palace in Meknes.", "The Koutoubia's first pulpit, a masterpiece of carved wood, is kept here."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["badi-2"],
 where:"The ruined palace in the Kasbah, near Place des Ferblantiers. Go in, and walk through to the giant open courtyard.",
 see:["Orange trees growing in big sunken gardens","High, bare walls the colour of sand, with no roof"],
 wrong:"If you see painted ceilings, you're at the Bahia Palace.",
 more:"Usually open 9:00 to 17:00. Bring cash. The garden beds are deep drops with no fence, so hold hands near the edges. The storks may be away in winter, but the nests stay all year.",
 answers:["Spot it: the nests are big heaps of sticks on top of the walls.","Challenge: standing on one leg. Wobbling is allowed.", "For two: your child is the sultan and shows you round. You say “wow” every time. Then swap.", "Little missions, all optional: the giant pool; the garden down below; the underground rooms; the stork lookout. Each has a note for you on its screen."],
 ask:"What do you think this palace looked like when it was covered in gold?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"Long ago, this palace shone with gold. Somebody still lives here!",spotted:"That's a stork's nest!",fact:"A stork is called a lak-lak. Say it fast!", story2:"A sultan is a Muslim king. This one was so rich that people called him the Golden One!"},
 story:"Long ago, this palace shone with gold and marble. It took about twenty-five years to build! Then another sultan came along, and took all the shiny things away, for his own palace. Now only the walls are left. But somebody still lives here!",
 story2:"This palace belonged to a sultan called Ahmad. A sultan is a Muslim king. He came to the throne after a very big battle, more than four hundred years ago. And he got so rich that people called him the Golden One! He wanted every visitor to say: wow! El Badi means there is nothing else like it. In the middle, there was a pool as long as seven big buses in a line. And the gardens were down low, so the tops of the trees were by your feet. You could pick an orange without stretching!",
 spot:{say:"Look along the tops of the walls. Can you spot a giant nest, made of sticks?",btn:'I spotted a nest!',cap:'The nests look like big piles of sticks.'},
 spotted:"That's a stork's nest! Storks are big white birds with long legs. They come back to the same nest, and make it bigger every year. If nobody's home, they've gone travelling!",
 steps:[{k:'still',pic:'badi-close',secs:10,pose:'celebrate',say:"Storks don't sing. They clap their beaks! So be a stork. Stand on one leg, and make your arms go clack, clack, clack! Can you do it for ten seconds? Tap go!",done:"Ten seconds! What an excellent stork."},
  {k:"do",x:1,two:1,pose:"encourage",say:"Be the sultan and the visitor! You're the sultan. Stand up tall, and point: here was my golden wall! Here was my giant pool! Your grown-up is the visitor, and has to say wow every time. Then swap!",btn:"Wow! We did it!"},
  {k:"minis",x:1,say:"There's so much to explore here! Four little missions. Do one, or two, or all four!",
   items:[["👋","The giant pool","Hold hands: there are deep drops with no fence. The pool is about 90 metres long."],
    ["🍊","The garden down below","Hold hands: the gardens are deep drops with no fence. There are four, two on each side of the pool."],
    ["🔦","The underground rooms","Only if they're open today. Dark and uneven: hold hands."],
    ["🐦","The stork lookout","Only if the terrace is open. High walls: hold hands."]],
   lines:{m1:"Find the long, long pool in the middle. Hold your grown-up's hand, and stand at one end. Look at the people at the other end. Are they tiny? Give them a big wave!",
    m2:"Look down! The orange trees grow lower than the path. Can you find a place where you're taller than a tree?",
    m3:"There are rooms under the ground here! Go down with your grown-up. Is it colder? Say hello, very quietly. Does anyone answer?",
    m4:"Climb up to the terrace with your grown-up. Now you're as high as a stork! Can you see the big tower, the Koutoubia?"}}],
 fact:"In Arabic, a stork is called a lak-lak. It sounds just like a clapping beak! Say it fast: lak-lak, lak-lak, lak-lak!",
 pose:"Photo time! Stand up tall like a sultan, and show everyone your giant palace!"},
{id:'souk',photo:'souk',close:'souk-close',open:[10,18.5],area:'north',name:'The Rainbow Market',es:'Souk Sebbaghine · سوق الصباغين',stamp:'COLOUR HUNTER',icon:'🧶',ll:[31.6299774,-7.9890286],r:85,gps:'poor',
 short:"Rainbow Market",did:"Asked the price: bsh-hal?",here:"We're here! I call this place the Rainbow Market. Stay close to your grown-up!",
 back:"Do you remember what hangs over your head in the Rainbow Market? Coloured wool!",
 quiz:["What do you say in Morocco, to ask how much something costs?", "Bsh-hal?"],
 // for the grown-up
 hist:["Souk Sebbaghine means the dyers' market: this is where the city's wool, cotton and silk were dyed. Each craft has its own part of the souks, like the blacksmiths and the slipper makers.", "The colours used to come from nature, such as indigo (blue), cochineal (red) and henna (orange). Most dyes today are made in factories, and much of the souk now sells scarves and wool."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["souk-close"],
 where:"The dyers' souk, near the Mouassine fountain. From the fountain, go through the archway next to it, and look up for wool and scarves hanging over the street.",
 see:["Bunches of coloured wool or scarves hanging above your heads","A narrow street with small shops on both sides"],
 wrong:"If you see mostly slippers, lamps or spices, you're close: ask a shopkeeper for «Souk Sebbaghine» or «Souk des Teinturiers».",
 more:"GPS is often wrong in these narrow streets, so trust the photo. Bikes come fast: walk close to the wall and hold hands. If someone offers to guide you, they'll usually want paying: a smile and «la, shukran» (no, thank you) is enough.",
 answers:["Spot it: look above the shops.","Challenge: any three colours. Then your child asks the price of something small. You don't have to buy it.", "For two: I spy, with colours. Three guesses each."],
 ask:"What would you buy if you had a hundred dirhams?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"Welcome to the souks! A souk is a market.",spotted:"It's like a rainbow on a washing line!",fact:"You're a real market explorer!", story2:"Long ago, the colours came from plants, stones and even insects!"},
 story:"Welcome to the souks! A souk is a market. There are hundreds of little shops, squeezed into twisty streets, like a maze. This part belongs to the dyers. They dip wool into big pots of colour, then hang it up high to dry.",
 story2:"Where do the colours come from? Long ago, from plants, and stones, and even insects! Yellow came from a plant called saffron. Red came from the roots of another plant. And blue came from a plant called indigo. The wool goes into a hot pot looking white and boring, and comes out bright, bright yellow. The dyers' arms used to turn that colour too! I fell in once. I was a green cat for a week.",
 spot:{say:"Look up! Can you spot coloured wool or scarves, hanging over your head?",btn:'I spotted some!',cap:'Look up, above the shops.'},
 spotted:"There they are, like a rainbow on a washing line! I love wool. I'm not allowed to play with it any more.",
 steps:[{k:'list',pic:'souk',min:3,grid:1,pose:'wool',say:"Colour hunt! Hold your grown-up's hand, and walk slowly. How many of these can you find?",items:[['🔵','Blue'],['🔴','Red'],['🟡','Yellow'],['🟢','Green'],['🟠','Orange'],['🟣','Purple']],btn:'I found my colours!'},
  {k:'do',pic:'souk-close',pose:'talk',say:"Now be brave! Find something you like, and ask how much it costs. In Morocco, you say: bsh-hal?",btn:'I asked!'},
  {k:"do",x:1,two:1,pose:"encourage",say:"Guess my colour! Look around and choose something. Say: I can see something blue! Your grown-up has three guesses. Then swap!",btn:"We did it!"}],
 fact:"You're a real market explorer! Here, people like to chat about the price. They say a number, you say a smaller one, and everybody smiles at the end.",
 pose:"Photo time! Find your favourite colour, and point to it with both hands!"},
{id:'youssef',photo:'youssef',close:'youssef-close',open:[9,16],area:'north',name:'The Star School',es:'Ben Youssef Madrasa · مدرسة ابن يوسف',stamp:'STAR MAKER',icon:'✴️',ll:[31.6320537,-7.9862761],r:75,gps:'poor',
 short:"Star School",did:"Drew a zellij star",here:"We're here! I call this place the Star School.",
 back:"Do you remember what the students slept in at the Star School? Tiny rooms!",
 quiz:["What are the little star tiles at the Star School called?", "Zellij (zeh-leezh)."],
 // for the grown-up
 hist:["A madrasa is a school for religion and law. Sultan Abdallah al-Ghalib had this one rebuilt in 1564 and 1565, and it was one of the biggest in North Africa. It has about 130 rooms; people say up to 900 students lived here.", "It closed as a school in 1960 and opened to visitors in 1982. After a long repair, it opened again in 2022."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["youssef-close"],
 where:"North of the souks, next to the Marrakesh Museum. Buy your ticket, and go straight through to the courtyard with the pool.",
 see:["A white marble courtyard with a shallow pool in the middle","Coloured tiles low on the walls, lacy carving above, dark wood on top"],
 wrong:"If there's a giant hanging lamp in a covered courtyard, you're next door, in the Marrakesh Museum.",
 more:"Opens at 9:00; closing time is listed as anything from 16:30 to 19:00, so go in the morning. Cash only. The little rooms are upstairs: low doorways and steep steps.",
 answers:["Spot it: stars are all over the tiles, at child height. Look, don't touch.","Challenge: draw anything, the screen turns it into a star. Then find a student's room (upstairs has the best ones).", "For two: a memory game. Each of you repeats the line and adds a bit."],
 ask:"Would you like to sleep in one of those tiny rooms?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"Shh, soft paws! This was a school, more than four hundred years ago.",spotted:"You found a star! These tiles are called zellij.",fact:"A book is a kitab. The students had lots of them!", story2:"They learned the Quran, the holy book of Islam. They said it out loud, until they knew it by heart!"},
 story:"Shh, soft paws! This was a school, more than four hundred years ago. Hundreds of students lived here, far away from home. They learned, they ate, and they slept, all in this one building. I bet one of them had a cat.",
 story2:"What did they learn? They learned the Quran, by heart! That's the holy book of Islam, the religion that Muslims follow. They said the words out loud, again and again, until they knew them. So this quiet place was full of voices! They learned about laws too, so they could help people decide what was fair. A sultan, a Muslim king, built it for them. Their rooms were tiny. No toys! And in the middle is a pool, for washing before they prayed. It's very good for looking at yourself. Trust me.",
 spot:{say:"Look at the little tiles, low down on the walls. Can you spot a star?",btn:'I spotted a star!',cap:'Look for a shape like this.'},
 spotted:"You found one! Every tiny piece was cut by hand, and fitted together like a jigsaw. These tiles are called zellij. Say it with me: zeh-leezh!",
 steps:[{k:'draw',pic:'youssef-close',pose:'paint',say:"Now make your own star! Draw on my screen with your finger, and watch what happens.",btn:'My star is finished!'},
  {k:'do',pic:'youssef',pose:'point',say:"One more thing! Can you find a tiny room where a student slept? Peek inside. Would your bed fit in there?",btn:'I found one!'},
  {k:"do",x:1,two:1,pose:"encourage",say:"Learn by heart, like the students! Say a line, any line, like: my cat is orange and very clever. Your grown-up says it back, and adds a bit. You say it all, and add a bit more. How long can you make it?",btn:"We learned it!"}],
 fact:"There are about a hundred and thirty of those little rooms! In Arabic, a book is a kitab. The students here had lots of them.",
 pose:"Photo time! Sit down like a student, and pretend to read a giant book!"},
{id:'maj',photo:'maj',close:'maj-close',win:'maj-win',open:[8,17.5],area:'new',name:'The Bluest Garden',es:'Jardin Majorelle · حديقة ماجوريل',stamp:'PAINTER EYES',icon:'🌵',ll:[31.6412031,-8.0032397],r:95,gps:'good',
 short:"Majorelle",did:"Found the bluest blue",here:"We're here! I call this place the Bluest Garden.",
 back:"Do you remember who made the Bluest Garden? A painter!",
 q:{"at": "before", "say": "Quick question! What is this special blue called?", "opts": [["🍌", "Banana blue", 0], ["🐱", "Mishmish blue", 0], ["💙", "Majorelle blue", 1]]},
 quiz:["What was the name of the painter who made the blue garden?", "Jacques Majorelle."],
 // for the grown-up
 hist:["The French painter Jacques Majorelle bought a palm grove here in 1923 and spent decades on the garden. After he died in 1962 it was left to fall apart.", "In 1980 the fashion designer Yves Saint Laurent and his partner Pierre Bergé bought it, to save it from builders. A foundation looks after it now."],
 // more photos that take turns on the arrival, story and directions screens
 pics:["maj-close"],
 where:"In the new town, about 10 minutes by taxi from the main square. The entrance is on Rue Yves Saint Laurent. Go in, and follow the path to the bright blue house.",
 see:["A bright blue house with a pool in front","Tall cactuses and yellow pots"],
 wrong:"If you're at a big brick building with no garden, that's the Yves Saint Laurent Museum, a few doors away.",
 more:"Tickets are sold online only, at tickets.jardinmajorelle.com, with a time slot. Book before you go. Open from 8:00.",
 answers:["Spot it: the tall cactuses are near the blue house. No touching: they're sharp.","Challenge: any blue your child chooses."],
 ask:"If you made your own colour, what would you call it?",
 // the short words shown in the box; Mishmish says all of story, spotted and fact
 box:{story:"A painter made this garden. This colour is called Majorelle blue!",spotted:"That's a big one!",fact:"You've got a painter's eyes! Blue is az-rak.", story2:"He brought plants from all over the world. Later, two friends saved the garden!"},
 story:"Wow, what a colour! A painter called Jacques Majorelle made this garden. He loved blue so much that he made his very own, and painted his house with it. Now that blue is named after him. It's called Majorelle blue!",
 story2:"Jacques came from France, and he looked after this garden for forty years. Forty! He brought plants from all over the world: bamboo, palm trees, and a cactus that looks like a hedgehog. After he was gone, the garden was forgotten. The plants went wild, and somebody wanted to build a hotel here! But two friends came for a walk every day, and loved it. So they bought it, and painted it blue again. That's what I call good friends.",
 spot:{say:"Can you spot a cactus that's taller than your grown-up? Look, but don't touch. A cactus is even pricklier than a cross cat!",btn:'I spotted one!',cap:'Some of them are as tall as a house.'},
 spotted:"That's a big one! There are about three hundred kinds of plants here, from all over the world.",
 steps:[{k:'do',pic:'maj',pose:'point',say:"Now a blue hunt! Walk round the garden, and find the bluest blue of all. When you find it, stand right next to it!",btn:'I found the bluest!'},
  {k:'pick',pic:'maj',any:1,pose:'think',say:"What was it?",opts:[['🏠','A wall'],['🏺','A pot'],['⛲','A fountain'],['💙','Something else']]}],
 fact:"You've got a painter's eyes! In Arabic, blue is az-rak. Once, this garden was nearly knocked down. But two friends bought it, and saved it for everybody.",
 pose:"Photo time! Stand next to the bluest blue, and freeze, like a painting!"}
];
// the big story, told once before the first stop: picture, name, what the guide says, short words
const TALE=[
 ["⛺","Tents","Before we start, here's the big story. Nearly a thousand years ago, there was no city here. Just flat, empty land! Then people came from the desert, and put up their tents. They were Muslims: people who follow a religion called Islam.","Nearly a thousand years ago, there was no city here. Just people from the desert, in tents!"],
 ["🧱","The Red City","The tents turned into houses. The people made them out of red earth, and built a long red wall all the way round. That's why Marrakesh is called the Red City!","They built houses and walls out of red earth. That's why Marrakesh is called the Red City!"],
 ["👑","The sultans","Soon a king lived here. A Muslim king is called a sultan. Lots of sultans came, one after another. They built a tall tower, a big school, and a palace covered in gold!","A sultan is a Muslim king. The sultans built a tall tower, a school, and a golden palace!"],
 ["🐈","Today","Today, Morocco still has a king. And lots of families still live inside the old red walls, with their shops, and their donkeys, and their cats. So come and see what the sultans left behind!","Morocco still has a king today. Come and see what the sultans left behind!"]
];
const SAY={
 welcome:"Welcome to Marrakesh! Today, we're exploring a city of tall towers, palaces and twisty streets. But who's talking? Can you guess? Here's a clue. I've got whiskers, soft paws, and a very long tail!",
 reveal:"Surprise! It's me!",ask:"Now it's your turn. What's your name?",nice:"What a lovely name!",
 bye:"What a day, explorer! Look what you did!",'bye-early':"What a day, explorer! Look what you did!",
 wrong:"Nearly! Have a little think, and try again.",right:"That's right! Clever you!",
 quiz:"Bonus challenge! Let's quiz your grown-up. I'll ask the questions. Do they know the answers?",
 'quiz-right':"They got it right! Clever grown-up!",'quiz-wrong':"Oh dear! You know more than your grown-up!",
 hello:"Meow! I'm Mishmish. I'm a street cat, and I know every corner of Marrakesh. Mishmish means apricot. Can you guess why? Look at my fur!",
 how:"Here's how we explore! First, I tell you a story. Next, you spot something. Then comes a challenge. And last, a photo of you!",
 how2:"Every stop wins you a stamp, and lots of stars. At the end, you get your very own explorer certificate.",
 cats:"One more thing. You'll see lots of cats in Marrakesh, and they're all my cousins! You can say hello, but don't stroke them. Ready? Yalla! That means: let's go!",
 wake:"Meow! I'm awake!",
 stamp:"Here's your stamp!",
 missing:"It's hiding today! Never mind. Old places need a rest sometimes. The stamp is still yours!",
 photo:"What a brilliant photo!",
 handover:"Time for my catnap. Give me to your grown-up now! Eyes up, watch out for bikes, and listen. Your grown-up has a question for you!",
 cert:"Five stamps! You're an official Marrakesh Explorer, and here's your certificate!",
 all:"Eight stamps! You found everything! Shukran for exploring with me. You're the best human I know!",
 retell:"How did Marrakesh begin, and who lived here? Look at the pictures, and tell your grown-up the big story!"
};
// short lines with the child's name. A recording for one child is called audio/n-hello-maya.mp3; without one, the line is left out
const NAMED={'n-hello':"Hello, {n}!",'n-wake1':"{n}! I'm awake!",'n-wake2':"Psst! {n}! Over here!",'n-wake3':"{n}! You're back!",'n-well1':"Well done, {n}!",'n-well2':"You did it, {n}!",'n-well3':"Clever {n}!",'n-cert':"{n}, this is for you!"};
// the short words for the first screens
const BOX={"welcome": "Welcome to Marrakesh! But who's talking? Can you guess?", "hello": "Surprise! I'm Mishmish. It means apricot! What's your name?", "how": "Win five stamps, and you get your very own certificate!", "cats": "Say hello to my cousins, but don't stroke them!"};
// one line about each part of town, for the list
const HINTS={"square": "Outdoors and free, a few minutes apart", "south": "About 10 minutes' walk from each other. Tickets: bring cash", "north": "Narrow lanes north of the square. Watch out for bikes", "new": "Short taxi ride. Tickets online only, book first", "any": "Whenever you want a rest"};
if(typeof module!=='undefined')module.exports={STOPS,SAY,NAMED,ORDER,AREAS,FX,BOX,HINTS};

// Secrets to find on the longer walks, for the grown-up to read out. ways: [from, to]; '*' is any stop
const SECRETS=[
 {icon:'🚪',name:'Two knockers',ways:[['jemaa','bahia'],['bahia','jemaa']],find:'Can you find a door with two knockers on it?',where:"look at the old front doors along the way. Don't touch or knock.",secret:'Each one made a different sound. So the family knew who was outside, a man or a woman, before they opened the door!'},
 {icon:'🧱',name:'Holes in the wall',ways:[['bahia','badi'],['badi','bahia']],find:'Look at the big old red walls. Can you see rows and rows of little holes?',where:'in the lane outside El Badi, and inside the palace too.',secret:'The builders made them! They squashed red earth between wooden boards, and the wooden poles left holes behind.'},
 {icon:'🖐️',name:'The magic hand',ways:[['souk','youssef'],['youssef','souk']],find:'Look at the front doors. Can you find a door knocker shaped like a hand?',where:"the best streets for them are around Mouassine and Kaat Benahid, next to this walk. Don't touch or knock.",secret:"It's called a khamsa. That means five, like your five fingers! People believe the hand keeps the house safe."},
 {icon:'🚕',name:'The taxi code',ways:[['*','maj'],['maj','*']],find:'What colour are the little taxis here? Are they all the same?',where:'on any big road. Look from the pavement.',secret:"Every city in Morocco has its own taxi colour! Here they're sandy yellow. In Casablanca they're red, and in Rabat they're blue."}
];
